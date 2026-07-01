import { create } from "zustand";
import { api, ROUTES, setAuthToken, setUnauthorizedHandler } from "../libs/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "teacher" | "student";
  requiresPasswordChange?: boolean;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  token: string | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; user?: User; requiresPasswordChange?: boolean }>;
  logout: () => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean }>;
  clearError: () => void;
  setUser: (user: User | null) => void;
  checkAuth: () => Promise<void>;
}

function mapUser(raw: Record<string, unknown>): User {
  return {
    id: (raw._id || raw.id) as string,
    name: raw.name as string,
    email: raw.email as string,
    role: raw.role as User["role"],
    requiresPasswordChange: Boolean(raw.mustChangePassword || raw.requiresPasswordChange),
  };
}

// Persistence helpers
const STORAGE_KEY = "bbs-auth-state";

function getStoredState(): Partial<AuthState> {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Set auth token if stored
      if (parsed.token) {
        setAuthToken(parsed.token);
      }
      return parsed;
    }
  } catch {
    console.warn("Failed to load auth state from storage");
  }
  return {};
}

function setStoredState(state: Partial<AuthState>) {
  if (typeof window === "undefined") return;
  try {
    const toStore = {
      user: state.user,
      token: state.token,
      isInitialized: true,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  } catch {
    console.warn("Failed to save auth state to storage");
  }
}

function clearStoredState() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch {
    console.warn("Failed to clear auth state from storage");
  }
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Initialize with stored state
  const storedState = getStoredState();

  if (typeof window !== "undefined") {
    setUnauthorizedHandler(() => {
      setAuthToken(null);
      clearStoredState();
      set({ user: null, token: null });
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    });
  }

  return {
    user: storedState.user || null,
    isLoading: false,
    isInitialized: storedState.isInitialized || false,
    error: null,
    token: storedState.token || null,

    login: async (email: string, password: string) => {
      set({ isLoading: true, error: null });
      try {
        const data = (await api.post(ROUTES.AUTH_LOGIN, { email, password }, { skipAuth: true })) as Record<
          string,
          unknown
        >;

        const responseData = (data?.user ? data : (data as Record<string, unknown>)) as Record<string, unknown>;
        const userRaw = (responseData.user || responseData) as Record<string, unknown>;
        const token = (responseData.token || data?.token) as string | undefined;

        if (!userRaw?.email) {
          throw new Error("User data not found in response");
        }

        if (token) {
          setAuthToken(token);
          // Also store token in localStorage for backward compatibility
          localStorage.setItem("token", token);
        }

        const userData = mapUser(userRaw);

        const newState = {
          user: userData,
          token,
          isLoading: false,
          error: null,
          isInitialized: true,
        };

        set(newState);
        setStoredState(newState);

        return {
          success: true,
          user: userData,
          requiresPasswordChange: userData.requiresPasswordChange,
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Login failed. Please try again.";
        set({ isLoading: false, error: message });
        return { success: false };
      }
    },

    logout: async () => {
      try {
        await api.post(ROUTES.AUTH_LOGOUT);
      } catch {
        // Clear local session even if API fails
      } finally {
        setAuthToken(null);
        clearStoredState();
        set({ user: null, token: null, error: null, isLoading: false, isInitialized: true });
        // Redirect to login page
        window.location.href = "/login";
      }
    },

    changePassword: async (currentPassword: string, newPassword: string) => {
      set({ isLoading: true, error: null });
      try {
        await api.patch(ROUTES.AUTH_CHANGE_PASSWORD, {
          currentPassword,
          newPassword,
        });

        const newState = {
          user: get().user
            ? { ...get().user!, requiresPasswordChange: false }
            : null,
          isLoading: false,
        };

        set(newState);
        setStoredState({ ...get(), ...newState });

        return { success: true };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to change password";
        set({ isLoading: false, error: message });
        return { success: false };
      }
    },

    clearError: () => {
      set({ error: null });
    },

    setUser: (user: User | null) => {
      const newState = { user };
      set(newState);
      setStoredState({ ...get(), ...newState });
    },

    checkAuth: async () => {
      const token = typeof window !== "undefined" ? (get().token || localStorage.getItem("token")) : null;
      if (!token) {
        const newState = { user: null, token: null, isInitialized: true };
        set(newState);
        clearStoredState();
        return;
      }

      set({ isLoading: true });
      try {
        const data = (await api.get(ROUTES.AUTH_ME)) as Record<string, unknown>;
        const userRaw = (data?.user || data) as Record<string, unknown>;
        
        const newState = {
          user: mapUser(userRaw),
          token,
          isLoading: false,
          isInitialized: true,
        };
        
        set(newState);
        setStoredState(newState);
      } catch {
        setAuthToken(null);
        const newState = { user: null, token: null, isLoading: false, isInitialized: true };
        set(newState);
        clearStoredState();
      }
    },
  };
});

export default useAuthStore;
