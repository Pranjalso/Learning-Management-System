// app/student/roadmap/page.tsx
"use client";

import { useEffect, useState, FC, useRef } from "react";
import StudentShell from "@/app/components/StudentShell";
import gsap from "gsap";

interface Roadmap {
  dayNumber: number;
  title: string;
  description?: string;
  isMarked: boolean;
  zoomLink?: string;
}

interface RoadmapData {
  courseName: string;
  batchName?: string;
  roadmap: Roadmap[];
}

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  Sparkle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 2L13.5 10.5L22 12L13.5 13.5L12 22L10.5 13.5L2 12L10.5 10.5Z" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Clock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Play: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  Calendar: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Book: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  Video: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="2.18" />
      <line x1="8" y1="2" x2="8" y2="22" />
      <line x1="16" y1="2" x2="16" y2="22" />
      <line x1="2" y1="8" x2="22" y2="8" />
      <line x1="2" y1="16" x2="22" y2="16" />
    </svg>
  ),
  Check: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Close: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  List: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  ),
  Filter: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  ),
};

// DUMMY DATA REMOVED


const StudentRoadmap: FC = () => {
  const [data, setData] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadRoadmap = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch("/api/v1/student/roadmap", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const result = await res.json();
          setData({
            courseName: result.data.course?.name || "Unknown Course",
            batchName: result.data.batch?.batchName,
            roadmap: result.data.days.map((day: any) => ({
              dayNumber: day.dayNumber,
              title: day.topicTitle,
              description: day.topicDescription,
              isMarked: day.isCompleted,
              zoomLink: day.zoomRecordingLink,
            }))
          });
        }
      } catch (error) {
        console.error("Error fetching roadmap:", error);
      } finally {
        setLoading(false);
      }
    };
    loadRoadmap();
  }, []);

  // GSAP Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: -20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
        );
      }

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.2, ease: "power2.out" }
        );
      }

      if (tableRef.current) {
        gsap.fromTo(
          tableRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.3, ease: "power2.out" }
        );
      }

      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".roadmap-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.06,
            ease: "power2.out",
            delay: 0.2,
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Re-animate when filter changes
  useEffect(() => {
    if (cardsRef.current && !loading) {
      const cards = cardsRef.current.querySelectorAll(".roadmap-card");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.06,
          ease: "power2.out",
          delay: 0.1,
        }
      );
    }
  }, [filter, loading]);

  const roadmap = data?.roadmap || [];
  const filtered = roadmap.filter((d) => {
    if (filter === "Completed") return d.isMarked;
    if (filter === "Pending") return !d.isMarked;
    if (filter === "Recording") return !!d.zoomLink;
    return true;
  });

  const markedCount = roadmap.filter((d) => d.isMarked).length;
  const totalDays = roadmap.length;
  const pct = totalDays > 0 ? Math.round((markedCount / totalDays) * 100) : 0;

  const getFilterCount = (type: string) => {
    if (type === "All") return roadmap.length;
    if (type === "Completed") return roadmap.filter(d => d.isMarked).length;
    if (type === "Pending") return roadmap.filter(d => !d.isMarked).length;
    if (type === "Recording") return roadmap.filter(d => d.zoomLink).length;
    return 0;
  };

  // Filter button data with icons
  const filterButtons = [
    { id: "All", label: "All", icon: <Icons.List />, activeIcon: <Icons.List /> },
    { id: "Completed", label: "Completed", icon: <Icons.CheckCircle />, activeIcon: <Icons.CheckCircle /> },
    { id: "Pending", label: "Pending", icon: <Icons.Clock />, activeIcon: <Icons.Clock /> },
    { id: "Recording", label: "Recording", icon: <Icons.Play />, activeIcon: <Icons.Play /> },
  ];

  return (
    <StudentShell>
      <div ref={containerRef} className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
        {/* Header */}
        <div ref={headerRef} className="mb-4 sm:mb-6">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[#B8860B] mb-0.5 sm:mb-1">
            <Icons.Sparkle />
            <span className="text-[9px] sm:text-xs font-bold uppercase tracking-[0.1em]">My Roadmap</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-base sm:text-xl lg:text-2xl font-bold text-gray-900">
              {data?.courseName || "My Roadmap"}
            </h1>
            {data?.batchName && (
              <span className="inline-flex items-center gap-1 text-[8px] sm:text-[10px] lg:text-xs font-semibold text-[#7A5C00] bg-[#F5E6C8] px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
                <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
                {data.batchName}
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar - Enhanced */}
        <div ref={progressRef} className="bg-white rounded-xl sm:rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(184,134,11,0.1)] p-4 sm:p-5 lg:p-6 mb-4 sm:mb-6 hover:shadow-[0_8px_40px_rgba(184,134,11,0.15)] transition-all duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-center">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="p-2.5 bg-[#F5E6C8]/40 rounded-xl">
                  <Icons.Calendar />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">Days Completed</span>
                  <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                    {markedCount} <span className="text-base sm:text-lg font-medium text-gray-400">of {totalDays}</span>
                  </span>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2 space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] sm:text-xs font-semibold text-gray-600">Overall Progress</span>
                <span className="text-sm sm:text-base font-bold text-[#B8860B]">{pct}%</span>
              </div>
              <div className="relative">
                <div className="h-2.5 sm:h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full transition-all duration-1000 shadow-md"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div 
                  className="absolute -top-1.5 sm:-top-2 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white border-[3px] border-[#B8860B] shadow-md transition-all duration-1000"
                  style={{ left: `calc(${pct}% - 8px)` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Filter tabs - Enhanced with theme and responsive text/icons */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 lg:gap-3 mb-3 sm:mb-4">
          {filterButtons.map((tab) => {
            const isActive = filter === tab.id;
            const count = getFilterCount(tab.id);
            
            return (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`
                  relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 lg:px-5 py-1.5 sm:py-2 lg:py-2.5 
                  text-[9px] sm:text-xs lg:text-sm font-semibold 
                  rounded-lg sm:rounded-xl 
                  transition-all duration-300 
                  ${isActive 
                    ? "bg-gradient-to-r from-[#B8860B] to-[#D4A017] text-white shadow-lg shadow-[#B8860B]/30 hover:shadow-xl hover:shadow-[#B8860B]/40 scale-105" 
                    : "bg-gray-100/80 text-gray-600 hover:bg-[#F5E6C8]/40 hover:text-[#7A5C00] hover:scale-105"
                  }
                  border ${isActive ? "border-[#B8860B]/20" : "border-transparent"}
                  cursor-pointer
                `}
              >
                {/* Icon - Always visible */}
                <span className={`${isActive ? "text-white" : "text-gray-500"} transition-colors duration-300`}>
                  {isActive ? tab.activeIcon : tab.icon}
                </span>
                
                {/* Label - Hidden on small screens, visible on larger */}
                <span className="hidden sm:inline">{tab.label}</span>
                
                {/* Count Badge */}
                <span className={`
                  ml-0.5 sm:ml-1 px-1.5 py-0.5 rounded-full text-[7px] sm:text-[8px] lg:text-[9px] font-bold
                  ${isActive 
                    ? "bg-white/20 text-white" 
                    : "bg-gray-200 text-gray-500"
                  }
                  transition-all duration-300
                `}>
                  {count}
                </span>

                {/* Active indicator dot - small screens only */}
                {isActive && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-3 h-0.5 rounded-full bg-white/60 sm:hidden" />
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop Table View - Enhanced */}
        <div ref={tableRef} className="hidden md:block bg-white rounded-xl sm:rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/30">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-semibold text-gray-800 flex items-center gap-2">
                <Icons.Book />
                Course Topics
              </h3>
              <span className="text-[10px] sm:text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {filtered.length} Topics
              </span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#F5E6C8]/30 to-transparent border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-gray-600 w-20">
                      Day
                    </th>
                    <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-gray-600">
                      Topic & Description
                    </th>
                    <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-gray-600 w-32">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-gray-600">
                      Recording
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 4 }).map((_, j) => (
                          <td key={j} className="px-6 py-5">
                            <div className="h-4 w-24 animate-pulse bg-gray-200 rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                            <div className="text-4xl">📋</div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-base font-semibold text-gray-700">
                              No topics found for "{filter}" filter
                            </p>
                            <p className="text-sm text-gray-500">Try adjusting your filter selection</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((day, index) => (
                      <tr
                        key={day.dayNumber}
                        className={`roadmap-row hover:bg-[#F5E6C8]/10 transition-all duration-200 group ${
                          day.isMarked ? "bg-green-50/40 border-l-4 border-l-green-500" : ""
                        }`}
                        style={{
                          opacity: 0,
                          animation: `fadeIn 0.5s ease forwards ${0.1 + index * 0.05}s`,
                        }}
                      >
                        <td className="px-6 py-5">
                          <div className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl text-sm font-bold transition-all duration-200 ${
                            day.isMarked 
                              ? "bg-green-100 text-green-700 shadow-sm" 
                              : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                          }`}>
                            {day.dayNumber}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1.5">
                            <div className="text-base font-semibold text-gray-900">
                              {day.title}
                            </div>
                            {day.description && (
                              <div className="text-sm text-gray-600 leading-relaxed">
                                {day.description}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          {day.isMarked ? (
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-green-100 text-green-700 shadow-sm">
                              <Icons.CheckCircle />
                              Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <Icons.Clock />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          {day.zoomLink ? (
                            <div className="flex items-center gap-2">
                              <a
                                href={day.zoomLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-all duration-200 cursor-pointer group"
                              >
                                <Icons.Video />
                                <span className="truncate max-w-[150px] group-hover:underline">Watch Recording</span>
                              </a>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                              No recording
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-semibold text-gray-600">
                Last updated: {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
            </div>
            <span className="text-sm font-medium text-gray-600">
              <span className="text-[#B8860B] font-bold text-lg">{markedCount}</span> / <span className="text-gray-500">{totalDays}</span> topics completed
            </span>
          </div>
        </div>

        {/* Mobile & Tablet Card View - Enhanced */}
        <div ref={cardsRef} className="md:hidden space-y-3 sm:space-y-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="roadmap-card bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mt-1" />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <div className="h-3 w-20 bg-gray-200 rounded" />
                  <div className="h-7 w-24 bg-gray-200 rounded" />
                </div>
              </div>
            ))
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center shadow-sm">
              <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <div className="text-5xl">📋</div>
              </div>
              <p className="text-lg font-semibold text-gray-800 mb-2">No topics found</p>
              <p className="text-sm text-gray-500">Try adjusting your filter selection</p>
            </div>
          ) : (
            filtered.map((day, index) => (
              <div
                key={day.dayNumber}
                className={`roadmap-card bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden ${
                  day.isMarked 
                    ? "border-green-200 bg-gradient-to-r from-green-50/50 to-white" 
                    : "border-gray-100 bg-white"
                }`}
                style={{
                  opacity: 0,
                  animation: `fadeIn 0.5s ease forwards ${0.1 + index * 0.06}s`,
                }}
              >
                <div className={`h-1.5 w-full ${day.isMarked ? "bg-green-500" : "bg-gray-100"}`} />
                <div className="p-4 sm:p-5">
                  {/* Header - Day and Title */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-base font-bold transition-all duration-200 ${
                        day.isMarked 
                          ? "bg-green-100 text-green-700 shadow-sm" 
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {day.dayNumber}
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-semibold text-gray-900">
                          {day.title}
                        </h4>
                      </div>
                    </div>
                    
                    {/* Status Icon */}
                    {day.isMarked ? (
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-green-100 text-green-700 shadow-sm">
                        <Icons.CheckCircle />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Icons.Clock />
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {day.description && (
                    <div className="mb-4 pl-0 sm:pl-13">
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {day.description}
                      </p>
                    </div>
                  )}

                  {/* Footer - Recording */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100/60 mt-1">
                    <div className="flex items-center gap-2 text-[9px] sm:text-[10px] text-gray-400">
                      <Icons.Calendar />
                      <span>Day {day.dayNumber}</span>
                    </div>
                    
                    {day.zoomLink ? (
                      <a
                        href={day.zoomLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-all duration-200 cursor-pointer"
                      >
                        <Icons.Video />
                        <span className="hidden xs:inline">Watch Recording</span>
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                        <span className="hidden xs:inline">No recording</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer for Card View */}
        {!loading && filtered.length > 0 && (
          <div className="md:hidden mt-4 px-4 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#B8860B] animate-pulse" />
              <span className="text-xs font-semibold text-gray-700">{filtered.length} Topics</span>
            </div>
            <div className="text-xs font-medium text-gray-600">
              <span className="text-[#B8860B] font-bold text-base">{markedCount}</span> / {totalDays} completed
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </StudentShell>
  );
};

export default StudentRoadmap;