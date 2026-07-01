"use client";

import { useState, ChangeEvent, FormEvent, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import gsap from "gsap";
import useAuthStore from "@/stores/authStore";

const ROLE_DASHBOARDS: Record<string, string> = {
  admin: "/admin/dashboard",
  teacher: "/teacher/batches",
  student: "/student/roadmap",
};

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isLoading: authLoading, error, clearError } = useAuthStore();
  
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPass, setShowPass] = useState<boolean>(false);
  const [emailFocused, setEmailFocused] = useState<boolean>(false);
  const [passwordFocused, setPasswordFocused] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const dashboard = ROLE_DASHBOARDS[user.role];
      if (dashboard) router.push(dashboard);
    }
  }, [user, router]);

  // Clear errors from store
  useEffect(() => {
    if (error) {
      setFormError(error);
      clearError();
    }
  }, [error, clearError]);

  // Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 40, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(1.7)", delay: 0.1 }
        );
      }
      if (logoRef.current) {
        gsap.fromTo(
          logoRef.current,
          { opacity: 0, scale: 0.5, rotation: -10 },
          { opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: "back.out(1.7)", delay: 0.3 }
        );
      }
      if (formRef.current) {
        const elements = formRef.current.querySelectorAll(".form-item");
        gsap.fromTo(
          elements,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out", delay: 0.4 }
        );
      }
    });
    return () => ctx.revert();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setFormError(null);
    
    const result = await login(email, password);
    
    if (result.success && result.user) {
      const dashboard = ROLE_DASHBOARDS[result.user.role] ?? "/";
      router.push(dashboard);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 bg-gradient-to-br from-[#FAFAF7] via-[#FAFAF7] to-[#F5E6C8]/30 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#B8860B]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D4A843]/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-[#B8860B]/20 animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-3 h-3 rounded-full bg-[#D4A843]/15 animate-pulse delay-75" />
        <div className="absolute top-2/3 left-1/3 w-1.5 h-1.5 rounded-full bg-[#B8860B]/25 animate-pulse delay-150" />
      </div>

      {/* Animated Gradient Orbs */}
      <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-[#B8860B]/10 to-[#D4A843]/10 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-20 left-20 w-64 h-64 bg-gradient-to-tr from-[#D4A843]/10 to-[#B8860B]/10 rounded-full blur-2xl animate-pulse delay-1000" />

      {/* Main Card */}
      <div ref={containerRef} className="w-full max-w-[400px] relative z-10">
        <div
          ref={cardRef} className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-[0_8px_40px_rgba(184,134,11,0.12)] border border-[#B8860B]/10 p-6 sm:p-8 hover:shadow-[0_12px_60px_rgba(184,134,11,0.18)] transition-shadow duration-500 relative">
          {/* Gold Top Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] via-[#D4A843] to-[#B8860B] rounded-t-2xl" />

          {/* Logo + Title */}
          <div ref={logoRef} className="flex flex-col items-center mb-6 sm:mb-8">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white shadow-lg flex items-center justify-center mb-3 sm:mb-4 relative group overflow-hidden border border-gray-100">
              <Image
                src="/logo.png"
                alt="Build Beyond Studio"
                width={60}
                height={60}
                className="object-contain p-2"
                priority
              />
              <div className="absolute -inset-0.5 bg-gradient-to-r from-[#B8860B] to-[#D4A843] rounded-2xl opacity-0 group-hover:opacity-50 blur transition-opacity duration-500" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1A1A] tracking-tight text-center">
              Build Beyond Studio
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1 font-medium text-center">
              Learning Management System
            </p>
            <div className="w-12 h-0.5 bg-gradient-to-r from-[#B8860B] to-[#D4A843] rounded-full mt-3" />
          </div>

          {/* Error banner */}
          {formError && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 animate-shake">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="text-sm text-red-700 font-medium">{formError}</span>
            </div>
          )}

          {/* Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {/* Email */}
            <div className="form-item">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className={`relative transition-all duration-300 ${emailFocused ? 'scale-[1.02]' : ''}`}>
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder="you@buildbeyondstudio.com"
                  className="w-full h-10 sm:h-11 pl-10 pr-4 text-sm border-2 rounded-xl focus:outline-none transition-all duration-300 bg-gray-50/50 focus:bg-white"
                  style={{
                    borderColor: emailFocused ? '#B8860B' : 'rgba(0,0,0,0.10)',
                    boxShadow: emailFocused ? '0 0 0 4px rgba(184,134,11,0.1)' : 'none',
                  }}
                />
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B8860B] to-[#D4A843] rounded-full transition-all duration-300 ${emailFocused ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}`} />
              </div>
            </div>

            {/* Password */}
            <div className="form-item">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className={`relative transition-all duration-300 ${passwordFocused ? 'scale-[1.02]' : ''}`}>
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-10 sm:h-11 pl-10 pr-12 text-sm border-2 rounded-xl focus:outline-none transition-all duration-300 bg-gray-50/50 focus:bg-white"
                  style={{
                    borderColor: passwordFocused ? '#B8860B' : 'rgba(0,0,0,0.10)',
                    boxShadow: passwordFocused ? '0 0 0 4px rgba(184,134,11,0.1)' : 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#B8860B] transition-colors duration-300">
                  {showPass ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B8860B] to-[#D4A843] rounded-full transition-all duration-300 ${passwordFocused ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}`} />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={authLoading}
              className="form-item w-full h-10 sm:h-11 bg-gradient-to-r from-[#B8860B] to-[#D4A017] text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 relative overflow-hidden group">
              <span className="relative z-10 flex items-center justify-center gap-2">
                {authLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Signing in…
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-[#D4A017] to-[#B8860B] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </form>

          {/* Footer */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-[10px] text-gray-300">
              <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
              <span>Secure Login</span>
              <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
              <span>v2.0</span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center mt-6 text-xs text-gray-400">
          &copy; {new Date().getFullYear()} Build Beyond Studio. All rights reserved.
        </div>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.4s ease; }
      `}</style>
    </div>
  );
}