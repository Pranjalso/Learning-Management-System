// app/admin/batches/page.tsx
"use client";

import { useEffect, useState, FC, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";

interface Batch {
  _id: string;
  name: string;
  course: string;
  teacher?: { name: string };
  studentCount?: number;
  daysMarked?: number;
  totalDays?: number;
  status: string;
}

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  Search: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Close: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Batches: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  Active: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Completed: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Users: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Edit: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  User: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Check: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  ChevronRight: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  ToastSuccess: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  ThreeDots: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  ),
  Eye: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Plus: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Teacher: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Progress: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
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

/* ─── Modal Component ────────────────────── */
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

const Modal = ({ isOpen, onClose, title, children, size = "md" }: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: "power2.out" }
      );
      gsap.fromTo(
        modalRef.current,
        { opacity: 0, scale: 0.95, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.7)" }
      );
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
  };

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 cursor-pointer"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div
          ref={modalRef}
          className={`bg-white rounded-2xl shadow-2xl ${sizeClasses[size]} w-full max-h-[90vh] overflow-y-auto`}
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <Icons.Close />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </>
  );
};

/* ─── Add Batch Modal ──────────────────── */
const AddBatchModal = ({ 
  isOpen, 
  onClose, 
  onAdd, 
  courses 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onAdd: (data: any) => void; 
  courses: any[];
}) => {
  const [formData, setFormData] = useState({
    name: "",
    course: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    if (courses.length > 0 && !formData.course) {
      setFormData(prev => ({ ...prev, course: courses[0].courseId }));
    }
  }, [courses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Batch">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Batch Name *</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            placeholder="e.g., WD Batch Jun-26"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Course *</label>
          <select
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            value={formData.course}
            onChange={(e) => setFormData({ ...formData, course: e.target.value })}
          >
            {courses.map(c => (
              <option key={c._id} value={c.courseId}>{c.courseId} - {c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Start Date *</label>
          <input
            type="date"
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">End Date *</label>
          <input
            type="date"
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
        </div>
        <div className="bg-[#F5E6C8]/30 rounded-lg p-3 text-xs text-[#7A5C00] border border-[#B8860B]/20">
          <p>📚 New batch will be created with 90 days duration.</p>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            Create Batch
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Edit Batch Modal ──────────────────── */
const EditBatchModal = ({ 
  isOpen, 
  onClose, 
  batch, 
  onUpdate 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  batch: Batch | null;
  onUpdate: (id: string, data: any) => void;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    course: "WD001",
    status: "active",
  });

  useEffect(() => {
    if (batch) {
      setFormData({
        name: batch.name,
        course: batch.course,
        status: batch.status,
      });
    }
  }, [batch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (batch) {
      onUpdate(batch._id, formData);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Batch">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Batch Name *</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            placeholder="Batch name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Course *</label>
          <select
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            value={formData.course}
            onChange={(e) => setFormData({ ...formData, course: e.target.value })}
          >
            <option value="WD001">WD001 - Web Development</option>
            <option value="MERN001">MERN001 - MERN Stack</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
          <select
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            Update Batch
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── View Details Modal ──────────────────── */
const ViewDetailsModal = ({ isOpen, onClose, batch }: { isOpen: boolean; onClose: () => void; batch: Batch | null }) => {
  if (!batch) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Batch Details" size="lg">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-bold text-gray-900">{batch.name}</h4>
          <StatusBadge status={batch.status} />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500">Course</div>
            <div className="font-semibold text-gray-900 mt-1">
              <CourseBadge course={batch.course} />
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500">Teacher</div>
            <div className="font-semibold text-gray-900 mt-1">
              {batch.teacher?.name || 'Unassigned'}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500">Students</div>
            <div className="font-semibold text-gray-900 mt-1">{batch.studentCount || 0}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500">Progress</div>
            <div className="mt-1">
              <ProgressBar value={batch.daysMarked || 0} max={90} />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

/* ─── Pagination Component ────────────────── */
const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange,
  totalItems,
  itemsPerPage
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
}) => {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= maxVisible; i++) {
          pages.push(i);
        }
      } else if (currentPage >= totalPages - 2) {
        for (let i = totalPages - maxVisible + 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }
    return pages;
  };

  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-gray-100 gap-3">
      <span className="text-sm text-gray-500">
        Showing <strong className="text-gray-700">{startIndex}</strong> – <strong className="text-gray-700">{endIndex}</strong> of <strong className="text-gray-700">{totalItems}</strong> batches
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`p-1.5 rounded-lg transition-all ${
            currentPage === 1
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:bg-gray-100 hover:text-[#B8860B] cursor-pointer"
          }`}
        >
          <Icons.ChevronLeft />
        </button>
        
        {getPageNumbers().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              currentPage === page
                ? "bg-[#B8860B] text-white shadow-md"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {page}
          </button>
        ))}
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`p-1.5 rounded-lg transition-all ${
            currentPage === totalPages
              ? "text-gray-300 cursor-not-allowed"
              : "text-gray-600 hover:bg-gray-100 hover:text-[#B8860B] cursor-pointer"
          }`}
        >
          <Icons.ChevronRight />
        </button>
      </div>
    </div>
  );
};

const CourseBadge: FC<{ course: string }> = ({ course }) => {
  const isWD = course === "WD001";
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-semibold ${
        isWD ? "bg-[#E3F2FD] text-[#1565C0]" : "bg-[#FFF8E1] text-[#E65100]"
      }`}
    >
      {course}
    </span>
  );
};

const StatusBadge: FC<{ status: string }> = ({ status }) => {
  const isActive = status?.toLowerCase() === "active";
  const isCompleted = status?.toLowerCase() === "completed";
  
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-semibold ${
        isActive ? "bg-[#E8F5E9] text-[#2E7D32]" : 
        isCompleted ? "bg-[#F5F5F2] text-[#666]" :
        "bg-[#FFF8E1] text-[#F57F17]"
      }`}
    >
      <span className={`w-1 h-1 rounded-full ${
        isActive ? "bg-[#2E7D32]" : 
        isCompleted ? "bg-[#666]" :
        "bg-[#F57F17]"
      }`} />
      {status}
    </span>
  );
};

