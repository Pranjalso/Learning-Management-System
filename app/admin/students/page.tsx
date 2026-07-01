"use client";

import { useEffect, useState, useCallback, ChangeEvent, FC, useRef } from "react";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";
import { useRouter } from "next/navigation";

interface CourseBadgeProps {
  course: string;
}

interface StatusBadgeProps {
  status?: string;
}

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  status: string;
  batch?: { name: string };
  feePaid?: number;
  enrolledDate?: string;
}

interface BatchOption {
  _id: string;
  name: string;
  courseId?: {
    _id?: string;
    courseId?: string;
    name?: string;
  };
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
  Upload: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  AddUser: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  ),
  Edit: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Trash: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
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
  Email: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  Phone: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Batch: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  Students: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Active: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Inactive: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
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
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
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
      const timer = setTimeout(() => {
        if (overlayRef.current) {
          gsap.fromTo(
            overlayRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.3, ease: "power2.out" }
          );
        }
        if (modalRef.current) {
          gsap.fromTo(
            modalRef.current,
            { opacity: 0, scale: 0.95, y: 20 },
            { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.7)" }
          );
        }
      }, 50);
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

/* ─── Add Student Modal ──────────────────── */
const AddStudentModal = ({ 
  isOpen, 
  onClose,
  batches,
  onStudentAdded 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  batches: BatchOption[];
  onStudentAdded: () => void;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    batchId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Set default batch when batches load
  useEffect(() => {
    if (isOpen && batches.length > 0 && !formData.batchId) {
      setFormData(prev => ({ 
        ...prev, 
        batchId: batches[0]._id
      }));
    }
  }, [isOpen, batches]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        name: "",
        email: "",
        phone: "",
        batchId: batches.length > 0 ? batches[0]._id : "",
      });
      setIsSubmitting(false);
      setToast(null);
    }
  }, [isOpen, batches]);

  const getCourseCodeForBatch = (batchId: string) => {
    const batch = batches.find(b => b._id === batchId);
    if (batch?.courseId) {
      if (typeof batch.courseId === 'string') return batch.courseId;
      if (batch.courseId.courseId) return batch.courseId.courseId;
      if (batch.courseId._id) return batch.courseId._id;
    }
    return "WD001";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setToast({ message: "Please enter a valid 10-digit phone number", type: 'error' });
      return;
    }
    
    if (!formData.batchId) {
      setToast({ message: "Please select a batch", type: 'error' });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { 
        "Content-Type": "application/json" 
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const courseId = getCourseCodeForBatch(formData.batchId);

      const requestBody = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: cleanPhone,
        courseId: courseId,
        batchId: formData.batchId,
        feeAmount: 0
      };

      console.log("📤 Sending student data:", requestBody);

      const res = await fetch("/api/v1/admin/students", {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody)
      });

      const json = await res.json();
      console.log("📥 API Response:", json);
      
      if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Failed to add student");
      }

      setToast({ message: `✅ Student "${formData.name}" added successfully!`, type: 'success' });
      
      // Refresh data
      onStudentAdded();
      
      // Notify other tabs/pages
      localStorage.setItem('studentsPageRefresh', Date.now().toString());
      localStorage.setItem('dashboardRefresh', Date.now().toString());
      
      setIsSubmitting(false);
      setTimeout(() => {
        onClose();
        setFormData({ 
          name: "", 
          email: "", 
          phone: "", 
          batchId: batches.length > 0 ? batches[0]._id : "" 
        });
        setToast(null);
      }, 2000);
    } catch (error: any) {
      console.error("❌ Error adding student:", error);
      setToast({ message: error?.message || "Failed to add student", type: 'error' });
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Single Student">
      {toast && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {toast.message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            placeholder="Enter student name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Email *</label>
          <input
            type="email"
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            placeholder="student@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Phone *</label>
          <input
            type="tel"
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            placeholder="9876543210 (10 digits only)"
            value={formData.phone}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '');
              if (value.length <= 10) {
                setFormData({ ...formData, phone: value });
              }
            }}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Select Batch *</label>
          <select
            required
            disabled={isSubmitting || batches.length === 0}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            value={formData.batchId}
            onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
          >
            {batches.length === 0 ? (
              <option value="">No batches available</option>
            ) : (
              batches.map((batch) => (
                <option key={batch._id} value={batch._id}>
                  {batch.name} ({typeof batch.courseId === 'object' ? (batch.courseId?.courseId || 'No Course') : (batch.courseId || 'No Course')})
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Course ID</label>
          <input
            type="text"
            disabled
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
            value={getCourseCodeForBatch(formData.batchId)}
          />
          <p className="text-[10px] text-gray-400 mt-1">Course is automatically selected based on the batch</p>
        </div>
        <div className="bg-[#F5E6C8]/30 rounded-lg p-3 text-xs text-[#7A5C00] border border-[#B8860B]/20">
          <p>📧 Welcome email will be sent with login credentials.</p>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || batches.length === 0}
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating..." : "Create Student"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Edit Student Modal ──────────────────── */
const EditStudentModal = ({ isOpen, onClose, student, onUpdate }: {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onUpdate: (data: Partial<Student>) => void;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    course: "WD001",
    status: "active",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || "",
        email: student.email || "",
        phone: student.phone || "",
        course: student.course || "WD001",
        status: student.status || "active",
      });
    }
  }, [student]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setToast({ message: "Please enter a valid 10-digit phone number", type: 'error' });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onUpdate({
        ...formData,
        phone: cleanPhone,
      });
      setToast({ message: "Student updated successfully!", type: 'success' });
      setTimeout(() => {
        onClose();
        setToast(null);
      }, 1500);
    } catch (error: any) {
      setToast({ message: error?.message || "Failed to update student", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Student">
      {toast && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {toast.message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            placeholder="Enter student name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Email *</label>
          <input
            type="email"
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            placeholder="student@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Phone *</label>
          <input
            type="tel"
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            placeholder="9876543210 (10 digits only)"
            value={formData.phone}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '');
              if (value.length <= 10) {
                setFormData({ ...formData, phone: value });
              }
            }}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Course ID *</label>
          <select
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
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
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Updating..." : "Update Student"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Delete Confirmation Modal ───────────── */
const DeleteStudentModal = ({ isOpen, onClose, student, onConfirm }: {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onConfirm: () => void;
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Student" size="sm">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h4 className="text-lg font-bold text-gray-900 mb-2">Delete Student</h4>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete <strong className="text-gray-900">{student?.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
};

/* ─── Bulk Delete Confirmation Modal ──────── */
const BulkDeleteModal = ({ isOpen, onClose, count, onConfirm }: {
  isOpen: boolean;
  onClose: () => void;
  count: number;
  onConfirm: () => void;
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bulk Delete Students" size="sm">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h4 className="text-lg font-bold text-gray-900 mb-2">Delete Multiple Students</h4>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete <strong className="text-gray-900">{count}</strong> students? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            Delete All
          </button>
        </div>
      </div>
    </Modal>
  );
};

/* ─── View Details Modal ──────────────────── */
const ViewStudentModal = ({ isOpen, onClose, student }: { isOpen: boolean; onClose: () => void; student: Student | null }) => {
  if (!student) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Student Details" size="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F5E6C8] flex items-center justify-center text-xl sm:text-2xl font-bold text-[#7A5C00]">
            {student.name?.charAt(0)?.toUpperCase() || "?"}
          </div>
          <div>
            <h4 className="text-lg font-bold text-gray-900">{student.name}</h4>
            <StatusBadge status={student.status} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-[10px] text-gray-500">Email</div>
            <div className="font-medium text-gray-900 mt-1 flex items-center gap-1.5 text-sm">
              <Icons.Email />
              {student.email}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-[10px] text-gray-500">Phone</div>
            <div className="font-medium text-gray-900 mt-1 flex items-center gap-1.5 text-sm">
              <Icons.Phone />
              {student.phone}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-[10px] text-gray-500">Course</div>
            <div className="mt-1">
              <CourseBadge course={student.course} />
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-[10px] text-gray-500">Batch</div>
            <div className="font-medium text-gray-900 mt-1 flex items-center gap-1.5 text-sm">
              <Icons.Batch />
              {student.batch?.name || "—"}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

/* ─── Excel Upload Modal ──────────────────── */
const ExcelUploadModal = ({ isOpen, onClose, refreshData }: { isOpen: boolean; onClose: () => void; refreshData: () => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadErrors([]);
      setUploadSuccess(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setToast({ message: "Please select a file", type: 'error' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: "File size exceeds 5MB limit", type: 'error' });
      return;
    }

    setIsUploading(true);
    setUploadErrors([]);
    setUploadSuccess(false);

    const token = localStorage.getItem("token");
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/v1/admin/students/upload", {
        method: "POST",
        headers,
        body: formData
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Upload failed");
      }

      const result = json.data ?? json;

      if (result.errors && result.errors.length > 0) {
        const errorMessages = result.errors.map((err: any) => {
          if (typeof err === 'string') return err;
          return `Row ${err.row || '?'}: ${err.error || err.errors?.join(', ') || 'Invalid data'}`;
        });
        setUploadErrors(errorMessages);
        setToast({ message: `Upload completed with ${result.errors.length} error(s)`, type: 'error' });
        
        if ((result.newStudents ?? 0) > 0 || (result.existingStudents ?? 0) > 0) {
          setUploadSuccess(true);
          refreshData();
        }
      } else {
        setToast({ message: "Students uploaded successfully!", type: 'success' });
        setUploadSuccess(true);
        refreshData();
        setTimeout(() => {
          onClose();
          setFile(null);
          setUploadErrors([]);
          setUploadSuccess(false);
          setToast(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        }, 1500);
      }
    } catch (error: any) {
      console.error("Error uploading Excel:", error);
      setToast({ message: error.message || "Failed to upload student Excel", type: 'error' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Student Excel">
      {toast && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {toast.message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
            uploadSuccess ? 'border-green-400 bg-green-50' : 
            uploadErrors.length > 0 ? 'border-red-400 bg-red-50' : 
            'border-gray-300 hover:border-[#B8860B]'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          {file ? (
            <div className="space-y-2">
              <div className={uploadSuccess ? 'text-green-600' : uploadErrors.length > 0 ? 'text-red-600' : 'text-[#B8860B]'}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <p className="text-sm font-semibold text-gray-800">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-gray-400">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                </svg>
              </div>
              <p className="text-sm font-semibold text-gray-800">Click to select Excel file</p>
              <p className="text-xs text-gray-500">Supports .xlsx, .xls (Max 5MB)</p>
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-700 font-medium mb-1">📋 File Format Guidelines:</p>
          <ul className="text-[10px] text-blue-600 list-disc list-inside space-y-0.5">
            <li>Columns: <strong>name</strong>, <strong>email</strong>, <strong>phoneNumber</strong>, <strong>courseId</strong>, <strong>batch</strong></li>
            <li>Example: John Doe, john@gmail.com, 9876543210, WD001, Batch A</li>
            <li>Headers must match exactly (case sensitive)</li>
          </ul>
        </div>

        {uploadSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs text-green-700 font-medium">✅ Upload successful!</p>
          </div>
        )}

        {uploadErrors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 max-h-40 overflow-y-auto">
            <p className="text-xs text-red-700 font-medium mb-1">❌ Upload Errors:</p>
            <ul className="text-[10px] text-red-600 list-disc list-inside space-y-0.5">
              {uploadErrors.map((err, index) => (
                <li key={index}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!file || isUploading || uploadSuccess}
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? "Uploading..." : uploadSuccess ? "✓ Uploaded" : "Upload"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Badge Components ────────────────────── */
const CourseBadge: FC<CourseBadgeProps> = ({ course }) => {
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

const StatusBadge: FC<StatusBadgeProps> = ({ status }) => {
  const isActive = status?.toLowerCase() === "active";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-semibold ${
        isActive ? "bg-[#E8F5E9] text-[#2E7D32]" : "bg-[#FFEBEE] text-[#C62828]"
      }`}
    >
      <span className={`w-1 h-1 rounded-full ${isActive ? "bg-[#2E7D32]" : "bg-[#C62828]"}`} />
      {status || "Inactive"}
    </span>
  );
};

/* ─── Pagination Component ────────────────── */
const Pagination = ({ currentPage, totalPages, onPageChange }: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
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

  return (
    <div className="flex items-center gap-1 flex-wrap">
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
  );
};

/* ─── Student Card Component ───────────────── */
const StudentCard = ({ student, onEdit, onDelete, onView }: {
  student: Student;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.06)] p-3 sm:p-4 hover:shadow-[0_8px_30px_rgba(184,134,11,0.10)] transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
              <span className="text-[#B8860B] text-[10px] sm:text-sm font-bold">
                {student.name?.charAt(0)?.toUpperCase() || "?"}
              </span>
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">{student.name}</h3>
              <div className="flex flex-wrap items-center gap-1 mt-0.5">
                <CourseBadge course={student.course} />
                <StatusBadge status={student.status} />
              </div>
            </div>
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
              <button
                onClick={() => { onDelete(); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[10px] sm:text-xs text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Icons.Trash />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[7px] sm:text-[10px] text-gray-500">
            <Icons.Email />
            <span className="truncate text-[7px] sm:text-[10px]">{student.email}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[7px] sm:text-[10px] text-gray-500">
            <Icons.Phone />
            <span className="text-[9px] sm:text-xs font-medium">{student.phone}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[7px] sm:text-[10px] text-gray-500">
            <Icons.Batch />
            <span className="truncate text-[7px] sm:text-[10px]">{student.batch?.name || '—'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Dummy Data ──────────────────────────────
const DUMMY_STUDENTS: Student[] = [
  {
    _id: "s1",
    name: "Aarav Mehta",
    email: "aarav.mehta@email.com",
    phone: "9876543210",
    course: "WD001",
    status: "active",
    batch: { name: "UPSC Alpha 2024" }
  },
  {
    _id: "s2",
    name: "Priya Singh",
    email: "priya.singh@email.com",
    phone: "9876543211",
    course: "WD001",
    status: "active",
    batch: { name: "UPSC Alpha 2024" }
  },
  {
    _id: "s3",
    name: "Rohan Kumar",
    email: "rohan.kumar@email.com",
    phone: "9876543212",
    course: "MERN001",
    status: "active",
    batch: { name: "NEET Elite - B3" }
  },
  {
    _id: "s4",
    name: "Sneha Patel",
    email: "sneha.patel@email.com",
    phone: "9876543213",
    course: "WD001",
    status: "inactive",
    batch: { name: "SSC Quick Prep" }
  },
  {
    _id: "s5",
    name: "Arjun Nair",
    email: "arjun.nair@email.com",
    phone: "9876543214",
    course: "MERN001",
    status: "active",
    batch: { name: "IIT-JEE Zenith" }
  },
  {
    _id: "s6",
    name: "Kavya Reddy",
    email: "kavya.reddy@email.com",
    phone: "9876543215",
    course: "WD001",
    status: "active",
    batch: { name: "UPSC Alpha 2024" }
  },
  {
    _id: "s7",
    name: "Vikram Joshi",
    email: "vikram.joshi@email.com",
    phone: "9876543216",
    course: "MERN001",
    status: "inactive",
    batch: { name: "NEET Elite - B3" }
  },
  {
    _id: "s8",
    name: "Meena Iyer",
    email: "meena.iyer@email.com",
    phone: "9876543217",
    course: "WD001",
    status: "active",
    batch: { name: "SSC Quick Prep" }
  },
  {
    _id: "s9",
    name: "Nikhil Sharma",
    email: "nikhil.sharma@email.com",
    phone: "9876543218",
    course: "MERN001",
    status: "active",
    batch: { name: "IIT-JEE Zenith" }
  },
  {
    _id: "s10",
    name: "Ananya Gupta",
    email: "ananya.gupta@email.com",
    phone: "9876543219",
    course: "WD001",
    status: "active",
    batch: { name: "UPSC Alpha 2024" }
  },
  {
    _id: "s11",
    name: "Rahul Desai",
    email: "rahul.desai@email.com",
    phone: "9876543220",
    course: "MERN001",
    status: "active",
    batch: { name: "NEET Elite - B3" }
  },
  {
    _id: "s12",
    name: "Pooja Verma",
    email: "pooja.verma@email.com",
    phone: "9876543221",
    course: "WD001",
    status: "inactive",
    batch: { name: "SSC Quick Prep" }
  }
];

/* ─── Main Component ───────────────────────── */
export default function AdminStudents() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);
  const [stats, setStats] = useState({ totalStudents: 0, activeStudents: 0, inactiveStudents: 0 });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const PAGE_SIZE = 10;

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  
  const isInitialLoadDone = useRef(false);
  const isMounted = useRef(false);

  // Listen for refresh signal from dashboard
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'studentsPageRefresh') {
        loadData();
        localStorage.removeItem('studentsPageRefresh');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Also check for refresh flag on page focus
  useEffect(() => {
    const handleFocus = () => {
      const refreshFlag = localStorage.getItem('studentsPageRefresh');
      if (refreshFlag) {
        loadData();
        localStorage.removeItem('studentsPageRefresh');
      }
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Load real students and batches
  // Load real students and batches
const loadData = useCallback(() => {
  setLoading(true);
  
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const timestamp = Date.now();

  Promise.all([
    fetch(`/api/v1/admin/students?t=${timestamp}`, { headers, cache: "no-store" }).then(res => res.json()),
    fetch(`/api/v1/admin/batches?t=${timestamp}`, { headers, cache: "no-store" }).then(res => res.json()),
    fetch(`/api/v1/admin/stats?t=${timestamp}`, { headers, cache: "no-store" }).then(res => res.json())
  ])
    .then(([studentsJson, batchesJson, statsJson]) => {
      console.log("Students API Response:", studentsJson);
      console.log("Stats API Response:", statsJson);
      
      const studentsData = studentsJson.data ?? studentsJson;
      const batchesData = batchesJson.data ?? batchesJson;
      const statsData = statsJson.data ?? statsJson;

      if (Array.isArray(studentsData)) {
        const mappedStudents = studentsData.map((s: any) => ({
          _id: s._id,
          name: s.name,
          email: s.email,
          phone: s.phone ?? "",
          course: s.course ?? "",
          batch: s.batch ?? { name: "Unassigned" },
          feePaid: s.feePaid ?? 0,
          status: s.isActive === false ? "inactive" : "active",
          enrolledDate: s.enrolledDate ? new Date(s.enrolledDate).toLocaleDateString("en-IN") : ""
        }));
        console.log("Mapped students:", mappedStudents);
        setStudents(mappedStudents);
        setTotal(studentsData.length);
        
        // Calculate total courses
        const uniqueCourses = new Set(studentsData.map((s: any) => s.course));
        setTotalCourses(uniqueCourses.size);
      }

      if (Array.isArray(batchesData)) {
        const batchOpts = batchesData.map((b: any) => ({
          _id: b._id,
          name: b.name ?? b.batchName,
          courseId: b.courseId
        }));
        setBatches(batchOpts);
      }

      // ✅ FIXED: Use the correct stats from the API
     // In the loadData function, update the stats mapping:
setStats({
  totalStudents: statsData.totalStudents ?? 0,
  activeStudents: statsData.activeStudents ?? 0,
  inactiveStudents: statsData.inactiveStudents ?? 0
});
    })
    .catch((err) => {
      console.error("Students loading error:", err);
      setToast({ message: "Failed to load student or batch data.", type: "error" });
    })
    .finally(() => {
      setLoading(false);
      isInitialLoadDone.current = true;
    });
}, []);

  // INITIAL LOAD - runs once
  useEffect(() => {
    isMounted.current = true;
    loadData();

    return () => {
      isMounted.current = false;
    };
  }, [loadData]);

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) ||
                          student.email.toLowerCase().includes(search.toLowerCase());
    const matchesCourse = courseFilter === "All" || student.course === courseFilter;
    return matchesSearch && matchesCourse;
  });

  // Paginate
  const totalFiltered = filteredStudents.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const currentStudents = filteredStudents.slice(startIndex, endIndex);

  // Reset page when search/filter changes
  useEffect(() => {
    if (isInitialLoadDone.current) {
      setCurrentPage(1);
    }
  }, [search, courseFilter]);

  // GSAP Animations
  useEffect(() => {
    if (!isInitialLoadDone.current) return;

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
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", delay: 0.2 }
          );
        }
      }

      if (filterRef.current) {
        gsap.fromTo(
          filterRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, delay: 0.3, ease: "power2.out" }
        );
      }

      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".student-card");
        if (cards.length > 0) {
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
      }
    });

    return () => ctx.revert();
  }, []);

  // Re-animate cards when data changes
  useEffect(() => {
    if (cardsRef.current && !loading && isInitialLoadDone.current) {
      const timer = setTimeout(() => {
        const cards = cardsRef.current?.querySelectorAll(".student-card");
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
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [currentStudents, loading]);

  const from = totalFiltered > 0 ? startIndex + 1 : 0;
  const to = Math.min(endIndex, totalFiltered);

  const handleSelectAll = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedStudents(currentStudents.map(s => s._id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleEditStudent = (student: Student) => {
    setSelectedStudent(student);
    setIsEditModalOpen(true);
  };

  const handleDeleteStudent = (student: Student) => {
    setSelectedStudent(student);
    setIsDeleteModalOpen(true);
  };

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setIsViewModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedStudent) return;
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`/api/v1/admin/students/${selectedStudent._id}`, {
        method: "DELETE",
        headers
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? json.message ?? "Failed to delete student");
      }

      setStudents(prev => prev.filter(s => s._id !== selectedStudent._id));
      setTotal(prev => prev - 1);
      setStats(prev => ({
        ...prev,
        totalStudents: prev.totalStudents - 1,
        activeStudents: selectedStudent.status === "active" ? prev.activeStudents - 1 : prev.activeStudents,
        inactiveStudents: selectedStudent.status === "inactive" ? prev.inactiveStudents - 1 : prev.inactiveStudents
      }));
      setToast({ message: "Student deleted successfully!", type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch (err: any) {
      setToast({ message: err.message, type: 'error' });
    } finally {
      setSelectedStudent(null);
      setIsDeleteModalOpen(false);
    }
  };

 const handleUpdateStudent = async (updatedData: Partial<Student>) => {
  if (!selectedStudent) return;
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const apiBody: Record<string, any> = {};
    if (updatedData.name !== undefined) apiBody.name = updatedData.name;
    if (updatedData.email !== undefined) apiBody.email = updatedData.email;
    if (updatedData.phone !== undefined) apiBody.phone = updatedData.phone;
    if (updatedData.status !== undefined) {
      apiBody.isActive = updatedData.status === "active";
    }
    // ✅ Add course to the update payload
    if (updatedData.course !== undefined) {
      apiBody.course = updatedData.course;
    }

    console.log("Updating student with ID:", selectedStudent._id);
    console.log("API Body:", apiBody);

    const res = await fetch(`/api/v1/admin/students/${selectedStudent._id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(apiBody)
    });

    const json = await res.json();
    console.log("API Response:", json, "Status:", res.status);
    
    if (!res.ok) {
      throw new Error(json.error ?? json.message ?? "Failed to update student");
    }

    // Refresh all data from server
    console.log("Calling loadData to refresh UI");
    loadData();

    setToast({ message: "Student updated successfully!", type: 'success' });
    setTimeout(() => setToast(null), 3000);
  } catch (err: any) {
    console.error("Update error:", err);
    setToast({ message: err.message, type: 'error' });
    throw err;
  } finally {
    setSelectedStudent(null);
    setIsEditModalOpen(false);
  }
};

  const handleAddStudent = async (data: any) => {
    // This is now handled by the AddStudentModal component directly
    // The modal calls the API and then calls onStudentAdded
  };

  const handleConfirmBulkDelete = () => {
    const deletedCount = selectedStudents.length;
    const deletedStudents = students.filter(s => selectedStudents.includes(s._id));
    
    setStudents(prev => prev.filter(s => !selectedStudents.includes(s._id)));
    setTotal(prev => prev - deletedCount);
    
    const activeDeleted = deletedStudents.filter(s => s.status === "active").length;
    const inactiveDeleted = deletedStudents.filter(s => s.status === "inactive").length;
    
    setStats(prev => ({
      ...prev,
      totalStudents: prev.totalStudents - deletedCount,
      activeStudents: prev.activeStudents - activeDeleted,
      inactiveStudents: prev.inactiveStudents - inactiveDeleted
    }));
    
    setSelectedStudents([]);
    setIsBulkDeleteModalOpen(false);
    setToast({ message: `${deletedCount} students deleted successfully!`, type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setSelectedStudents([]);
    }
  };

  return (
    <AdminShell>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div ref={containerRef} className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header */}
        <div ref={headerRef} className="mb-4 sm:mb-6">
          <div className="flex items-center gap-2 text-[#B8860B] mb-1">
            <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
            <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">Student Directory</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Students</h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">Manage enrollments, track student progress, and batch assignments.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Icons.AddUser />
                <span className="hidden xs:inline">Add Student</span>
                <span className="xs:hidden">Add</span>
              </button>
              <button
                onClick={() => setIsExcelModalOpen(true)}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200 cursor-pointer"
              >
                <Icons.Upload />
                <span className="hidden xs:inline">Upload Excel</span>
                <span className="xs:hidden">Upload</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div ref={statsRef} className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Students</span>
                  <span className="md:hidden">Total</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{stats.totalStudents}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Students />
              </div>
            </div>
          </div>

          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Active Students</span>
                  <span className="md:hidden">Active</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#2E7D32] mt-0.5 sm:mt-1">
                  {stats.activeStudents}
                </div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Active />
              </div>
            </div>
          </div>

          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Inactive Students</span>
                  <span className="md:hidden">Inactive</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#C62828] mt-0.5 sm:mt-1">
                  {stats.inactiveStudents}
                </div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Inactive />
              </div>
            </div>
          </div>

          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Courses</span>
                  <span className="md:hidden">Courses</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{totalCourses}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div ref={filterRef} className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
          <div className="flex-1 min-w-[100px] sm:min-w-[180px] relative">
            <span className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Icons.Search />
            </span>
            <input
              value={search}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                setSearch(e.target.value);
              }}
              placeholder="Search by name or email..."
              className="w-full h-8 sm:h-10 pl-7 sm:pl-9 pr-2 sm:pr-3 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
            />
          </div>

          <div className="flex items-center gap-1 bg-gray-50 p-0.5 sm:p-1 rounded-xl overflow-x-auto scrollbar-hide">
            {["All", "WD001", "MERN001"].map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCourseFilter(c);
                }}
                className={`px-2 sm:px-3 py-0.5 sm:py-1.5 text-[9px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  courseFilter === c
                    ? "bg-[#B8860B] text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {selectedStudents.length > 0 && (
            <div className="flex items-center gap-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-[#F5E6C8]/30 rounded-lg border border-[#B8860B]/20">
              <span className="text-[9px] sm:text-xs font-medium text-[#7A5C00]">{selectedStudents.length} selected</span>
              <button
                onClick={() => setIsBulkDeleteModalOpen(true)}
                className="text-[9px] sm:text-xs text-red-600 hover:text-red-700 font-medium transition-colors cursor-pointer"
              >
                Bulk Remove
              </button>
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div ref={tableRef} className="hidden lg:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto scrollbar-hide">
            <div className="min-w-[800px]">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-4 py-3 w-8">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 cursor-pointer"
                        checked={selectedStudents.length === currentStudents.length && currentStudents.length > 0}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Student</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Email</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Phone</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Course</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Batch</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 8 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 w-20 animate-pulse bg-[rgba(0,0,0,0.06)] rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : currentStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-4xl">👨‍🎓</div>
                          <p className="text-sm font-medium text-gray-600">No students found</p>
                          <p className="text-xs text-gray-400">Try adjusting your search or filters</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentStudents.map((s) => (
                      <tr
                        key={s._id}
                        className="student-row hover:bg-gray-50 transition-colors group"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 cursor-pointer"
                            checked={selectedStudents.includes(s._id)}
                            onChange={() => handleSelectStudent(s._id)}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 min-w-[130px]">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white bg-[#B8860B] flex-shrink-0">
                              {s.name?.charAt(0)?.toUpperCase() || "?"}
                            </div>
                            <span className="text-sm font-semibold text-gray-900 truncate">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 truncate max-w-[150px]">{s.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{s.phone}</td>
                        <td className="px-4 py-3">
                          <CourseBadge course={s.course} />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{s.batch?.name || "—"}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={s.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => handleEditStudent(s)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] transition-all cursor-pointer"
                              title="Edit Student"
                            >
                              <Icons.Edit />
                            </button>
                            <button
                              onClick={() => handleViewStudent(s)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] transition-all cursor-pointer"
                              title="View Details"
                            >
                              <Icons.Eye />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(s)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-all cursor-pointer"
                              title="Delete Student"
                            >
                              <Icons.Trash />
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

          {totalFiltered > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-gray-100 gap-3">
              <span className="text-sm text-gray-500">
                Showing <strong className="text-gray-700">{from}</strong> – <strong className="text-gray-700">{to}</strong> of <strong className="text-gray-700">{totalFiltered}</strong> students
              </span>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>

        {/* Card View - Mobile & Tablet */}
        <div ref={cardsRef} className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100/80 p-3 sm:p-4 animate-pulse">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full" />
                  <div className="flex-1">
                    <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-2 sm:h-3 bg-gray-200 rounded w-1/2 mt-1" />
                  </div>
                </div>
                <div className="mt-2 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="bg-gray-200 rounded-lg h-6 sm:h-8" />
                  ))}
                </div>
              </div>
            ))
          ) : currentStudents.length === 0 ? (
            <div className="col-span-1 sm:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-8 sm:p-12 text-center">
              <div className="text-4xl mb-4">👨‍🎓</div>
              <p className="text-sm font-medium text-gray-600">No students found</p>
              <p className="text-xs text-gray-400 mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            currentStudents.map((s) => (
              <StudentCard
                key={s._id}
                student={s}
                onEdit={() => handleEditStudent(s)}
                onDelete={() => handleDeleteStudent(s)}
                onView={() => handleViewStudent(s)}
              />
            ))
          )}

          {totalFiltered > 0 && (
            <div className="col-span-1 sm:col-span-2">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>

        {/* Modals */}
        <AddStudentModal
          isOpen={isAddModalOpen}
          onClose={() => {
            setIsAddModalOpen(false);
          }}
          batches={batches}
          onStudentAdded={loadData}
        />

        <ExcelUploadModal
          isOpen={isExcelModalOpen}
          onClose={() => setIsExcelModalOpen(false)}
          refreshData={loadData}
        />

        <EditStudentModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedStudent(null);
          }}
          student={selectedStudent}
          onUpdate={handleUpdateStudent}
        />

        <DeleteStudentModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedStudent(null);
          }}
          student={selectedStudent}
          onConfirm={handleConfirmDelete}
        />

        <BulkDeleteModal
          isOpen={isBulkDeleteModalOpen}
          onClose={() => setIsBulkDeleteModalOpen(false)}
          count={selectedStudents.length}
          onConfirm={handleConfirmBulkDelete}
        />

        <ViewStudentModal
          isOpen={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setSelectedStudent(null);
          }}
          student={selectedStudent}
        />

        <style jsx>{`
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          @keyframes slideIn {
            from { opacity: 0; transform: translateX(20px); }
            to { opacity: 1; transform: translateX(0); }
          }
          .animate-slideIn {
            animation: slideIn 0.3s ease forwards;
          }
        `}</style>
      </div>
    </AdminShell>
  );
}