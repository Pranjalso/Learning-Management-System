"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";
import useAuthStore from "@/stores/authStore";

/* ─── Types ─────────────────────────────────── */
interface StatsData {
  totalStudents: number;
  activeBatches: number;
  teachers: number;
  courses: number;
  totalRevenue?: number;
}

interface Batch {
  _id: string;
  name: string;
  course: string;
  teacher?: { name: string };
  studentCount?: number;
  status: string;
  progress: number;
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
  Students: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Batches: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  Teachers: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Courses: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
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
  AddTeacher: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      <path d="M9 12v6" />
      <path d="M6 15h6" />
    </svg>
  ),
  Sparkle: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 2L13.5 10.5L22 12L13.5 13.5L12 22L10.5 13.5L2 12L10.5 10.5Z" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  User: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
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
  Download: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  ToastSuccess: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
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
        {typeof message === 'string' ? message : 'An error occurred'}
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
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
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
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
      };
    }
    return () => {
      document.body.style.overflow = "unset";
    };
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
          ref={modalRef}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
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
    return "N/A";
  };

  const getCourseNameForBatch = (batchId: string) => {
    const batch = batches.find(b => b._id === batchId);
    if (batch?.courseId && typeof batch.courseId === 'object' && batch.courseId.name) {
      return batch.courseId.name;
    }
    return "";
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
                  {batch.name} {getCourseCodeForBatch(batch._id) !== "N/A" ? `(${getCourseCodeForBatch(batch._id)})` : ''}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Course</label>
          <div className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700">
            {getCourseNameForBatch(formData.batchId) || getCourseCodeForBatch(formData.batchId) || "Select a batch to see course"}
          </div>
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

/* ─── Excel Upload Modal ──────────────────── */
const ExcelUploadModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    created?: number;
    existing?: number;
    skipped?: number;
    totalRows?: number;
    errors?: Array<{ row: number; email: string; errors: string[] }>;
    message?: string;
  } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadResult(null);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = 'name,email,phoneNumber,courseId,batch\n';
    const example = 'John Doe,john@example.com,9876543210,WD001,Batch A\n';
    const blob = new Blob([headers + example], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'student_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setToast({ message: "Please select a file", type: 'error' });
      return;
    }

    setIsUploading(true);
    setUploadResult(null);

    setTimeout(() => {
      const result = {
        created: 5,
        existing: 2,
        skipped: 1,
        totalRows: 8,
        errors: [
          { row: 3, email: 'invalid@email', errors: ['Invalid email format'] }
        ],
        message: 'Upload processed successfully'
      };
      
      setUploadResult(result);
      setToast({ message: `Created ${result.created} students successfully!`, type: 'success' });
      setIsUploading(false);
      
      setTimeout(() => {
        onClose();
        setFile(null);
        setUploadResult(null);
        setToast(null);
      }, 1500);
    }, 1000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Student Excel">
      {toast && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {toast.message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#B8860B] transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          {file ? (
            <div className="space-y-2">
              <div className="text-[#B8860B]">
                <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <p className="text-sm font-semibold text-gray-800">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setFile(null); setUploadResult(null); }}
                className="text-xs text-red-500 hover:text-red-700 font-medium"
              >
                Remove file
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-gray-400">
                <svg className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                </svg>
              </div>
              <p className="text-sm font-semibold text-gray-800">Click to select Excel file</p>
              <p className="text-xs text-gray-500">Supports .xlsx, .xls, .csv (Max 5MB)</p>
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-700 font-medium mb-1">📋 File Format Guidelines:</p>
          <ul className="text-[10px] text-blue-600 list-disc list-inside space-y-0.5">
            <li>Required columns: <strong>name</strong>, <strong>email</strong>, <strong>courseId</strong>, <strong>batch</strong></li>
            <li>Optional columns: <strong>phoneNumber</strong></li>
            <li>Example: John Doe, john@gmail.com, 9876543210, WD001, Batch A</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#B8860B] border border-[#B8860B] rounded-lg hover:bg-[#F5E6C8]/30 transition-colors cursor-pointer"
        >
          <Icons.Download />
          Download Template (CSV)
        </button>

        {uploadResult && (
          <div className="border rounded-lg overflow-hidden">
            <div className={`px-4 py-2 text-xs font-semibold ${
              uploadResult.created && uploadResult.created > 0 ? 'bg-green-50 text-green-700' : 
              uploadResult.errors && uploadResult.errors.length > 0 ? 'bg-yellow-50 text-yellow-700' : 
              'bg-gray-50 text-gray-700'
            }`}>
              <div className="flex items-center justify-between">
                <span>{uploadResult.message || 'Upload complete'}</span>
                {uploadResult.totalRows && (
                  <span>Total rows: {uploadResult.totalRows}</span>
                )}
              </div>
            </div>
            <div className="px-4 py-2 text-xs text-gray-600 grid grid-cols-3 gap-2">
              <div className="text-green-600">✅ Created: {uploadResult.created || 0}</div>
              <div className="text-yellow-600">⚠️ Existing: {uploadResult.existing || 0}</div>
              <div className="text-red-600">❌ Skipped: {uploadResult.skipped || 0}</div>
            </div>
            {uploadResult.errors && uploadResult.errors.length > 0 && (
              <div className="px-4 py-2 border-t border-gray-100 max-h-32 overflow-y-auto">
                <p className="text-xs font-semibold text-red-600 mb-1">Errors:</p>
                {uploadResult.errors.map((err, idx) => (
                  <div key={idx} className="text-[10px] text-red-500">
                    Row {err.row} ({err.email}): {err.errors.join(', ')}
                  </div>
                ))}
              </div>
            )}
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
            disabled={!file || isUploading}
            className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Add Teacher Modal ──────────────────── */
const AddTeacherModal = ({ isOpen, onClose, onAdd }: { 
  isOpen: boolean; 
  onClose: () => void; 
  onAdd: (data: any) => Promise<void>;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setFormData({ name: "", email: "", phone: "" });
      setToast(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onAdd(formData);
      setToast({ message: `✅ Teacher "${formData.name}" added successfully!`, type: 'success' });
      setTimeout(() => {
        onClose();
        setFormData({ name: "", email: "", phone: "" });
        setToast(null);
        setIsSubmitting(false);
      }, 1500);
    } catch (error: any) {
      setToast({ message: error?.message || "Failed to add teacher", type: 'error' });
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Teacher">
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
            placeholder="Enter teacher name"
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
            placeholder="teacher@example.com"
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
        <div className="bg-[#F5E6C8]/30 rounded-lg p-3 text-xs text-[#7A5C00] border border-[#B8860B]/20">
          <p>🔑 Password will be auto-generated and emailed to the teacher.</p>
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
            {isSubmitting ? "Creating..." : "Create Teacher"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Stat Card Component ──────────────────── */
const StatCard = ({
  label,
  labelShort,
  value,
  icon: Icon,
  trend,
  delay = 0,
}: {
  label: string;
  labelShort: string;
  value: string | number;
  icon: React.ElementType;
  trend?: { value: string; positive: boolean; subtitle?: string };
  delay?: number;
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, y: 30, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            delay: 0.1 + delay,
            ease: "back.out(1.7)",
          }
        );
      }

      if (iconRef.current) {
        gsap.to(iconRef.current, {
          y: -4,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "power1.inOut",
          delay: delay * 0.5,
        });
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      ref={cardRef}
      className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden cursor-pointer"
    >
      <div className="h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017]" />
      <div className="p-3 sm:p-4">
        <div className="flex items-start justify-between mb-2 sm:mb-3">
          <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-gray-500">
            <span className="hidden md:inline">{label}</span>
            <span className="md:hidden">{labelShort}</span>
          </span>
          <div
            ref={iconRef}
            className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-[#B8860B] to-[#D4A017] text-white shadow-lg"
          >
            <Icon />
          </div>
        </div>
        <div className="text-xl sm:text-3xl font-bold text-gray-900 mb-0.5 sm:mb-1">{value}</div>
        {trend && (
          <div className="flex flex-col">
            <div className={`text-[10px] sm:text-xs font-medium flex items-center gap-1 ${trend.positive ? "text-green-600" : "text-gray-500"}`}>
              {trend.positive ? (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
                </svg>
              )}
              {trend.value}
              {trend.subtitle && (
                <span className="text-gray-400 font-normal ml-1">{trend.subtitle}</span>
              )}
            </div>
          </div>
        )}
        {!trend && <div className="h-4 sm:h-5" />}
      </div>
    </div>
  );
};

/* ─── Progress Bar ─────────────────────────── */
const ProgressBar = ({ value }: { value: number }) => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (barRef.current) {
        gsap.fromTo(
          barRef.current,
          { width: "0%" },
          {
            width: `${value}%`,
            duration: 1.2,
            ease: "power2.out",
            delay: 0.3,
          }
        );
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="h-1.5 sm:h-2 bg-gray-100 rounded-full overflow-hidden flex-1">
      <div
        ref={barRef}
        className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full transition-all duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
  );
};

/* ─── Status Badge ─────────────────────────── */
const StatusBadge = ({ status }: { status: string }) => {
  const isActive = status.toLowerCase() === "active";
  const isFinalizing = status.toLowerCase() === "finalizing";
  
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 rounded-full text-[8px] sm:text-xs font-bold ${
      isActive 
        ? "bg-green-50 text-green-700" 
        : isFinalizing 
          ? "bg-orange-50 text-orange-700"
          : "bg-gray-50 text-gray-700"
    }`}>
      <span className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${
        isActive ? "bg-green-500" : isFinalizing ? "bg-orange-500" : "bg-gray-500"
      }`} />
      {status}
    </span>
  );
};

/* ─── Batch Card Component (Mobile) ───────── */
const BatchCard = ({ batch, onClick }: { batch: Batch; onClick: () => void }) => {
  return (
    <div 
      className="bg-white rounded-xl border border-gray-100/80 shadow-[0_2px_8px_rgba(184,134,11,0.06)] p-3 hover:shadow-[0_4px_16px_rgba(184,134,11,0.10)] transition-all duration-300 cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
            <span className="text-[#B8860B] text-[10px] font-bold">
              {batch.name.split(" ")[0].charAt(0)}
            </span>
          </div>
          <h4 className="text-xs font-semibold text-gray-900 truncate">{batch.name}</h4>
        </div>
        <StatusBadge status={batch.status} />
      </div>
      <div className="text-[10px] text-gray-500 mb-2">{batch.course}</div>
      <div className="flex items-center gap-2">
        <ProgressBar value={batch.progress} />
        <span className="text-[10px] font-semibold text-gray-600 min-w-[32px]">{batch.progress}%</span>
      </div>
    </div>
  );
};

// ─── Dummy Data ──────────────────────────────
const DUMMY_STATS: StatsData = {
  totalStudents: 1284,
  activeBatches: 42,
  teachers: 56,
  courses: 8,
  totalRevenue: 845200,
};

/* ─── Main Dashboard Component ─────────────── */
export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchOptions, setBatchOptions] = useState<BatchOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [today, setToday] = useState('');
  const { user } = useAuthStore();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);

  // Load real stats and batches
  const loadData = () => {
    setLoading(true);
    
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    Promise.all([
      fetch("/api/v1/admin/stats", { headers }).then(res => res.json()),
      fetch("/api/v1/admin/batches", { headers }).then(res => res.json()),
      fetch("/api/v1/admin/batches/recent", { headers }).then(res => res.json()).catch(() => ({ data: [] }))
    ])
      .then(([statsJson, allBatchesJson, recentBatchesJson]) => {
        const statsData = statsJson.data ?? statsJson;
        const allBatchesData = allBatchesJson.data ?? allBatchesJson;
        const recentBatchesData = recentBatchesJson.data ?? recentBatchesJson;
        
        console.log("📊 Stats data:", statsData);
        console.log("📊 All batches data:", allBatchesData);
        console.log("📊 Recent batches data:", recentBatchesData);
        
        setStats({
          totalStudents: statsData.totalStudents ?? 0,
          activeBatches: statsData.activeBatches ?? 0,
          teachers: statsData.teachers ?? statsData.totalTeachers ?? 0,
          courses: statsData.courses ?? 0,
          totalRevenue: statsData.totalRevenue ?? 0,
        });

        // Use recent batches if available, otherwise use all batches (limited to 5)
        let batchesData = recentBatchesData;
        if (!batchesData || !Array.isArray(batchesData) || batchesData.length === 0) {
          batchesData = Array.isArray(allBatchesData) ? allBatchesData.slice(0, 5) : [];
        }

        if (Array.isArray(batchesData) && batchesData.length > 0) {
          setBatches(batchesData.map((b: any) => ({
            _id: b._id,
            name: b.name ?? b.batchName ?? "Unnamed Batch",
            course: typeof b.courseId === "object" 
              ? (b.courseId?.name ?? b.courseId?.courseId ?? "N/A") 
              : (b.course ?? b.courseId ?? "N/A"),
            teacher: b.teacherId ? { name: b.teacherId.name ?? b.teacherId.email ?? "Unassigned" } : { name: "Unassigned" },
            studentCount: b.studentCount ?? 0,
            status: b.status ?? "Active",
            progress: b.progress ?? b.progressPercent ?? b.daysMarked ?? 0,
          })));
        } else {
          setBatches([]);
        }

        // Load batch options for the Add Student modal
        if (Array.isArray(allBatchesData) && allBatchesData.length > 0) {
          const batchOpts = allBatchesData.map((b: any) => ({
            _id: b._id,
            name: b.name ?? b.batchName ?? "Unnamed Batch",
            courseId: b.courseId
          }));
          setBatchOptions(batchOpts);
        } else {
          setBatchOptions([]);
        }
      })
      .catch(err => {
        console.error("❌ Dashboard loading error:", err);
        setBatchOptions([]);
        setBatches([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Handle Add Teacher - Real API call
  const handleAddTeacher = async (data: { name: string; email: string; phone: string }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/v1/admin/teachers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      
      if (!res.ok) {
        let errorMessage = "Failed to add teacher";
        if (result.error) {
          if (typeof result.error === 'string') {
            errorMessage = result.error;
          } else if (typeof result.error === 'object') {
            errorMessage = result.error.message || JSON.stringify(result.error);
          }
        } else if (result.message) {
          if (typeof result.message === 'string') {
            errorMessage = result.message;
          } else if (typeof result.message === 'object') {
            errorMessage = result.message.message || JSON.stringify(result.message);
          }
        }
        throw new Error(errorMessage);
      }
      
      // Show success toast
      setToast({ message: `✅ Teacher "${data.name}" added successfully!`, type: 'success' });
      setTimeout(() => setToast(null), 3000);
      
      // Refresh dashboard stats to update teacher count
      loadData();
      
      // Notify teachers page to refresh
      localStorage.setItem('teachersPageRefresh', Date.now().toString());
    } catch (error: any) {
      setToast({ message: error.message || "An error occurred while adding teacher", type: 'error' });
      setTimeout(() => setToast(null), 3000);
      throw error;
    }
  };

  // Listen for refresh flag from students page
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dashboardRefresh') {
        loadData();
        localStorage.removeItem('dashboardRefresh');
      }
      if (e.key === 'teachersPageRefresh') {
        loadData();
        localStorage.removeItem('teachersPageRefresh');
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
      const refreshFlag = localStorage.getItem('dashboardRefresh');
      if (refreshFlag) {
        loadData();
        localStorage.removeItem('dashboardRefresh');
      }
      const teachersRefreshFlag = localStorage.getItem('teachersPageRefresh');
      if (teachersRefreshFlag) {
        loadData();
        localStorage.removeItem('teachersPageRefresh');
      }
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }));

    loadData();
  }, []);

  // Initial animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current,
          { opacity: 0, y: -30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
        );
      }

      if (statsRef.current) {
        const cards = statsRef.current.querySelectorAll(".stat-card");
        if (cards.length > 0) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 40, scale: 0.9 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: "back.out(1.7)",
              delay: 0.2,
            }
          );
        }
      }

      if (tableRef.current) {
        const rows = tableRef.current.querySelectorAll(".batch-row");
        if (rows.length > 0) {
          gsap.fromTo(
            rows,
            { opacity: 0, x: -20 },
            {
              opacity: 1,
              x: 0,
              duration: 0.4,
              stagger: 0.08,
              ease: "power2.out",
              delay: 0.1,
            }
          );
        } else {
          gsap.fromTo(
            tableRef.current,
            { opacity: 0, x: -20 },
            { opacity: 1, x: 0, duration: 0.6, delay: 0.4, ease: "power2.out" }
          );
        }
      }

      if (asideRef.current) {
        gsap.fromTo(
          asideRef.current,
          { opacity: 0, x: 20 },
          { opacity: 1, x: 0, duration: 0.6, delay: 0.5, ease: "power2.out" }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Re-animate cards when data changes (after loading)
  useEffect(() => {
    if (tableRef.current && !loading) {
      const timer = setTimeout(() => {
        const cards = tableRef.current?.querySelectorAll(".batch-row");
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
  }, [batches, loading]);

  const displayStats = stats || DUMMY_STATS;

  return (
    <AdminShell>
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div ref={heroRef} className="mb-4 sm:mb-6">
        <div className="flex items-center gap-1.5 sm:gap-2 text-[#B8860B] mb-0.5 sm:mb-1">
          <Icons.Sparkle />
          <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">Dashboard Overview</span>
        </div>
        <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-0.5 sm:mb-1">Welcome back, {user?.name || "Admin"}</h1>
        <p className="text-xs sm:text-sm text-gray-500">{today} · Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div ref={statsRef} className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="stat-card">
          <StatCard
            label="Total Students"
            labelShort="Students"
            value={displayStats.totalStudents.toLocaleString()}
            icon={Icons.Students}
            trend={{ value: "12%", positive: true, subtitle: "vs last month" }}
            delay={0}
          />
        </div>
        <div className="stat-card">
          <StatCard
            label="Active Batches"
            labelShort="Batches"
            value={displayStats.activeBatches}
            icon={Icons.Batches}
            trend={{ value: "3 new", positive: true, subtitle: "this week" }}
            delay={0.08}
          />
        </div>
        <div className="stat-card">
          <StatCard
            label="Total Teachers"
            labelShort="Teachers"
            value={displayStats.teachers}
            icon={Icons.Teachers}
            trend={{ value: "Stable", positive: true, subtitle: "growth rate" }}
            delay={0.16}
          />
        </div>
        <div className="stat-card">
          <StatCard
            label="Total Courses"
            labelShort="Courses"
            value={displayStats.courses}
            icon={Icons.Courses}
            trend={{ value: "Premium", positive: true, subtitle: "catalog" }}
            delay={0.24}
          />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column - Recent Batches */}
        <div className="lg:col-span-2">
          <div ref={tableRef} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-3 sm:px-5 py-2.5 sm:py-4 border-b border-gray-100">
              <h3 className="text-xs sm:text-sm font-bold text-gray-800">Recent Batches</h3>
              <button
                onClick={() => router.push("/admin/batches")}
                className="text-[10px] sm:text-xs font-semibold text-[#B8860B] hover:text-[#D4A017] transition-colors flex items-center gap-1 cursor-pointer"
              >
                View All
                <Icons.ArrowRight />
              </button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-x-auto scrollbar-hide">
              <div className="min-w-[700px]">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">
                        Batch Name
                      </th>
                      <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">
                        Course
                      </th>
                      <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">
                        Progress
                      </th>
                      <th className="px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <tr key={i} className="batch-row">
                          {Array.from({ length: 4 }).map((_, j) => (
                            <td key={j} className="px-4 py-3">
                              <div className="h-3 w-24 sm:h-4 sm:w-32 animate-pulse bg-gray-200 rounded" />
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : batches.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                          No batches found
                        </td>
                      </tr>
                    ) : (
                      batches.map((batch) => (
                        <tr
                          key={batch._id}
                          className="batch-row hover:bg-gray-50 transition-colors group cursor-pointer"
                          onClick={() => router.push(`/admin/batches/${batch._id}`)}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 min-w-[130px]">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
                                <span className="text-[#B8860B] text-[9px] sm:text-xs font-bold">
                                  {batch.name.split(" ")[0]?.charAt(0) || "B"}
                                </span>
                              </div>
                              <span className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                                {batch.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">{batch.course}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 sm:gap-3 min-w-[120px] sm:min-w-[140px]">
                              <ProgressBar value={batch.progress} />
                              <span className="text-[10px] sm:text-xs font-semibold text-gray-600 min-w-[30px] sm:min-w-[36px]">{batch.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={batch.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="sm:hidden p-3 space-y-2">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-3 animate-pulse">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-gray-200 rounded-lg" />
                      <div className="flex-1 h-3 bg-gray-200 rounded w-3/4" />
                    </div>
                    <div className="h-2 bg-gray-200 rounded w-1/2 mt-2" />
                    <div className="h-1.5 bg-gray-200 rounded w-full mt-2" />
                  </div>
                ))
              ) : batches.length === 0 ? (
                <div className="text-center py-6 text-gray-500 text-sm">
                  No batches found
                </div>
              ) : (
                batches.map((batch) => (
                  <BatchCard 
                    key={batch._id} 
                    batch={batch} 
                    onClick={() => router.push(`/admin/batches/${batch._id}`)}
                  />
                ))
              )}
            </div>

            {!loading && batches.length > 0 && (
              <div className="px-3 sm:px-5 py-2 sm:py-3 border-t border-gray-100">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-[9px] sm:text-[10px] font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 sm:gap-2">
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-green-500 animate-pulse" />
                    System Status: Synchronized
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-500">Showing {batches.length} batches</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Quick Actions & Banner */}
        <div ref={asideRef} className="space-y-4 sm:space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-3 sm:px-5 py-2.5 sm:py-4 border-b border-gray-100">
              <h3 className="text-xs sm:text-sm font-bold text-gray-800">Quick Actions</h3>
              <p className="text-[10px] sm:text-xs text-gray-500">Manage your institutional data</p>
            </div>
            <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
              <button
                className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-gradient-to-r from-[#B8860B] to-[#D4A017] text-white shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 group cursor-pointer"
                onClick={() => setIsExcelModalOpen(true)}
              >
                <Icons.Upload />
                <div className="flex-1 text-left">
                  <span className="text-[11px] sm:text-sm font-semibold">Upload Student Excel</span>
                </div>
                <Icons.ArrowRight />
              </button>

              <button
                onClick={() => setIsStudentModalOpen(true)}
                className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg border-2 border-dashed border-gray-200 hover:border-[#B8860B] hover:bg-[#F5E6C8]/20 transition-all duration-200 group cursor-pointer"
              >
                <span className="text-gray-500 group-hover:text-[#B8860B] transition-colors">
                  <Icons.AddUser />
                </span>
                <div className="flex-1 text-left">
                  <span className="text-[11px] sm:text-sm font-semibold text-gray-800 group-hover:text-[#B8860B] transition-colors">
                    Add Single Student
                  </span>
                </div>
                <span className="text-gray-400 group-hover:text-[#B8860B] transition-colors">
                  <Icons.ArrowRight />
                </span>
              </button>

              <button
                onClick={() => setIsTeacherModalOpen(true)}
                className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg border-2 border-dashed border-gray-200 hover:border-[#B8860B] hover:bg-[#F5E6C8]/20 transition-all duration-200 group cursor-pointer"
              >
                <span className="text-gray-500 group-hover:text-[#B8860B] transition-colors">
                  <Icons.AddTeacher />
                </span>
                <div className="flex-1 text-left">
                  <span className="text-[11px] sm:text-sm font-semibold text-gray-800 group-hover:text-[#B8860B] transition-colors">
                    Add Teacher
                  </span>
                </div>
                <span className="text-gray-400 group-hover:text-[#B8860B] transition-colors">
                  <Icons.ArrowRight />
                </span>
              </button>
            </div>
          </div>

          {/* Campus Banner */}
          <div className="relative overflow-hidden rounded-xl border border-gray-100 group cursor-pointer">
            <img
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&q=80"
              alt="Campus"
              className="w-full h-28 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-[#1A1A1A]/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
              <div className="flex items-center gap-1.5 sm:gap-2 text-[#B8860B] mb-0.5 sm:mb-1">
                <span className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full bg-[#B8860B]" />
                <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">Campus Highlights</span>
              </div>
              <h3 className="text-white font-bold text-sm sm:text-base mb-0.5 sm:mb-1">Excellence in Digital Learning</h3>
              <p className="text-white/70 text-[10px] sm:text-xs">
                Empowering 500+ teachers with advanced administrative tools.
              </p>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] sm:text-xs font-semibold text-gray-800">System Status</span>
              </div>
              <span className="text-[10px] sm:text-xs text-gray-500">All systems operational</span>
            </div>
            <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] text-gray-500">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>Last updated: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 sm:mt-8 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] sm:text-xs text-gray-500">
        <span className="font-semibold">© 2024 EDUADMIN SOLUTIONS</span>
        <div className="flex items-center gap-4 sm:gap-6">
          <a href="#" className="hover:text-gray-700 transition-colors font-semibold cursor-pointer">Privacy Policy</a>
          <a href="#" className="hover:text-gray-700 transition-colors font-semibold cursor-pointer">Terms of Service</a>
        </div>
      </div>

      {/* Modals */}
      <AddStudentModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        batches={batchOptions}
        onStudentAdded={loadData}
      />
      <AddTeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        onAdd={handleAddTeacher}
      />
      <ExcelUploadModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
      />

      {/* Hide scrollbar styles */}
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
    </AdminShell>
  );
}