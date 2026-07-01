// app/teacher/batches/page.tsx
"use client";

import { useEffect, useState, FC, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import TeacherShell from "@/app/components/TeacherShell";

// DUMMY DATA REMOVED

interface Batch {
  _id: string;
  name: string;
  course: string;
  studentCount?: number;
  daysMarked?: number;
  status?: string;
}

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  Sparkle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 2L13.5 10.5L22 12L13.5 13.5L12 22L10.5 13.5L2 12L10.5 10.5Z" />
    </svg>
  ),
  Users: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Close: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ToastSuccess: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Batches: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Progress: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9-4-18-3 9H2" />
    </svg>
  ),
};

/* ─── Toast Component ────────────────────── */
const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg animate-slideIn ${
      type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
    }`}>
      <span className={type === 'success' ? 'text-green-600' : 'text-red-600'}>
        <Icons.ToastSuccess />
      </span>
      <span className={`text-sm font-medium ${type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
        {message}
      </span>
      <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
        <Icons.Close />
      </button>
    </div>
  );
};

const CourseBadge: FC<{ course: string }> = ({ course }) => {
  const isWD = course === "WD001";
  return (
    <span
      className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-semibold ${
        isWD ? "bg-[#E3F2FD] text-[#1565C0]" : "bg-[#FFF8E1] text-[#E65100]"
      }`}
    >
      {course}
    </span>
  );
};

const TeacherBatches: FC = () => {
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  const loadBatches = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("/api/v1/teacher/batches", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const result = await res.json();
        const mappedBatches = result.data.map((b: any) => ({
          _id: b._id,
          name: b.batchName,
          course: b.courseId?.courseId || "",
          studentCount: b.studentCount || 0,
          daysMarked: b.completedDays || 0,
          status: b.status
        }));
        setBatches(mappedBatches);
        if (mappedBatches.length > 0) {
          setToast({ message: `Welcome back! You have ${mappedBatches.length} active batches.`, type: "success" });
        }
      } else {
        setToast({ message: "Failed to load batches", type: "error" });
      }
    } catch (error) {
      console.error("Error fetching batches:", error);
      setToast({ message: "An error occurred", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatches();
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

      if (statsRef.current) {
        const stats = statsRef.current.querySelectorAll(".stat-card");
        gsap.fromTo(
          stats,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", delay: 0.2 }
        );
      }

      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".batch-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 30, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: "back.out(1.7)",
            delay: 0.3,
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const pct = (marked: number) => Math.min(100, Math.round((marked / 90) * 100));

  const totalStudents = batches.reduce((acc, b) => acc + (b.studentCount || 0), 0);
  const totalDaysMarked = batches.reduce((acc, b) => acc + (b.daysMarked || 0), 0);
  const avgProgress = batches.length > 0 ? Math.round((totalDaysMarked / (batches.length * 90)) * 100) : 0;

  return (
    <TeacherShell>
      <div ref={containerRef} className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
        {/* Toast */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header */}
        <div ref={headerRef} className="mb-4 sm:mb-6 lg:mb-8">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[#B8860B] mb-0.5 sm:mb-1">
            <Icons.Sparkle />
            <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">My Batches</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900">My Batches</h1>
              <p className="text-[10px] sm:text-sm text-gray-500 mt-0.5 sm:mt-1 hidden xs:block">Manage your assigned batches and track progress</p>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-[#F5E6C8]/30 rounded-xl border border-[#B8860B]/20">
              <Icons.Batches />
              <span className="text-[10px] sm:text-sm font-semibold text-[#7A5C00]">{batches.length} Batches</span>
            </div>
          </div>
        </div>

        {/* Stats - Stunning with one-word labels on small screens */}
        <div ref={statsRef} className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 mb-4 sm:mb-6 lg:mb-8">
          {/* Total Batches */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-3 lg:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden sm:inline">Total Batches</span>
                  <span className="sm:hidden">Batches</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{batches.length}</div>
              </div>
              <div className="p-1.5 sm:p-2 lg:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Batches />
              </div>
            </div>
          </div>

          {/* Total Students */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-3 lg:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden sm:inline">Total Students</span>
                  <span className="sm:hidden">Students</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{totalStudents}</div>
              </div>
              <div className="p-1.5 sm:p-2 lg:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Users />
              </div>
            </div>
          </div>

          {/* Days Marked */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-3 lg:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2E7D32] to-[#43A047] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden sm:inline">Days Marked</span>
                  <span className="sm:hidden">Marked</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#2E7D32] mt-0.5 sm:mt-1">{totalDaysMarked}</div>
              </div>
              <div className="p-1.5 sm:p-2 lg:p-2.5 rounded-xl bg-gradient-to-br from-[#E8F5E9] to-[#E8F5E9]/50 text-[#2E7D32] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.CheckCircle />
              </div>
            </div>
          </div>

          {/* Avg Progress */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-3 lg:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden sm:inline">Avg Progress</span>
                  <span className="sm:hidden">Progress</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#B8860B] mt-0.5 sm:mt-1">{avgProgress}%</div>
              </div>
              <div className="p-1.5 sm:p-2 lg:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Progress />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl sm:rounded-2xl border border-gray-100/80 shadow-sm p-4 sm:p-5 lg:p-6 h-48 sm:h-52 animate-pulse"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="h-5 sm:h-6 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 sm:h-5 bg-gray-200 rounded w-16" />
                </div>
                <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/3 mb-4" />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <div className="h-2 sm:h-3 bg-gray-200 rounded w-20" />
                    <div className="h-2 sm:h-3 bg-gray-200 rounded w-16" />
                  </div>
                  <div className="h-1.5 sm:h-2 bg-gray-200 rounded w-full" />
                  <div className="h-2 sm:h-3 bg-gray-200 rounded w-12 ml-auto" />
                </div>
                <div className="h-8 sm:h-10 bg-gray-200 rounded w-full mt-3" />
              </div>
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="bg-white rounded-xl sm:rounded-2xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.08)] p-8 sm:p-12 lg:p-16 text-center hover:shadow-[0_8px_30px_rgba(184,134,11,0.12)] transition-all duration-300">
            <div className="text-5xl sm:text-6xl lg:text-7xl mb-4">📚</div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">No Batches Assigned</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              You haven't been assigned to any batches yet. Contact your administrator for batch assignments.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-xs text-gray-400 bg-gray-50 px-4 py-2 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
              Waiting for assignment
            </div>
          </div>
        ) : (
          <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
            {batches.map((b, index) => (
              <div
                key={b._id}
                className="batch-card bg-white rounded-xl sm:rounded-2xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.08)] p-4 sm:p-5 lg:p-6 hover:shadow-[0_8px_30px_rgba(184,134,11,0.12)] transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
                onClick={() => router.push(`/teacher/batches/${b._id}/roadmap`)}
              >
                {/* Card Header */}
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <h2 className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 group-hover:text-[#B8860B] transition-colors truncate">
                    {b.name}
                  </h2>
                  <CourseBadge course={b.course} />
                </div>
                
                {/* Student Count */}
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm text-gray-500 mb-3 sm:mb-4">
                  <Icons.Users />
                  <span>{b.studentCount || 0} students enrolled</span>
                </div>

                {/* Progress Bar */}
                <div className="mb-3 sm:mb-4">
                  <div className="flex justify-between text-[8px] sm:text-xs text-gray-500 mb-1 sm:mb-1.5">
                    <span className="font-medium">Progress</span>
                    <span className="font-medium">{b.daysMarked || 0}/90 days</span>
                  </div>
                  <div className="relative h-2 sm:h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full transition-all duration-1000"
                      style={{ width: `${pct(b.daysMarked || 0)}%` }}
                    />
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-[#B8860B] border-2 border-white shadow-md transition-all duration-1000"
                      style={{ left: `calc(${pct(b.daysMarked || 0)}% - 6px)` }}
                    />
                  </div>
                  <div className="flex justify-end mt-0.5 sm:mt-1">
                    <span className="text-[8px] sm:text-xs font-bold text-[#B8860B]">
                      {pct(b.daysMarked || 0)}% complete
                    </span>
                  </div>
                </div>

                {/* Button */}
                <button 
                  className="w-full flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-[10px] sm:text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 group/btn cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/teacher/batches/${b._id}/roadmap`);
                  }}
                >
                  Open Roadmap
                  <Icons.ArrowRight />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        {!loading && batches.length > 0 && (
          <div className="mt-6 sm:mt-8 pt-3 sm:pt-4 border-t border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-[8px] sm:text-xs text-gray-400">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span>All systems operational</span>
              </div>
              <div className="flex items-center gap-2 sm:gap-4">
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
                <span className="w-px h-3 sm:h-4 bg-gray-200" />
                <span>{batches.length} batches loaded</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease forwards;
        }
      `}</style>
    </TeacherShell>
  );
};

export default TeacherBatches;