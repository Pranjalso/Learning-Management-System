"use client";

import React, { FC, ReactNode, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

interface ShellProps {
  children: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "My Roadmap",
    href: "/student/roadmap",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    label: "Profile",
    href: "/student/profile",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    label: "Certificate",
    href: "/student/certificate",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z" />
      </svg>
    ),
  },
];

const StudentShell: FC<ShellProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, logout, checkAuth, isInitialized, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      checkAuth();
    }
  }, [checkAuth, isInitialized]);

  useEffect(() => {
    if (isInitialized && !user) {
      router.push('/login');
    }
  }, [user, isInitialized, router]);

  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-[#fafaf8] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#B8860B] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex min-h-screen bg-[#fafaf8] font-sans overflow-x-hidden">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm md:hidden cursor-pointer"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 bottom-0 bg-gradient-to-b from-[#1a1a1a] to-[#2a2a2a] z-50 flex flex-col shadow-2xl transition-all duration-300
          ${sidebarCollapsed ? "w-20" : "w-64"}
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* Sidebar Header - Enhanced */}
        <div className="p-4 border-b border-white/10 relative">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#b8860b] via-[#d4a843] to-[#b8860b]" />
          <div
            className={`flex items-center ${
              sidebarCollapsed ? "justify-center w-full" : "gap-3"
            }`}
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-lg flex-shrink-0 ring-2 ring-[#b8860b]/20 overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="Build Beyond Studio"
                  width={44}
                  height={44}
                  className="object-contain"
                />
              </div>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col gap-0.5">
                <span className="text-white font-semibold text-base tracking-wide">
                  {user?.name || "Student"}
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-white/60 text-xs uppercase tracking-wider font-medium">
                    {user?.role || "Student"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 relative group mb-1.5 cursor-pointer
                  ${
                    isActive
                      ? "bg-gradient-to-r from-[#b8860b] to-[#d4a843] text-white shadow-lg shadow-[#b8860b]/20"
                      : "text-white/70 hover:bg-white/10 hover:text-white hover:translate-x-1"
                  }
                  ${sidebarCollapsed ? "justify-center" : ""}
                `}
              >
                <span className="flex items-center justify-center w-7 h-7 flex-shrink-0">
                  {item.icon}
                </span>
                {!sidebarCollapsed && (
                  <span className="whitespace-nowrap font-medium text-sm">
                    {item.label}
                  </span>
                )}
                {sidebarCollapsed && (
                  <div className="absolute left-full ml-4 px-3 py-2 bg-black text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl cursor-default">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className={`
              flex items-center gap-3 p-3.5 rounded-xl w-full text-white/70 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 relative group cursor-pointer
              ${sidebarCollapsed ? "justify-center" : ""}
            `}
          >
            <span className="flex items-center justify-center w-7 h-7 flex-shrink-0">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 17l5-5-5-5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M21 12H9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            {!sidebarCollapsed && (
              <span className="whitespace-nowrap font-medium text-sm">
                Logout
              </span>
            )}
            {sidebarCollapsed && (
              <div className="absolute left-full ml-4 px-3 py-2 bg-black text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl cursor-default">
                Logout
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "md:ml-20" : "md:ml-64"
        } overflow-x-hidden`}
      >
        {/* Top Navbar - Enhanced */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#00000014] px-4 sm:px-8 h-[70px] flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-md hover:bg-[#b8860b10] text-[#555] hover:text-[#b8860b] transition-all cursor-pointer"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 12h18M3 6h18M3 18h18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden md:flex items-center justify-center w-10 h-10 rounded-lg hover:bg-[#b8860b10] text-[#555] hover:text-[#b8860b] transition-all cursor-pointer"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {sidebarCollapsed ? (
                  <path
                    d="M13 5l7 7-7 7M5 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M11 19l-7-7 7-7M19 19l-7-7 7-7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            </button>

            <div className="relative flex-1 max-w-md hidden sm:block">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                type="text"
                placeholder="Search courses..."
                className="w-full pl-11 pr-4 py-2.5 border border-[#00000014] rounded-full bg-[#fafaf8] text-[#1a1a1a] focus:outline-none focus:border-[#b8860b] focus:bg-white focus:ring-4 focus:ring-[#b8860b1a] transition-all text-sm cursor-text"
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            {/* User Profile - Enhanced */}
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="flex flex-col items-end gap-0.5 hidden sm:flex">
                <span className="text-sm font-semibold text-[#1a1a1a] group-hover:text-[#b8860b] transition-colors">
                  {user?.name || "Student"}
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-xs text-[#999] font-medium uppercase tracking-wider">
                    {user?.role || "Student"}
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#b8860b] to-[#d4a843] flex items-center justify-center text-white font-bold text-sm shadow-md shadow-[#b8860b]/20 group-hover:scale-105 transition-transform">
                <span>{initials}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default StudentShell;