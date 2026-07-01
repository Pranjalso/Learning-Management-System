// app/admin/batches/[id]/page.tsx
"use client";

import { useEffect, useState, FC, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

interface Teacher {
  name: string;
}

interface Batch {
  _id: string;
  name: string;
  course: string;
  teacher?: Teacher;
  students?: Student[];
  daysMarked?: number;
  status: string;
  whatsappLink?: string;
  createdAt?: string;
}

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  Close: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Edit: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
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
  User: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Mail: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  Phone: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6" />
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
  Check: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  ToastSuccess: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  WhatsApp: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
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
  Progress: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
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

/* ─── Edit WA Link Modal ──────────────────── */
const EditWALinkModal = ({ 
  isOpen, 
  onClose, 
  currentLink, 
  onSave 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  currentLink?: string;
  onSave: (link: string) => void;
}) => {
  const [link, setLink] = useState("");

  useEffect(() => {
    if (isOpen) {
      setLink(currentLink || "");
    }
  }, [isOpen, currentLink]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (link.trim()) {
      onSave(link);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit WhatsApp Link">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp Group Link</label>
          <input
            type="url"
            required
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            placeholder="https://chat.whatsapp.com/..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <p className="text-[10px] text-gray-400 mt-1">Enter the WhatsApp group invite link for this batch</p>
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
            Save Link
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Confirm Dialog ────────────────────── */
const ConfirmDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  studentCount,
  batchName
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
  studentCount: number;
  batchName: string;
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: "power2.out" }
      );
      gsap.fromTo(
        dialogRef.current,
        { opacity: 0, scale: 0.95, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.7)" }
      );
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 cursor-pointer"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div
          ref={dialogRef}
          className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6"
        >
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">Mark Batch Complete?</h4>
            <p className="text-sm text-gray-600 mb-2">
              You are about to mark <strong className="text-gray-900">{batchName}</strong> as complete.
            </p>
            <p className="text-sm text-gray-600 mb-6">
              This will generate and email certificates to all <strong className="text-gray-900">{studentCount}</strong> students in this batch. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                Confirm Complete
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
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

const ProgressBar: FC<{ value: number; max: number; showLabel?: boolean }> = ({ 
  value, 
  max, 
  showLabel = true 
}) => {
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
          delay: 0.5
        }
      );
    }
  }, [pct]);

  return (
    <div className="space-y-1">
      <div className="h-1.5 sm:h-2 bg-[rgba(0,0,0,0.08)] rounded-full overflow-hidden">
        <div
          ref={barRef}
          className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full"
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-[10px] sm:text-xs text-gray-500">
          <span>{value} of {max} days</span>
          <span className="font-semibold text-[#B8860B]">{pct}%</span>
        </div>
      )}
    </div>
  );
};

