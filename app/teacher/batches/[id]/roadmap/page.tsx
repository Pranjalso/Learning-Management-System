// app/teacher/batches/[id]/roadmap/page.tsx
"use client";

import { useEffect, useState, ChangeEvent, FC, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import gsap from "gsap";
import TeacherShell from "@/app/components/TeacherShell";

// DUMMY DATA REMOVED

interface RoadmapDay {
  dayId?: string;
  _id?: string;
  dayNumber: number;
  title: string;
  description?: string;
  isMarked: boolean;
  isCompleted?: boolean;
  zoomLink?: string;
  isEditing?: boolean;
}

interface Batch {
  name: string;
  course?: string;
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
  Check: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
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
  Edit: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Add: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Save: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  ),
  Cancel: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  Book: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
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
  CheckCircle: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Video: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="2.18" />
      <line x1="8" y1="2" x2="8" y2="22" />
      <line x1="16" y1="2" x2="16" y2="22" />
      <line x1="2" y1="8" x2="22" y2="8" />
      <line x1="2" y1="16" x2="22" y2="16" />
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

const TeacherRoadmap: FC = () => {
  const { id } = useParams();
  const router = useRouter();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingZoomDay, setEditingZoomDay] = useState<number | null>(null);
  const [zoomLinkInput, setZoomLinkInput] = useState("");
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch(`/api/v1/teacher/batches/${id}/roadmap`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const result = await res.json();
        setBatch({
          name: result.data.batchName,
          course: result.data.course?.courseId
        });
        
        const mappedRoadmap = result.data.days.map((day: any) => ({
          dayNumber: day.dayNumber,
          title: day.topicTitle,
          description: day.topicDescription,
          isCompleted: day.isCompleted,
          isMarked: day.isCompleted,
          zoomLink: day.zoomRecordingLink,
        }));
        
        setRoadmap(mappedRoadmap);
      } else {
        setToast({ message: "Failed to load roadmap", type: "error" });
      }
    } catch (error) {
      console.error("Error fetching roadmap:", error);
      setToast({ message: "An error occurred", type: "error" });
    } finally {
      setLoading(false);
    }
  };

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

  // Re-animate cards when roadmap changes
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
  }, [roadmap, loading]);

  useEffect(() => {
    if (!id) return;
    fetchData();
  }, [id]);

  // Toggle day status
  async function toggleDay(dayNum: number, currentStatus: boolean): Promise<void> {
    const newStatus = !currentStatus;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/v1/teacher/batches/${id}/progress/${dayNum}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setRoadmap((prev) =>
          prev.map((day) =>
            day.dayNumber === dayNum ? { ...day, isMarked: newStatus, isCompleted: newStatus } : day
          )
        );
        setToast({ message: `Day ${dayNum} marked as ${newStatus ? 'completed' : 'incomplete'}`, type: "success" });
      } else {
        setToast({ message: "Failed to update progress", type: "error" });
      }
    } catch (error) {
      console.error("Error toggling day:", error);
      setToast({ message: "An error occurred", type: "error" });
    }
  }

  async function handleSaveZoomLink(dayNum: number) {
    if (!zoomLinkInput.trim()) {
      setToast({ message: 'Please enter a valid URL', type: 'error' });
      return;
    }
    
    // Basic URL validation
    try {
      new URL(zoomLinkInput.trim());
    } catch {
      setToast({ message: 'Please enter a valid URL', type: 'error' });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/v1/teacher/batches/${id}/recordings/${dayNum}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ zoomRecordingLink: zoomLinkInput })
      });

      if (res.ok) {
        setRoadmap((prev) =>
          prev.map((day) =>
            day.dayNumber === dayNum ? { ...day, zoomLink: zoomLinkInput } : day
          )
        );
        setEditingZoomDay(null);
        setZoomLinkInput("");
        setToast({ message: "Recording link saved!", type: "success" });
      } else {
        setToast({ message: "Failed to save link", type: "error" });
      }
    } catch (error) {
      console.error("Error saving zoom link:", error);
      setToast({ message: "An error occurred", type: "error" });
    }
  }

  const startEditing = (dayNum: number, currentLink?: string) => {
    setEditingZoomDay(dayNum);
    setZoomLinkInput(currentLink || "");
  };

  const cancelEditing = () => {
    setEditingZoomDay(null);
    setZoomLinkInput("");
  };

  const markedCount = roadmap.filter((d) => d.isMarked).length;
  const pct = roadmap.length > 0 ? Math.round((markedCount / roadmap.length) * 100) : 0;

  const handleViewStudents = () => {
    setToast({ message: 'Student list feature coming soon', type: 'success' });
  };

  if (loading) {
    return (
      <TeacherShell>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-[#B8860B] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Loading roadmap...</p>
          </div>
        </div>
      </TeacherShell>
    );
  }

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
        <div ref={headerRef} className="mb-4 sm:mb-6">
          <button
            onClick={() => router.push("/teacher/batches")}
            className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-600 hover:text-[#B8860B] transition-colors mb-3 sm:mb-4 cursor-pointer group"
          >
            <Icons.ArrowLeft />
            <span className="group-hover:translate-x-[-3px] transition-transform font-medium">Back to Batches</span>
          </button>
          
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[#B8860B] mb-1">
                <Icons.Sparkle />
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em]">Batch Roadmap</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900">
                  {batch?.name}
                </h1>
                {batch?.course && <CourseBadge course={batch.course} />}
              </div>
            </div>
            <button
              onClick={handleViewStudents}
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-gray-700 border border-gray-200 rounded-xl hover:border-[#B8860B] hover:bg-[#F5E6C8]/20 hover:text-[#B8860B] transition-all duration-200 cursor-pointer group shadow-sm"
            >
              <Icons.Users />
              <span className="group-hover:translate-x-0.5 transition-transform">View Students</span>
            </button>
          </div>

          {/* Progress Section - Enhanced */}
          <div ref={progressRef} className="mt-4 sm:mt-5 bg-white rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(184,134,11,0.1)] p-5 sm:p-6 hover:shadow-[0_8px_40px_rgba(184,134,11,0.15)] transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-center">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-2.5 bg-[#F5E6C8]/40 rounded-xl">
                    <Icons.Calendar />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">Days Completed</span>
                    <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                      {markedCount} <span className="text-base sm:text-lg font-medium text-gray-400">of {roadmap.length}</span>
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-2 space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] sm:text-xs font-semibold text-gray-600">Overall Progress</span>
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
        </div>

        {/* Desktop Table View - Enhanced */}
        <div ref={tableRef} className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/30">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-semibold text-gray-800 flex items-center gap-2">
                <Icons.Book />
                Course Topics
              </h3>
              <span className="text-[10px] sm:text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                {roadmap.length} Topics
              </span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#F5E6C8]/30 to-transparent border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-gray-600 w-12">
                      <span className="sr-only">Checkbox</span>
                    </th>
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
                  {roadmap.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                            <div className="text-4xl">📋</div>
                          </div>
                          <div className="space-y-1">
                            <p className="text-base font-semibold text-gray-700">
                              No roadmap topics found
                            </p>
                            <p className="text-sm text-gray-500">Contact your administrator to add topics</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    roadmap.map((day, index) => (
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
                          <input
                            type="checkbox"
                            checked={day.isMarked}
                            onChange={() => toggleDay(day.dayNumber, day.isMarked)}
                            className="w-5 h-5 rounded border-gray-300 text-[#B8860B] focus:ring-[#B8860B] focus:ring-2 cursor-pointer transition-colors"
                          />
                        </td>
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
                          {editingZoomDay === day.dayNumber ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="url"
                                value={zoomLinkInput}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => setZoomLinkInput(e.target.value)}
                                placeholder="https://example.com/recording..."
                                className="flex-1 px-3 py-2 text-sm border-2 border-[#B8860B]/30 rounded-xl focus:ring-2 focus:ring-[#B8860B]/20 focus:border-[#B8860B] outline-none transition-all"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveZoomLink(day.dayNumber)}
                                className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#B8860B] to-[#D4A017] text-white text-xs font-semibold hover:shadow-lg transition-all duration-200 cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                onClick={cancelEditing}
                                className="px-3 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 transition-all duration-200 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : day.zoomLink ? (
                            <div className="flex items-center gap-2">
                              <a
                                href={day.zoomLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-all duration-200 cursor-pointer group"
                              >
                                <Icons.Video />
                                <span className="truncate max-w-[150px] group-hover:underline">View Recording</span>
                              </a>
                              <button
                                onClick={() => startEditing(day.dayNumber, day.zoomLink)}
                                className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-[#B8860B] transition-all duration-200 cursor-pointer"
                                title="Edit Recording Link"
                              >
                                <Icons.Edit />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditing(day.dayNumber)}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#B8860B] border-2 border-dashed border-[#B8860B] rounded-xl hover:bg-[#F5E6C8]/30 transition-all duration-200 cursor-pointer"
                            >
                              <Icons.Add />
                              Add Recording
                            </button>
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
              <span className="text-[#B8860B] font-bold text-lg">{markedCount}</span> / <span className="text-gray-500">{roadmap.length}</span> topics completed
            </span>
          </div>
        </div>

        {/* Mobile & Tablet Card View - Enhanced */}
        <div ref={cardsRef} className="md:hidden space-y-3 sm:space-y-4">
          {roadmap.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center shadow-sm">
              <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <div className="text-5xl">📋</div>
              </div>
              <p className="text-lg font-semibold text-gray-800 mb-2">No roadmap topics found</p>
              <p className="text-sm text-gray-500">Contact your administrator to add topics</p>
            </div>
          ) : (
            roadmap.map((day, index) => (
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
                  {/* Header - Day and Checkbox */}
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
                    
                    {/* Checkbox for status toggle */}
                    <input
                      type="checkbox"
                      checked={day.isMarked}
                      onChange={() => toggleDay(day.dayNumber, day.isMarked)}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded border-gray-300 text-[#B8860B] focus:ring-[#B8860B] focus:ring-2 cursor-pointer flex-shrink-0"
                    />
                  </div>

                  {/* Description */}
                  {day.description && (
                    <div className="mb-4 pl-0 sm:pl-13">
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {day.description}
                      </p>
                    </div>
                  )}

                  {/* Footer - Status and Recording */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-3 border-t border-gray-100/60 mt-1 gap-3">
                    {/* Status Icon */}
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
                    
                    {/* Recording - Enhanced */}
                    {editingZoomDay === day.dayNumber ? (
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                          type="url"
                          value={zoomLinkInput}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => setZoomLinkInput(e.target.value)}
                          placeholder="https://example.com/recording..."
                          className="flex-1 sm:w-48 px-3 py-2 text-sm border-2 border-[#B8860B]/30 rounded-xl focus:ring-2 focus:ring-[#B8860B]/20 focus:border-[#B8860B] outline-none transition-all"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveZoomLink(day.dayNumber)}
                          className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#B8860B] to-[#D4A017] text-white text-xs font-semibold hover:shadow-lg transition-all duration-200 cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="px-3 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 transition-all duration-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : day.zoomLink ? (
                      <div className="flex items-center gap-2">
                        <a
                          href={day.zoomLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-all duration-200 cursor-pointer"
                        >
                          <Icons.Video />
                          Watch Recording
                        </a>
                        <button
                          onClick={() => startEditing(day.dayNumber, day.zoomLink)}
                          className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-[#B8860B] transition-all duration-200 cursor-pointer"
                        >
                          <Icons.Edit />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEditing(day.dayNumber)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#B8860B] border-2 border-dashed border-[#B8860B] rounded-xl hover:bg-[#F5E6C8]/30 transition-all duration-200 cursor-pointer"
                      >
                        <Icons.Add />
                        Add Recording
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer for Mobile */}
        {!loading && roadmap.length > 0 && (
          <div className="md:hidden mt-4 px-4 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#B8860B] animate-pulse" />
              <span className="text-xs font-semibold text-gray-700">{roadmap.length} Topics</span>
            </div>
            <div className="text-xs font-medium text-gray-600">
              <span className="text-[#B8860B] font-bold text-base">{markedCount}</span> / {roadmap.length} completed
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease forwards;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </TeacherShell>
  );
};

export default TeacherRoadmap;