// app/student/profile/page.tsx
"use client";

import { useEffect, useState, FC, useRef } from "react";
import { useRouter } from "next/navigation";
import StudentShell from "@/app/components/StudentShell";
import gsap from "gsap";

interface Batch {
  name: string;
  whatsappLink?: string;
}

interface StudentProfile {
  name: string;
  email: string;
  phone: string;
  course: string;
  batch?: Batch;
  progress?: number;
  totalModules?: number;
}

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  User: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Email: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  Phone: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Course: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  Batch: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  WhatsApp: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Sparkle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 2L13.5 10.5L22 12L13.5 13.5L12 22L10.5 13.5L2 12L10.5 10.5Z" />
    </svg>
  ),
  Progress: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9-4-18-3 9H2" />
    </svg>
  ),
  Location: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Book: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  Graduation: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  Award: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <polyline points="8 21 12 17 16 21" />
    </svg>
  ),
  Check: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Roadmap: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Certificate: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22 6 12 13 2 6" />
      <path d="M12 13v8" />
    </svg>
  ),
};

// DUMMY DATA REMOVED

const StudentProfile: FC = () => {
  const router = useRouter();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("/api/v1/student/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const result = await res.json();
        
        // Let's also fetch roadmap progress to get the progress percentage if not provided in profile
        let progress = 0;
        let totalModules = 90;
        
        try {
          const roadmapRes = await fetch("/api/v1/student/roadmap", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (roadmapRes.ok) {
            const roadmapResult = await roadmapRes.json();
            progress = roadmapResult.data.progressPercent || 0;
            totalModules = roadmapResult.data.totalDays || 90;
          }
        } catch (e) {
          console.error("Failed to load roadmap progress", e);
        }

        setProfile({
          name: result.data.name,
          email: result.data.email,
          phone: result.data.phone,
          course: result.data.course?.courseId || "Unknown",
          batch: result.data.batch ? {
            name: result.data.batch.batchName,
            whatsappLink: result.data.batch.whatsappGroupLink
          } : undefined,
          progress,
          totalModules,
        });
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // GSAP Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: -30, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(1.7)" }
        );
      }

      if (infoRef.current) {
        const items = infoRef.current.querySelectorAll(".info-item");
        gsap.fromTo(
          items,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.5, stagger: 0.06, ease: "power2.out", delay: 0.2 }
        );
      }

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { opacity: 0, y: 30, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, delay: 0.3, ease: "back.out(1.7)" }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Animate progress circle
  useEffect(() => {
    if (profile && progressRef.current) {
      const circle = progressRef.current.querySelector(".progress-circle");
      if (circle) {
        const circumference = 2 * Math.PI * 56;
        const offset = circumference - (circumference * (profile.progress || 0)) / 100;
        gsap.fromTo(
          circle,
          { strokeDashoffset: circumference },
          {
            strokeDashoffset: offset,
            duration: 1.5,
            ease: "power2.out",
            delay: 0.5,
          }
        );
      }
    }
  }, [profile]);

  const initials =
    profile?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const infoItems = [
    { label: "Email", value: profile?.email, icon: <Icons.Email />, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Phone", value: profile?.phone, icon: <Icons.Phone />, color: "text-green-600", bg: "bg-green-50" },
    { label: "Course", value: profile?.course, icon: <Icons.Course />, color: "text-purple-600", bg: "bg-purple-50", isCourse: true },
    { label: "Batch", value: profile?.batch?.name || "—", icon: <Icons.Batch />, color: "text-amber-600", bg: "bg-amber-50" },
    { 
      label: "WhatsApp", 
      value: profile?.batch?.whatsappLink || "Not set", 
      icon: <Icons.WhatsApp />, 
      color: "text-emerald-600", 
      bg: "bg-emerald-50",
      isWhatsApp: true 
    },
  ];

  const completedModules = profile?.progress ? Math.round((profile.progress / 100) * (profile.totalModules || 18)) : 0;

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  return (
    <StudentShell>
      <div ref={containerRef} className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-8">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-3 border-[#B8860B] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs sm:text-sm text-gray-500">Loading profile...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-5 lg:space-y-7">
            {/* Header Card - Full Width */}
            <div
              ref={headerRef}
              className="bg-white rounded-2xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.08)] p-5 sm:p-6 lg:p-8 hover:shadow-[0_8px_30px_rgba(184,134,11,0.12)] transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#B8860B] via-[#D4A017] to-[#B8860B]" />
              
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 lg:gap-8">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-gradient-to-br from-[#B8860B] to-[#D4A017] flex items-center justify-center text-2xl sm:text-3xl lg:text-4xl font-bold text-white shadow-lg ring-4 ring-[#B8860B]/20 group-hover:ring-[#B8860B]/40 transition-all duration-300">
                    {initials}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#B8860B] flex items-center justify-center shadow-md border-2 border-white">
                    <Icons.User />
                  </div>
                </div>

                {/* User Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{profile?.name}</h2>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] lg:text-xs font-semibold text-[#7A5C00] bg-[#F5E6C8] px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B8860B] animate-pulse" />
                      {profile?.batch?.name || "No batch"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] lg:text-xs font-semibold text-[#2E7D32] bg-[#E8F5E9] px-3 py-1 rounded-full">
                      <Icons.Check />
                      Active
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] lg:text-xs font-semibold text-[#B8860B] bg-[#F5E6C8]/30 px-3 py-1 rounded-full">
                      <Icons.Graduation />
                      {profile?.course}
                    </span>
                  </div>
                </div>

                {/* Badge */}
                <div className="flex-shrink-0">
                  <div className="inline-flex items-center gap-2 px-3 sm:px-4 lg:px-5 py-1.5 sm:py-2 bg-gradient-to-r from-[#F5E6C8] to-[#D4A017]/20 rounded-xl border border-[#B8860B]/20">
                    <Icons.Award />
                    <span className="text-[9px] sm:text-[10px] lg:text-xs font-bold text-[#7A5C00]">Amber Badge</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Grid - Proper 2:1 Ratio on Large Screens */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-7">
              {/* Left Column - Information (spans 2 columns on large screens) */}
              <div className="lg:col-span-2 space-y-4 sm:space-y-5 lg:space-y-7">
                {/* Academic Information */}
                <div
                  ref={infoRef}
                  className="bg-white rounded-2xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.08)] overflow-hidden hover:shadow-[0_8px_30px_rgba(184,134,11,0.12)] transition-all duration-300"
                >
                  <div className="px-4 sm:px-6 lg:px-7 py-3 sm:py-4 lg:py-5 border-b border-gray-100 bg-gradient-to-r from-[#F5E6C8]/10 to-transparent">
                    <h3 className="text-xs sm:text-sm lg:text-base font-bold text-gray-800 flex items-center gap-2">
                      <span className="w-1 h-4 sm:h-5 rounded-full bg-[#B8860B]" />
                      Academic Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
                    {infoItems.map((item, index) => (
                      <div
                        key={item.label}
                        className="info-item p-4 sm:p-5 lg:p-6 hover:bg-[#F5E6C8]/5 transition-colors"
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          <span className={`p-2 sm:p-2.5 rounded-xl ${item.bg} ${item.color} flex-shrink-0`}>
                            {item.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-[9px] sm:text-[10px] lg:text-xs font-bold text-gray-400 uppercase tracking-wider">
                              {item.label}
                            </p>
                            {item.isCourse ? (
                              <span className="inline-block mt-1 px-3 py-1 rounded-full text-[9px] sm:text-[10px] lg:text-xs font-semibold bg-[#FFF8E1] text-[#E65100]">
                                {item.value}
                              </span>
                            ) : item.isWhatsApp ? (
                              item.value !== "Not set" ? (
                                <a
                                  href={item.value}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 mt-1 text-sm sm:text-base lg:text-lg font-medium text-[#B8860B] hover:text-[#D4A017] transition-colors group"
                                >
                                  Join Group
                                  <Icons.ArrowRight />
                                </a>
                              ) : (
                                <span className="text-sm sm:text-base text-gray-400 mt-1 block">{item.value}</span>
                              )
                            ) : (
                              <p className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 mt-1 truncate">
                                {item.value || "—"}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Stats - Full Width Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                  <div className="bg-white rounded-xl border border-gray-100/80 p-3 sm:p-4 lg:p-5 text-center hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                    <div className="text-[#B8860B] flex justify-center mb-1">
                      <Icons.Book />
                    </div>
                    <p className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900">{profile?.totalModules || 0}</p>
                    <p className="text-[8px] sm:text-[9px] lg:text-[10px] text-gray-400 font-medium uppercase tracking-wider">Modules</p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100/80 p-3 sm:p-4 lg:p-5 text-center hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                    <div className="text-emerald-600 flex justify-center mb-1">
                      <Icons.Check />
                    </div>
                    <p className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900">{completedModules}</p>
                    <p className="text-[8px] sm:text-[9px] lg:text-[10px] text-gray-400 font-medium uppercase tracking-wider">Completed</p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100/80 p-3 sm:p-4 lg:p-5 text-center hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                    <div className="text-amber-600 flex justify-center mb-1">
                      <Icons.Graduation />
                    </div>
                    <p className="text-xs sm:text-sm lg:text-base font-bold text-gray-900 truncate">{profile?.batch?.name || "—"}</p>
                    <p className="text-[8px] sm:text-[9px] lg:text-[10px] text-gray-400 font-medium uppercase tracking-wider">Batch</p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100/80 p-3 sm:p-4 lg:p-5 text-center hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                    <div className="text-purple-600 flex justify-center mb-1">
                      <Icons.Location />
                    </div>
                    <p className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900">C</p>
                    <p className="text-[8px] sm:text-[9px] lg:text-[10px] text-gray-400 font-medium uppercase tracking-wider">Block</p>
                  </div>
                </div>
              </div>

              {/* Right Column - Progress & Actions (spans 1 column on large screens) */}
              <div ref={progressRef} className="space-y-4 sm:space-y-5 lg:space-y-7">
                {/* Course Progress */}
                <div className="bg-white rounded-2xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.08)] p-4 sm:p-5 lg:p-6 hover:shadow-[0_8px_30px_rgba(184,134,11,0.12)] transition-all duration-300">
                  <div className="flex items-center gap-2 mb-4 sm:mb-5">
                    <div className="p-1.5 rounded-lg bg-[#F5E6C8]/30 text-[#B8860B]">
                      <Icons.Progress />
                    </div>
                    <h3 className="text-xs sm:text-sm lg:text-base font-bold text-gray-800">Course Progress</h3>
                  </div>
                  
                  <div className="flex flex-col items-center">
                    {/* Circular Progress - Fixed Centering */}
                    <div className="relative w-32 h-32 sm:w-36 sm:h-36 lg:w-44 lg:h-44">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                        {/* Background circle */}
                        <circle
                          className="text-gray-100"
                          strokeWidth="8"
                          stroke="currentColor"
                          fill="transparent"
                          r="56"
                          cx="64"
                          cy="64"
                        />
                        {/* Progress circle */}
                        <circle
                          className="progress-circle text-[#B8860B]"
                          strokeWidth="8"
                          strokeDasharray={351.858}
                          strokeDashoffset={351.858}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                          r="56"
                          cx="64"
                          cy="64"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#B8860B]">{profile?.progress || 0}%</span>
                      </div>
                    </div>
                    
                    <p className="text-[9px] sm:text-[10px] lg:text-xs text-gray-500 mt-3 sm:mt-4">
                      <span className="font-semibold text-gray-700">{completedModules}</span> of <span className="font-semibold text-gray-700">{profile?.totalModules || 18}</span> modules completed
                    </p>
                    
                    <div className="w-full mt-3 sm:mt-4 h-1.5 sm:h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full transition-all duration-700"
                        style={{ width: `${profile?.progress || 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-gradient-to-r from-[#B8860B]/5 to-[#D4A017]/5 rounded-2xl border border-[#B8860B]/10 p-4 sm:p-5 lg:p-6">
                  <h4 className="text-[9px] sm:text-[10px] lg:text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 sm:mb-4">Quick Actions</h4>
                  <div className="space-y-2 sm:space-y-3">
                    <button
                      onClick={() => handleNavigate("/student/roadmap")}
                      className="w-full flex items-center justify-between px-3 sm:px-4 lg:px-5 py-2.5 sm:py-3 bg-white rounded-xl border border-gray-100 hover:border-[#B8860B] hover:shadow-md transition-all duration-200 group"
                    >
                      <span className="flex items-center gap-2 text-xs sm:text-sm lg:text-base font-medium text-gray-700 group-hover:text-[#B8860B]">
                        <Icons.Roadmap />
                        View Roadmap
                      </span>
                      <Icons.ArrowRight />
                    </button>
                    <button
                      onClick={() => handleNavigate("/student/certificate")}
                      className="w-full flex items-center justify-between px-3 sm:px-4 lg:px-5 py-2.5 sm:py-3 bg-white rounded-xl border border-gray-100 hover:border-[#B8860B] hover:shadow-md transition-all duration-200 group"
                    >
                      <span className="flex items-center gap-2 text-xs sm:text-sm lg:text-base font-medium text-gray-700 group-hover:text-[#B8860B]">
                        <Icons.Certificate />
                        Study Materials
                      </span>
                      <Icons.ArrowRight />
                    </button>
                  </div>
                </div>

                {/* Location Card */}
                <div className="bg-white rounded-2xl border border-gray-100/80 p-4 sm:p-5 lg:p-6 hover:shadow-md transition-all duration-300">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-[#F5E6C8]/30 text-[#B8860B]">
                      <Icons.Location />
                    </div>
                    <div>
                      <p className="text-[8px] sm:text-[9px] lg:text-[10px] font-bold text-gray-400 uppercase tracking-wider">Campus</p>
                      <p className="text-sm sm:text-base lg:text-lg font-semibold text-gray-800">Main Campus, Block C</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        .progress-circle {
          transition: stroke-dashoffset 0.5s ease;
        }
      `}</style>
    </StudentShell>
  );
};

export default StudentProfile;