/* ─── Student Card Component ───────────────── */
const StudentCard = ({ student }: { student: Student }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-100/80 shadow-[0_2px_8px_rgba(184,134,11,0.06)] p-3 hover:shadow-[0_4px_16px_rgba(184,134,11,0.10)] transition-all duration-300 group">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
          <span className="text-[#B8860B] text-sm font-bold">
            {student.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 truncate">{student.name}</h4>
          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Icons.Mail />
              <span className="truncate">{student.email}</span>
            </div>
            <span className="hidden sm:inline text-gray-300">|</span>
            <div className="flex items-center gap-1">
              <Icons.Phone />
              <span>{student.phone}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dummy Data for all batches
const DUMMY_BATCHES: Record<string, Batch> = {
  "1": {
    _id: "1",
    name: "Web Development Bootcamp 2026",
    course: "WD001",
    teacher: { name: "Priya Sharma" },
    students: [
      { _id: "s1", name: "Aarav Mehta", email: "aarav.mehta@email.com", phone: "9876543210" },
      { _id: "s2", name: "Priya Singh", email: "priya.singh@email.com", phone: "9876543211" },
      { _id: "s3", name: "Rohan Kumar", email: "rohan.kumar@email.com", phone: "9876543212" },
      { _id: "s4", name: "Sneha Patel", email: "sneha.patel@email.com", phone: "9876543213" },
      { _id: "s5", name: "Arjun Nair", email: "arjun.nair@email.com", phone: "9876543214" },
    ],
    daysMarked: 15,
    status: "active",
    whatsappLink: "https://chat.whatsapp.com/WebDev2026",
    createdAt: "2024-01-15T10:30:00Z"
  },
  "2": {
    _id: "2",
    name: "Data Science & Analytics",
    course: "MERN001",
    teacher: { name: "Rahul Mehta" },
    students: [
      { _id: "s6", name: "Kavya Reddy", email: "kavya.reddy@email.com", phone: "9876543215" },
      { _id: "s7", name: "Vikram Joshi", email: "vikram.joshi@email.com", phone: "9876543216" },
      { _id: "s8", name: "Meena Iyer", email: "meena.iyer@email.com", phone: "9876543217" },
    ],
    daysMarked: 8,
    status: "active",
    whatsappLink: "https://chat.whatsapp.com/DataScience2026",
    createdAt: "2024-02-01T10:30:00Z"
  },
  "3": {
    _id: "3",
    name: "Mobile App Development",
    course: "WD001",
    teacher: { name: "Sneha Patel" },
    students: [
      { _id: "s9", name: "Nikhil Sharma", email: "nikhil.sharma@email.com", phone: "9876543218" },
      { _id: "s10", name: "Ananya Gupta", email: "ananya.gupta@email.com", phone: "9876543219" },
      { _id: "s11", name: "Rahul Desai", email: "rahul.desai@email.com", phone: "9876543220" },
      { _id: "s12", name: "Pooja Verma", email: "pooja.verma@email.com", phone: "9876543221" },
      { _id: "s13", name: "Kiran Rao", email: "kiran.rao@email.com", phone: "9876543222" },
    ],
    daysMarked: 3,
    status: "active",
    whatsappLink: "https://chat.whatsapp.com/MobileAppDev",
    createdAt: "2024-01-20T10:30:00Z"
  },
  "4": {
    _id: "4",
    name: "Cloud Architecture & DevOps",
    course: "MERN001",
    teacher: { name: "Arjun Nair" },
    students: [
      { _id: "s14", name: "Deepak Kumar", email: "deepak.kumar@email.com", phone: "9876543223" },
      { _id: "s15", name: "Sita Reddy", email: "sita.reddy@email.com", phone: "9876543224" },
    ],
    daysMarked: 0,
    status: "active",
    whatsappLink: "https://chat.whatsapp.com/CloudDevOps",
    createdAt: "2024-03-01T10:30:00Z"
  },
  "5": {
    _id: "5",
    name: "UX/UI Design Masterclass",
    course: "WD001",
    teacher: { name: "Meera Krishnan" },
    students: [
      { _id: "s16", name: "Mohan Singh", email: "mohan.singh@email.com", phone: "9876543225" },
      { _id: "s17", name: "Radha Patel", email: "radha.patel@email.com", phone: "9876543226" },
      { _id: "s18", name: "Gopal Sharma", email: "gopal.sharma@email.com", phone: "9876543227" },
    ],
    daysMarked: 90,
    status: "completed",
    whatsappLink: "https://chat.whatsapp.com/UXUIDesign",
    createdAt: "2023-10-01T10:30:00Z"
  }
};

export default function AdminBatchDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [isWALinkModalOpen, setIsWALinkModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const studentsRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // Load batch from real API
  const loadBatch = async () => {
    if (!id) return;
    setLoading(true);
    
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/v1/admin/batches/${id}`, { headers });
      
      if (!res.ok) {
        throw new Error("Failed to load batch");
      }

      const json = await res.json();
      const batchData = json.data;
      
      const normalizedBatch: Batch = {
        _id: String(batchData._id),
        name: batchData.batchName,
        course: batchData.courseId?.courseId || batchData.course,
        teacher: batchData.teacherId ? { name: batchData.teacherId.name || batchData.teacherId.email } : undefined,
        students: batchData.students?.map((s: any) => ({
          _id: String(s._id),
          name: s.name,
          email: s.email,
          phone: s.phone
        })),
        daysMarked: batchData.completedDays,
        status: batchData.status,
        whatsappLink: batchData.whatsappGroupLink,
        createdAt: batchData.createdAt
      };
      
      setBatch(normalizedBatch);
    } catch (err) {
      console.error("Failed to load batch:", err);
      setBatch(null);
      setToast({ message: "Batch not found", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatch();
  }, [id]);

  // GSAP Animations
  useEffect(() => {
    if (!batch) return;
    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: -20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
        );
      }

      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.2, ease: "power2.out" }
        );
      }

      if (studentsRef.current) {
        const cards = studentsRef.current.querySelectorAll(".student-card");
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.06,
            ease: "power2.out",
            delay: 0.3,
          }
        );
      }

      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { opacity: 0, x: 20 },
          { opacity: 1, x: 0, duration: 0.5, delay: 0.4, ease: "power2.out" }
        );
      }
    });

    return () => ctx.revert();
  }, [batch]);

  const handleEditWALink = () => {
    setIsWALinkModalOpen(true);
  };

  const handleSaveWALink = async (link: string) => {
    if (!batch) return;
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/v1/admin/batches/${batch._id}/whatsapp`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ whatsappGroupLink: link })
      });

      if (!res.ok) {
        throw new Error("Failed to update WhatsApp link");
      }

      await loadBatch();
      setToast({ message: "WhatsApp link updated successfully!", type: "success" });
    } catch (err) {
      console.error("Failed to update WhatsApp link:", err);
      setToast({ message: "Failed to update WhatsApp link", type: "error" });
    }
  };

  const handleMarkComplete = async () => {
    if (!batch) return;
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/v1/admin/batches/${batch._id}/complete`, {
        method: "PUT",
        headers
      });

      if (!res.ok) {
        throw new Error("Failed to mark batch as complete");
      }

      await loadBatch();
      setConfirmDialog(false);
      setToast({
        message: `Batch "${batch.name}" marked complete!`,
        type: "success",
      });
    } catch (err) {
      console.error("Failed to mark batch as complete:", err);
      setToast({ message: "Failed to mark batch as complete", type: "error" });
    }
  };

  if (loading) {
    return (
      <AdminShell>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-[#B8860B] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Loading batch details...</p>
          </div>
        </div>
      </AdminShell>
    );
  }

  if (!batch) {
    return (
      <AdminShell>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="text-4xl mb-3">🔍</div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Batch Not Found</h2>
          <p className="text-sm text-gray-500">The batch you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push("/admin/batches")}
            className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            Back to Batches
          </button>
        </div>
      </AdminShell>
    );
  }

  const pct = batch ? Math.min(100, Math.round(((batch.daysMarked || 0) / 90) * 100)) : 0;

  return (
    <AdminShell>
      <div ref={containerRef} className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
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
            onClick={() => router.push("/admin/batches")}
            className="flex items-center gap-1 text-xs sm:text-sm text-gray-500 hover:text-[#B8860B] transition-colors mb-2 cursor-pointer group"
          >
            <Icons.ArrowLeft />
            <span className="group-hover:translate-x-[-2px] transition-transform">Back to Batches</span>
          </button>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900">{batch.name}</h1>
            <CourseBadge course={batch.course} />
            <StatusBadge status={batch.status} />
            <div className="flex-1" />
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleEditWALink}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <Icons.WhatsApp />
                <span className="hidden xs:inline">Edit WA Link</span>
                <span className="xs:inline">WA Link</span>
              </button>
              {batch.status !== "completed" && (
                <button
                  onClick={() => setConfirmDialog(true)}
                  className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  <span className="hidden xs:inline">Mark Complete</span>
                  <span className="xs:inline">Complete</span>
                </button>
              )}
            </div>
          </div>
          {batch.whatsappLink && (
            <div className="flex items-center gap-1.5 sm:gap-2 mt-2 p-1.5 sm:p-2 bg-[#E8F5E9] rounded-lg border border-green-200 overflow-x-auto">
              <Icons.WhatsApp />
              <span className="text-[10px] sm:text-sm text-green-700 whitespace-nowrap">WhatsApp Group: </span>
              <a 
                href={batch.whatsappLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[10px] sm:text-sm text-green-600 hover:text-green-800 underline truncate cursor-pointer"
              >
                {batch.whatsappLink}
              </a>
            </div>
          )}
        </div>

        {/* Content */}
        <div ref={contentRef} className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Students List */}
          <div ref={studentsRef} className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between px-3 sm:px-5 py-2.5 sm:py-3 border-b border-gray-100">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[#B8860B]">
                    <Icons.Users />
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-gray-800">
                    Students ({batch.students?.length || 0})
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-xs text-gray-500">
                    {batch.students?.filter(s => s).length || 0} enrolled
                  </span>
                </div>
              </div>
              
              {/* Desktop Table View - Hidden on mobile */}
              <div className="hidden sm:block overflow-x-auto scrollbar-hide">
                <div className="min-w-[500px]">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Student</th>
                        <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Email</th>
                        <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Phone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(batch.students || []).length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                            <div className="flex flex-col items-center gap-2">
                              <div className="text-3xl">👤</div>
                              <p className="text-sm font-medium">No students in this batch</p>
                              <p className="text-xs text-gray-400">Students will appear here once enrolled</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        (batch.students || []).map((s, index) => (
                          <tr
                            key={s._id}
                            className="hover:bg-gray-50 transition-colors cursor-pointer"
                            style={{
                              opacity: 0,
                              animation: `fadeIn 0.3s ease forwards ${0.3 + index * 0.05}s`,
                            }}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
                                  <span className="text-[#B8860B] text-xs font-bold">
                                    {s.name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <span className="text-sm font-semibold text-gray-900 truncate">{s.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5 text-sm text-gray-600 truncate max-w-[150px]">
                                <Icons.Mail />
                                {s.email}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1.5 text-sm text-gray-600 whitespace-nowrap">
                                <Icons.Phone />
                                {s.phone}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card View - Shown only on mobile */}
              <div className="sm:hidden p-3 space-y-2">
                {(batch.students || []).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-3xl mb-2">👤</div>
                    <p className="text-sm font-medium">No students in this batch</p>
                    <p className="text-xs text-gray-400">Students will appear here once enrolled</p>
                  </div>
                ) : (
                  (batch.students || []).map((s) => (
                    <StudentCard key={s._id} student={s} />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Teacher Progress */}
          <div ref={progressRef} className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 hover:shadow-md transition-all duration-300">
              <h3 className="text-xs sm:text-sm font-bold text-gray-800 mb-3 sm:mb-4">Teacher Progress</h3>
              
              <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4 p-2.5 sm:p-3 bg-[#F5E6C8]/20 rounded-lg border border-[#B8860B]/10">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#B8860B] flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs sm:text-sm font-bold">
                    {batch.teacher?.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900">
                    {batch.teacher?.name || "Unassigned"}
                  </p>
                  <p className="text-[10px] sm:text-xs text-gray-500">
                    {batch.teacher ? "Assigned Teacher" : "No teacher assigned"}
                  </p>
                </div>
              </div>

              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-[10px] sm:text-sm">
                  <span className="text-gray-600">Course Progress</span>
                  <span className="font-bold text-[#B8860B]">{pct}%</span>
                </div>
                <ProgressBar value={batch.daysMarked || 0} max={90} showLabel={false} />
                
                <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-2 sm:pt-3 border-t border-gray-100">
                  <div className="text-center p-1.5 sm:p-2 bg-gray-50 rounded-lg">
                    <div className="text-base sm:text-lg font-bold text-gray-900">{batch.daysMarked || 0}</div>
                    <div className="text-[8px] sm:text-[10px] text-gray-500 font-medium uppercase">Days Done</div>
                  </div>
                  <div className="text-center p-1.5 sm:p-2 bg-gray-50 rounded-lg">
                    <div className="text-base sm:text-lg font-bold text-gray-900">90</div>
                    <div className="text-[8px] sm:text-[10px] text-gray-500 font-medium uppercase">Total Days</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 hover:shadow-md transition-all duration-300">
              <h3 className="text-xs sm:text-sm font-bold text-gray-800 mb-2 sm:mb-3">Quick Stats</h3>
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex justify-between items-center py-1 border-b border-gray-50">
                  <span className="text-[10px] sm:text-xs text-gray-500">Course</span>
                  <span className="text-[10px] sm:text-xs font-semibold text-gray-900">{batch.course}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-gray-50">
                  <span className="text-[10px] sm:text-xs text-gray-500">Total Students</span>
                  <span className="text-[10px] sm:text-xs font-semibold text-gray-900">{batch.students?.length || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-gray-50">
                  <span className="text-[10px] sm:text-xs text-gray-500">Status</span>
                  <StatusBadge status={batch.status} />
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-[10px] sm:text-xs text-gray-500">Completion</span>
                  <span className="text-[10px] sm:text-xs font-semibold text-[#B8860B]">{pct}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        <EditWALinkModal
          isOpen={isWALinkModalOpen}
          onClose={() => setIsWALinkModalOpen(false)}
          currentLink={batch.whatsappLink}
          onSave={handleSaveWALink}
        />

        <ConfirmDialog
          isOpen={confirmDialog}
          onClose={() => setConfirmDialog(false)}
          onConfirm={handleMarkComplete}
          studentCount={batch.students?.length || 0}
          batchName={batch.name}
        />

        <style jsx>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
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
      </div>
    </AdminShell>
  );
};