const ProgressBar: FC<{ value: number; max: number }> = ({ value, max }) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (barRef.current) {
      gsap.fromTo(
        barRef.current,
        { width: "0%" },
        {
          width: `${pct}%`,
          duration: 1.2,
          ease: "power2.out",
          delay: 0.3
        }
      );
    }
  }, [pct]);

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 sm:h-1.5 bg-[rgba(0,0,0,0.08)] rounded-full overflow-hidden">
        <div
          ref={barRef}
          className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full"
        />
      </div>
      <span className="text-[9px] sm:text-[10px] font-medium text-gray-500 whitespace-nowrap min-w-[36px] sm:min-w-[44px]">
        {value}/{max}d
      </span>
    </div>
  );
};

/* ─── Batch Card Component ───────────────── */
const BatchCard = ({ batch, onEdit, onView }: { batch: Batch; onEdit: () => void; onView: () => void }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.06)] p-3 sm:p-4 hover:shadow-[0_8px_30px_rgba(184,134,11,0.10)] transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
              <span className="text-[#B8860B] text-[10px] sm:text-xs font-bold">
                {batch.name.split(" ")[0].charAt(0)}
              </span>
            </div>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">{batch.name}</h3>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <CourseBadge course={batch.course} />
            <StatusBadge status={batch.status} />
          </div>
        </div>
        
        <div className="relative flex-shrink-0 ml-2">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition-all cursor-pointer"
          >
            <Icons.ThreeDots />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-1 w-32 sm:w-36 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-10">
              <button
                onClick={() => { onEdit(); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[10px] sm:text-xs text-gray-700 hover:bg-[#F5E6C8]/30 transition-colors cursor-pointer"
              >
                <Icons.Edit />
                Edit
              </button>
              <button
                onClick={() => { onView(); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[10px] sm:text-xs text-gray-700 hover:bg-[#F5E6C8]/30 transition-colors cursor-pointer"
              >
                <Icons.Eye />
                View Details
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-gray-500">
            <Icons.Teacher />
            <span className="truncate text-[8px] sm:text-[10px]">{batch.teacher?.name || 'N/A'}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-gray-500">
            <Icons.Users />
            <span className="text-[10px] sm:text-xs font-medium">{batch.studentCount || 0}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-gray-500">
            <Icons.Progress />
            <span className="text-[10px] sm:text-xs font-medium">{batch.daysMarked || 0}/90</span>
          </div>
        </div>
      </div>

      <div className="mt-2 sm:mt-3">
        <ProgressBar value={batch.daysMarked || 0} max={90} />
      </div>
    </div>
  );
};

export default function AdminBatches() {
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const ITEMS_PER_PAGE = 10;

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  // Dummy Data
  const DUMMY_BATCHES: Batch[] = [
    { 
      _id: "1", 
      name: "Web Development Bootcamp 2026", 
      course: "WD001", 
      teacher: { name: "Priya Sharma" }, 
      studentCount: 24, 
      daysMarked: 15,
      status: "active" 
    },
    { 
      _id: "2", 
      name: "Data Science & Analytics", 
      course: "MERN001", 
      teacher: { name: "Rahul Mehta" }, 
      studentCount: 18, 
      daysMarked: 8,
      status: "active" 
    },
    { 
      _id: "3", 
      name: "Mobile App Development", 
      course: "WD001", 
      teacher: { name: "Sneha Patel" }, 
      studentCount: 12, 
      daysMarked: 3,
      status: "active" 
    },
    { 
      _id: "4", 
      name: "Cloud Architecture & DevOps", 
      course: "MERN001", 
      teacher: { name: "Arjun Nair" }, 
      studentCount: 15, 
      daysMarked: 0,
      status: "active" 
    },
    { 
      _id: "5", 
      name: "UX/UI Design Masterclass", 
      course: "WD001", 
      teacher: { name: "Meera Krishnan" }, 
      studentCount: 20, 
      daysMarked: 90,
      status: "completed" 
    },
    { 
      _id: "6", 
      name: "Full Stack JavaScript", 
      course: "MERN001", 
      teacher: { name: "Vikram Joshi" }, 
      studentCount: 30, 
      daysMarked: 90,
      status: "completed" 
    },
    { 
      _id: "7", 
      name: "Python for Data Science", 
      course: "WD001", 
      teacher: { name: "Ananya Gupta" }, 
      studentCount: 22, 
      daysMarked: 53,
      status: "active" 
    },
    { 
      _id: "8", 
      name: "Machine Learning Fundamentals", 
      course: "MERN001", 
      teacher: { name: "David Chen" }, 
      studentCount: 16, 
      daysMarked: 27,
      status: "active" 
    },
    { 
      _id: "9", 
      name: "Digital Marketing Pro", 
      course: "WD001", 
      teacher: { name: "Sarah Johnson" }, 
      studentCount: 28, 
      daysMarked: 72,
      status: "active" 
    },
    { 
      _id: "10", 
      name: "Cybersecurity Essentials", 
      course: "MERN001", 
      teacher: { name: "Michael Brown" }, 
      studentCount: 14, 
      daysMarked: 90,
      status: "completed" 
    },
    { 
      _id: "11", 
      name: "React Native Bootcamp", 
      course: "WD001", 
      teacher: { name: "Ravi Kumar" }, 
      studentCount: 19, 
      daysMarked: 61,
      status: "active" 
    },
    { 
      _id: "12", 
      name: "AWS Cloud Practitioner", 
      course: "MERN001", 
      teacher: { name: "Deepa Reddy" }, 
      studentCount: 25, 
      daysMarked: 35,
      status: "active" 
    }
  ];

  // Initialize with real batches and courses
  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    Promise.all([
      fetch("/api/v1/admin/batches", { headers }).then(res => res.json()),
      fetch("/api/v1/admin/courses", { headers }).then(res => res.json())
    ])
      .then(([batchesJson, coursesJson]) => {
        const batchesData = batchesJson.data ?? batchesJson;
        const coursesData = coursesJson.data ?? coursesJson;

        if (Array.isArray(batchesData)) {
          setBatches(batchesData.map((b: any) => ({
            _id: b._id,
            name: b.name ?? b.batchName,
            course: typeof b.courseId === "object" ? (b.courseId?.name ?? b.courseId?.courseId) : (b.course ?? b.courseId),
            teacher: b.teacher ? { name: b.teacher.name } : undefined,
            studentCount: b.studentCount ?? 0,
            daysMarked: b.completedDays ?? b.daysMarked ?? 0,
            totalDays: b.totalDays ?? 90,
            status: b.status ?? "active"
          })));
        }

        if (Array.isArray(coursesData)) {
          setCourses(coursesData);
        }
      })
      .catch((err) => {
        console.error("Batches/courses loading error:", err);
        setToast({ message: "Failed to load batches or courses.", type: "error" });
      })
      .finally(() => {
        setLoading(false);
      });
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
        const cards = statsRef.current.querySelectorAll(".stat-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", delay: 0.2 }
        );
      }

      if (filterRef.current) {
        gsap.fromTo(
          filterRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.3, ease: "power2.out" }
        );
      }

      if (tableRef.current) {
        gsap.fromTo(
          tableRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.4, ease: "power2.out" }
        );
      }

      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".batch-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.08,
            ease: "power2.out",
            delay: 0.2,
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Re-animate cards when data changes (after loading)
  useEffect(() => {
    if (!loading && cardsRef.current) {
      const timer = setTimeout(() => {
        const cards = cardsRef.current?.querySelectorAll(".batch-card");
        if (cards && cards.length > 0) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.08,
              ease: "power2.out",
              delay: 0.1,
            }
          );
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [batches, loading]);

  // Filter batches
  const filteredBatches = batches.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(search.toLowerCase()) ||
                          b.course.toLowerCase().includes(search.toLowerCase()) ||
                          (b.teacher?.name || "").toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || b.status.toLowerCase() === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  // Paginate
  const totalItems = filteredBatches.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentBatches = filteredBatches.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filter]);

  const stats = {
    total: batches.length,
    active: batches.filter(b => b.status === "active").length,
    completed: batches.filter(b => b.status === "completed").length,
    totalStudents: batches.reduce((acc, b) => acc + (b.studentCount || 0), 0),
  };

  const handleEditClick = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsEditModalOpen(true);
  };

  const handleViewClick = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsViewModalOpen(true);
  };

  const handleDeleteClick = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsDeleteModalOpen(true);
  };

  const handleBatchClick = (batchId: string) => {
    router.push(`/admin/batches/${batchId}`);
  };

  const handleAddBatch = async (data: { name: string; course: string; startDate: string; endDate: string }) => {
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const selectedCourse = courses.find(c => c.courseId === data.course);
      const courseDbId = selectedCourse ? selectedCourse._id : data.course;

      const res = await fetch("/api/v1/admin/batches", {
        method: "POST",
        headers,
        body: JSON.stringify({
          batchName: data.name,
          courseId: courseDbId
        })
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Failed to create batch");
      }

      const b = json.data ?? json;
      const newBatch: Batch = {
        _id: b._id,
        name: b.name ?? b.batchName,
        course: typeof b.courseId === "object" ? (b.courseId?.name ?? b.courseId?.courseId) : (b.course ?? b.courseId),
        teacher: b.teacher ? { name: b.teacher.name } : undefined,
        studentCount: b.studentCount ?? 0,
        daysMarked: b.completedDays ?? b.daysMarked ?? 0,
        totalDays: b.totalDays ?? 90,
        status: b.status ?? "active"
      };

      setBatches([newBatch, ...batches]);
      setToast({ message: `Batch "${newBatch.name}" created successfully!`, type: "success" });
    } catch (err: any) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const handleUpdateBatch = async (id: string, data: { name: string; course: string; status: string }) => {
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      let res;
      if (data.status === "completed") {
        res = await fetch(`/api/v1/admin/batches/${id}/complete`, {
          method: "PUT",
          headers
        });
      } else {
        res = await fetch(`/api/v1/admin/batches/${id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({
            status: data.status
          })
        });
      }

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Failed to update batch");
      }

      setBatches(prev => 
        prev.map(b => 
          b._id === id 
            ? { ...b, status: data.status }
            : b
        )
      );
      setToast({ message: "Batch updated successfully!", type: "success" });
    } catch (err: any) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const handleDeleteBatch = async () => {
    if (!selectedBatch) return;
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`/api/v1/admin/batches/${selectedBatch._id}`, {
        method: "DELETE",
        headers
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Failed to delete batch");
      }

      setBatches(prev => prev.filter(b => b._id !== selectedBatch._id));
      setToast({ message: `Batch "${selectedBatch.name}" deleted successfully!`, type: "success" });
    } catch (err: any) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setSelectedBatch(null);
    }
  };

  return (
    <AdminShell>
      <div ref={containerRef} className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header */}
        <div ref={headerRef} className="mb-4 sm:mb-6">
          <div className="flex items-center gap-2 text-[#B8860B] mb-1">
            <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
            <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">Batch Management</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Batches</h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">Manage active training cohorts and academic cycles.</p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Icons.Plus />
              <span className="hidden xs:inline">Create Batch</span>
              <span className="xs:hidden">New</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div ref={statsRef} className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
          {/* Total Batches Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Batches</span>
                  <span className="md:hidden">Batches</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{stats.total}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Batches />
              </div>
            </div>
          </div>

          {/* Active Batches Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Active Batches</span>
                  <span className="md:hidden">Active</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#2E7D32] mt-0.5 sm:mt-1">{stats.active}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Active />
              </div>
            </div>
          </div>

          {/* Completed Batches Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Completed Batches</span>
                  <span className="md:hidden">Completed</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#666] mt-0.5 sm:mt-1">{stats.completed}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Completed />
              </div>
            </div>
          </div>

          {/* Total Students Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Students</span>
                  <span className="md:hidden">Students</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{stats.totalStudents}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Users />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div ref={filterRef} className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
          <div className="flex-1 min-w-[100px] sm:min-w-[180px] relative">
            <span className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Icons.Search />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full h-8 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            />
          </div>

          <div className="flex items-center gap-1 bg-gray-50 p-0.5 sm:p-1 rounded-xl overflow-x-auto scrollbar-hide">
            {["All", "Active", "Completed"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-2 sm:px-3 py-0.5 sm:py-1.5 text-[9px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  filter === f
                    ? "bg-[#B8860B] text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table View */}
        <div ref={tableRef} className="hidden lg:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto scrollbar-hide">
            <div className="min-w-[700px]">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Batch Name</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Course</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Teacher</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Students</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Progress</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 7 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 w-20 animate-pulse bg-[rgba(0,0,0,0.06)] rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : currentBatches.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-4xl">📚</div>
                          <p className="text-sm font-medium text-gray-600">No batches found</p>
                          <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentBatches.map((b) => (
                      <tr
                        key={b._id}
                        className="hover:bg-gray-50 transition-colors group cursor-pointer"
                        onClick={() => handleBatchClick(b._id)}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-[#F5E6C8] flex items-center justify-center">
                              <span className="text-[#B8860B] text-[10px] font-bold">
                                {b.name.split(" ")[0].charAt(0)}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 hover:text-[#B8860B] transition-colors">
                              {b.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <CourseBadge course={b.course} />
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-700">{b.teacher?.name || "Unassigned"}</span>
                          {!b.teacher && (
                            <span className="text-[8px] text-red-500 font-medium">(Required)</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Icons.User />
                            <span className="text-sm font-medium text-gray-700">{b.studentCount || 0}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 min-w-[130px]">
                          <ProgressBar value={b.daysMarked || 0} max={90} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleEditClick(b); }}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] transition-all cursor-pointer"
                              title="Edit Batch"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleViewClick(b); }}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] transition-all cursor-pointer"
                              title="View Details"
                            >
                              <Icons.Eye />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {!loading && totalItems > 0 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={totalItems}
              itemsPerPage={ITEMS_PER_PAGE}
            />
          )}
        </div>

        {/* Card View - Mobile & Tablet */}
        <div ref={cardsRef} className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100/80 p-3 sm:p-4 animate-pulse">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gray-200 rounded-lg" />
                  <div className="flex-1 h-3 sm:h-4 bg-gray-200 rounded w-3/4" />
                </div>
                <div className="mt-2 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="bg-gray-200 rounded-lg h-6 sm:h-8" />
                  ))}
                </div>
                <div className="mt-2 sm:mt-3 h-1.5 sm:h-2 bg-gray-200 rounded-full" />
              </div>
            ))
          ) : currentBatches.length === 0 ? (
            <div className="col-span-1 sm:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-8 sm:p-12 text-center">
              <div className="text-4xl mb-4">📚</div>
              <p className="text-sm font-medium text-gray-600">No batches found</p>
              <p className="text-xs text-gray-400 mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            currentBatches.map((b) => (
              <BatchCard
                key={b._id}
                batch={b}
                onEdit={() => handleEditClick(b)}
                onView={() => handleViewClick(b)}
              />
            ))
          )}

          {!loading && totalItems > 0 && (
            <div className="col-span-1 sm:col-span-2">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={totalItems}
                itemsPerPage={ITEMS_PER_PAGE}
              />
            </div>
          )}
        </div>

        {/* Modals */}
        <AddBatchModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddBatch}
          courses={courses}
        />

        <EditBatchModal
          isOpen={isEditModalOpen}
          onClose={() => { setIsEditModalOpen(false); setSelectedBatch(null); }}
          batch={selectedBatch}
          onUpdate={handleUpdateBatch}
        />

        <ViewDetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedBatch(null); }}
          batch={selectedBatch}
        />

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-50">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsDeleteModalOpen(false)} />
            <div className="fixed inset-0 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative z-50">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="15" y1="9" x2="9" y2="15"/>
                      <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                  </div>
                  <h4 className="text-lg font-bold text-gray-900 mb-2">Delete Batch</h4>
                  <p className="text-sm text-gray-600 mb-2">Are you sure you want to delete <strong>{selectedBatch?.name}</strong>?</p>
                  <p className="text-xs text-red-500 mb-6">⚠️ This action cannot be undone.</p>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsDeleteModalOpen(false)} 
                      className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => { 
                        setIsDeleteModalOpen(false); 
                        handleDeleteBatch(); 
                      }} 
                      className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <style jsx>{`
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
        `}</style>
      </div>
    </AdminShell>
  );
}