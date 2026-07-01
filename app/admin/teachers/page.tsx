"use client";

import { useEffect, useState, FC, useRef } from "react";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";

interface Batch {
  _id: string;
  name: string;
  course?: string;
}

interface Teacher {
  _id: string;
  name: string;
  email: string;
  phone: string;
  batches?: Batch[];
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
  Teachers: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Batches: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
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
  ArrowRight: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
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
  User: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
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

/* ─── Add Teacher Modal ──────────────────── */
const AddTeacherModal = ({ isOpen, onClose, onAdd }: { 
  isOpen: boolean; 
  onClose: () => void; 
  onAdd: (data: any) => void;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    onAdd(formData);
    setIsSubmitting(false);
    onClose();
    setFormData({ name: "", email: "", phone: "" });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Teacher">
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
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
            {isSubmitting ? "Adding..." : "Add Teacher"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Assign Batch Modal ──────────────────── */
const AssignBatchModal = ({ 
  isOpen, 
  onClose, 
  teacher, 
  availableBatches,
  assignedBatchIds,
  onAssign
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  teacher: Teacher | null;
  availableBatches: Batch[];
  assignedBatchIds: string[];
  onAssign: (teacherId: string, batchId: string) => void;
}) => {
  const [selectedBatch, setSelectedBatch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedBatch("");
    }
  }, [isOpen]);

  const unassignedBatches = availableBatches.filter(
    batch => !assignedBatchIds.includes(batch._id)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (teacher && selectedBatch) {
      setIsSubmitting(true);
      onAssign(teacher._id, selectedBatch);
      setIsSubmitting(false);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Batch to Teacher" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Teacher</label>
          <p className="text-sm font-medium text-gray-900">{teacher?.name}</p>
          <p className="text-xs text-gray-500">{teacher?.email}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Select Batch *</label>
          <select
            required
            disabled={isSubmitting}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition disabled:opacity-50"
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value)}
          >
            <option value="">Choose a batch...</option>
            {unassignedBatches.map((batch) => (
              <option key={batch._id} value={batch._id}>
                {batch.name} {batch.course ? `(${batch.course})` : ''}
              </option>
            ))}
          </select>
          {unassignedBatches.length === 0 && (
            <p className="text-xs text-red-500 mt-1">No available batches to assign</p>
          )}
          {teacher && (teacher.batches || []).length > 0 && (
            <p className="text-xs text-gray-400 mt-1">
              Currently assigned: {(teacher.batches || []).map(b => b.name).join(', ')}
            </p>
          )}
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
            disabled={!selectedBatch || unassignedBatches.length === 0 || isSubmitting}
            className={`flex-1 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all duration-200 ${
              selectedBatch && unassignedBatches.length > 0 && !isSubmitting
                ? 'bg-gradient-to-r from-[#B8860B] to-[#D4A017] hover:shadow-lg hover:-translate-y-0.5 cursor-pointer'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? "Assigning..." : "Assign Batch"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── View Progress Modal ────────────────── */
const ViewProgressModal = ({ isOpen, onClose, teacher }: { 
  isOpen: boolean; 
  onClose: () => void; 
  teacher: Teacher | null;
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Teacher Progress" size="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-[#F5E6C8]/20 rounded-lg border border-[#B8860B]/10">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#B8860B] flex items-center justify-center">
            <span className="text-white text-sm sm:text-lg font-bold">
              {teacher?.name?.charAt(0)?.toUpperCase() || "T"}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{teacher?.name}</p>
            <p className="text-xs text-gray-500">{teacher?.email}</p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Assigned Batches</h4>
          {(teacher?.batches || []).length === 0 ? (
            <p className="text-sm text-gray-500">No batches assigned yet</p>
          ) : (
            <div className="space-y-2">
              {(teacher?.batches || []).map((batch) => (
                <div key={batch._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-2">
                    <Icons.Batches />
                    <span className="text-sm font-medium text-gray-900">{batch.name}</span>
                    {batch.course && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-[#E3F2FD] text-[#1565C0]">
                        {batch.course}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full" style={{ width: '65%' }} />
                    </div>
                    <span className="text-xs font-semibold text-[#B8860B]">65%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-lg p-3">
          <div>
            <div className="text-xs text-gray-500">Total Batches</div>
            <div className="text-sm font-semibold text-gray-900">{teacher?.batches?.length || 0}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Average Progress</div>
            <div className="text-sm font-semibold text-[#B8860B]">65%</div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

/* ─── Delete Confirmation Modal ───────────── */
const DeleteTeacherModal = ({ 
  isOpen, 
  onClose, 
  teacher, 
  onConfirm 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  teacher: Teacher | null; 
  onConfirm: () => void;
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete Teacher" size="sm">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h4 className="text-lg font-bold text-gray-900 mb-2">Delete Teacher</h4>
        <p className="text-sm text-gray-600 mb-2">
          Are you sure you want to delete <strong className="text-gray-900">{teacher?.name}</strong>?
        </p>
        <p className="text-sm text-red-600 mb-6">
          ⚠️ This action cannot be undone. All batch assignments will be removed.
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
            Delete Teacher
          </button>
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
        Showing <strong className="text-gray-700">{startIndex}</strong> – <strong className="text-gray-700">{endIndex}</strong> of <strong className="text-gray-700">{totalItems}</strong> teachers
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

/* ─── Teacher Card Component ───────────────── */
const TeacherCard = ({ teacher, onAssign, onProgress, onDelete }: { 
  teacher: Teacher; 
  onAssign: () => void; 
  onProgress: () => void;
  onDelete: () => void;
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.06)] p-3 sm:p-4 hover:shadow-[0_8px_30px_rgba(184,134,11,0.10)] transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
              <span className="text-[#B8860B] text-[10px] sm:text-sm font-bold">
                {teacher.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">{teacher.name}</h3>
              <div className="flex flex-wrap items-center gap-1 mt-0.5">
                <span className={`px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-semibold ${
                  (teacher.batches || []).length > 0 
                    ? 'bg-[#E8F5E9] text-[#2E7D32]' 
                    : 'bg-[#FFEBEE] text-[#C62828]'
                }`}>
                  {(teacher.batches || []).length > 0 ? 'Assigned' : 'Unassigned'}
                </span>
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
                onClick={() => { onAssign(); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[10px] sm:text-xs text-gray-700 hover:bg-[#F5E6C8]/30 transition-colors cursor-pointer"
              >
                <Icons.Batches />
                Assign Batch
              </button>
              <button
                onClick={() => { onProgress(); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[10px] sm:text-xs text-gray-700 hover:bg-[#F5E6C8]/30 transition-colors cursor-pointer"
              >
                <Icons.Eye />
                View Progress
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

      <div className="mt-2 sm:mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[7px] sm:text-[10px] text-gray-500">
            <Icons.Mail />
            <span className="truncate text-[7px] sm:text-[10px]">{teacher.email}</span>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-1.5 sm:p-2 text-center hover:bg-[#F5E6C8]/20 transition-colors">
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 text-[7px] sm:text-[10px] text-gray-500">
            <Icons.Phone />
            <span className="text-[9px] sm:text-xs font-medium">{teacher.phone}</span>
          </div>
        </div>
      </div>

      <div className="mt-2 sm:mt-3">
        <div className="flex flex-wrap gap-1">
          {(teacher.batches || []).length === 0 ? (
            <span className="text-[8px] sm:text-[10px] text-gray-400">No batches assigned</span>
          ) : (
            (teacher.batches || []).slice(0, 2).map((b) => (
              <span
                key={b._id}
                className="px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-medium bg-[#F5E6C8] text-[#7A5C00] whitespace-nowrap"
              >
                {b.name}
              </span>
            ))
          )}
          {(teacher.batches || []).length > 2 && (
            <span className="text-[8px] sm:text-[10px] text-gray-400">+{(teacher.batches || []).length - 2} more</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const ITEMS_PER_PAGE = 10;

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  const [availableBatches, setAvailableBatches] = useState<Batch[]>([]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const [teachersRes, batchesRes] = await Promise.all([
        fetch("/api/v1/admin/teachers", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("/api/v1/admin/batches", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (teachersRes.ok && batchesRes.ok) {
        const teachersData = await teachersRes.json();
        const batchesData = await batchesRes.json();
        
        setTeachers(teachersData.data.filter((t: any) => t.isActive !== false));
        setAvailableBatches(batchesData.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setToast({ message: "Failed to load data", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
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
        const cards = cardsRef.current.querySelectorAll(".teacher-card");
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

  // Re-animate cards when teachers change
  useEffect(() => {
    if (cardsRef.current && !loading) {
      const cards = cardsRef.current.querySelectorAll(".teacher-card");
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
  }, [teachers, loading]);

  // Filter teachers
  const filteredTeachers = teachers.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
                          t.email.toLowerCase().includes(search.toLowerCase()) ||
                          t.phone.includes(search);
    
    if (search.toLowerCase() === "with") {
      return (t.batches || []).length > 0;
    }
    if (search.toLowerCase() === "unassigned") {
      return (t.batches || []).length === 0;
    }
    return matchesSearch;
  });

  // Paginate
  const totalItems = filteredTeachers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentTeachers = filteredTeachers.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const stats = {
    total: teachers.length,
    withBatches: teachers.filter(t => (t.batches || []).length > 0).length,
    withoutBatches: teachers.filter(t => (t.batches || []).length === 0).length,
    totalBatches: teachers.reduce((acc, t) => acc + (t.batches || []).length, 0),
  };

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
      
      if (res.ok) {
        setTeachers(prev => [result.data.teacher, ...prev]);
        setToast({ message: result.data.message || `✅ Teacher "${data.name}" added successfully!`, type: "success" });
      } else {
        // Handle error properly - extract message from error object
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
        setToast({ message: errorMessage, type: "error" });
      }
    } catch (error) {
      setToast({ message: "An error occurred while adding teacher", type: "error" });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleAssignBatch = async (teacherId: string, batchId: string) => {
    const batch = availableBatches.find(b => b._id === batchId);
    if (!batch) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/v1/admin/batches/${batchId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ teacherId })
      });
      
      if (res.ok) {
        setTeachers(prev => prev.map(t => {
          if (t._id === teacherId) {
            const currentBatches = t.batches || [];
            if (currentBatches.some(b => b._id === batchId)) return t;
            return { ...t, batches: [...currentBatches, batch] };
          }
          return t;
        }));
        setToast({ message: "✅ Batch assigned successfully!", type: "success" });
      } else {
        const result = await res.json();
        let errorMessage = "Failed to assign batch";
        if (result.error) {
          errorMessage = typeof result.error === 'string' ? result.error : result.error.message || errorMessage;
        } else if (result.message) {
          errorMessage = typeof result.message === 'string' ? result.message : result.message.message || errorMessage;
        }
        setToast({ message: errorMessage, type: "error" });
      }
    } catch (error) {
      setToast({ message: "An error occurred while assigning batch", type: "error" });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteTeacher = async () => {
    if (!selectedTeacher) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/v1/admin/teachers/${selectedTeacher._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        setTeachers(prev => prev.filter(t => t._id !== selectedTeacher._id));
        setToast({ message: `✅ Teacher "${selectedTeacher.name}" deleted successfully!`, type: "success" });
        setSelectedTeacher(null);
      } else {
        const result = await res.json();
        let errorMessage = "Failed to delete teacher";
        if (result.error) {
          errorMessage = typeof result.error === 'string' ? result.error : result.error.message || errorMessage;
        } else if (result.message) {
          errorMessage = typeof result.message === 'string' ? result.message : result.message.message || errorMessage;
        }
        setToast({ message: errorMessage, type: "error" });
      }
    } catch (error) {
      setToast({ message: "An error occurred while deleting teacher", type: "error" });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleAssignClick = (e: React.MouseEvent, teacher: Teacher) => {
    e.stopPropagation();
    setSelectedTeacher(teacher);
    setIsAssignModalOpen(true);
  };

  const handleProgressClick = (e: React.MouseEvent, teacher: Teacher) => {
    e.stopPropagation();
    setSelectedTeacher(teacher);
    setIsProgressModalOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, teacher: Teacher) => {
    e.stopPropagation();
    setSelectedTeacher(teacher);
    setIsDeleteModalOpen(true);
  };

  const assignedBatchIds = selectedTeacher 
    ? (selectedTeacher.batches || []).map(b => b._id)
    : [];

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
            <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">Teacher Management</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Teachers</h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">Manage faculty members and their batch assignments.</p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Icons.AddUser />
              <span className="hidden xs:inline">Add Teacher</span>
              <span className="xs:hidden">Add</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div ref={statsRef} className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
          {/* Total Teachers Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Teachers</span>
                  <span className="md:hidden">Teachers</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{stats.total}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Teachers />
              </div>
            </div>
          </div>

          {/* With Batches / Assigned Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">With Batches</span>
                  <span className="md:hidden">Assigned</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#2E7D32] mt-0.5 sm:mt-1">{stats.withBatches}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Batches />
              </div>
            </div>
          </div>

          {/* Unassigned / Free Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Unassigned</span>
                  <span className="md:hidden">Free</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#F57F17] mt-0.5 sm:mt-1">{stats.withoutBatches}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.User />
              </div>
            </div>
          </div>

          {/* Total Assignments Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Assignments</span>
                  <span className="md:hidden">Assignments</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{stats.totalBatches}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Batches />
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
            <button
              onClick={() => setSearch("")}
              className={`px-2 sm:px-3 py-0.5 sm:py-1.5 text-[9px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                search === "" ? "bg-[#B8860B] text-white shadow-md" : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSearch("with")}
              className={`px-2 sm:px-3 py-0.5 sm:py-1.5 text-[9px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                search === "with" ? "bg-[#B8860B] text-white shadow-md" : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Assigned
            </button>
            <button
              onClick={() => setSearch("unassigned")}
              className={`px-2 sm:px-3 py-0.5 sm:py-1.5 text-[9px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                search === "unassigned" ? "bg-[#B8860B] text-white shadow-md" : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Free
            </button>
          </div>
        </div>

        {/* Desktop Table View */}
        <div ref={tableRef} className="hidden lg:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto scrollbar-hide">
            <div className="min-w-[800px]">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Teacher</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Email</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Phone</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Assigned Batches</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 w-20 animate-pulse bg-[rgba(0,0,0,0.06)] rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : currentTeachers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-4xl">👨‍🏫</div>
                          <p className="text-sm font-medium text-gray-600">No teachers found</p>
                          <p className="text-xs text-gray-400">Try adjusting your search or add a new teacher</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentTeachers.map((t) => (
                      <tr
                        key={t._id}
                        className="teacher-row hover:bg-gray-50 transition-colors group"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 min-w-[130px]">
                            <div className="w-8 h-8 rounded-full bg-[#F5E6C8] flex items-center justify-center flex-shrink-0">
                              <span className="text-[#B8860B] text-xs font-bold">
                                {t.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 truncate">{t.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600 truncate max-w-[150px]">
                            <Icons.Mail />
                            {t.email}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-sm text-gray-600 whitespace-nowrap">
                            <Icons.Phone />
                            {t.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(t.batches || []).length === 0 ? (
                              <span className="text-xs text-gray-400">No batches assigned</span>
                            ) : (
                              (t.batches || []).map((b) => (
                                <span
                                  key={b._id}
                                  className="px-2 py-0.5 rounded-full text-[9px] font-medium bg-[#F5E6C8] text-[#7A5C00] whitespace-nowrap"
                                >
                                  {b.name}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleAssignClick(e, t)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] transition-all cursor-pointer"
                              title="Assign Batch"
                            >
                              <Icons.Batches />
                            </button>
                            <button
                              onClick={(e) => handleProgressClick(e, t)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] transition-all cursor-pointer"
                              title="View Progress"
                            >
                              <Icons.ArrowRight />
                            </button>
                            <button
                              onClick={(e) => handleDeleteClick(e, t)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-all cursor-pointer"
                              title="Delete Teacher"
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
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-full" />
                  <div className="flex-1">
                    <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-2 sm:h-3 bg-gray-200 rounded w-1/2 mt-1" />
                  </div>
                </div>
                <div className="mt-2 sm:mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
                  {Array.from({ length: 2 }).map((_, j) => (
                    <div key={j} className="bg-gray-200 rounded-lg h-6 sm:h-8" />
                  ))}
                </div>
                <div className="mt-2 sm:mt-3 flex gap-1">
                  <div className="h-4 sm:h-5 bg-gray-200 rounded w-16" />
                </div>
              </div>
            ))
          ) : currentTeachers.length === 0 ? (
            <div className="col-span-1 sm:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-8 sm:p-12 text-center">
              <div className="text-4xl mb-4">👨‍🏫</div>
              <p className="text-sm font-medium text-gray-600">No teachers found</p>
              <p className="text-xs text-gray-400 mt-1">Try adjusting your search or add a new teacher</p>
            </div>
          ) : (
            currentTeachers.map((t) => (
              <TeacherCard
                key={t._id}
                teacher={t}
                onAssign={() => handleAssignClick({ stopPropagation: () => {} } as React.MouseEvent, t)}
                onProgress={() => handleProgressClick({ stopPropagation: () => {} } as React.MouseEvent, t)}
                onDelete={() => handleDeleteClick({ stopPropagation: () => {} } as React.MouseEvent, t)}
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
        <AddTeacherModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddTeacher}
        />

        <AssignBatchModal
          isOpen={isAssignModalOpen}
          onClose={() => {
            setIsAssignModalOpen(false);
            setSelectedTeacher(null);
          }}
          teacher={selectedTeacher}
          availableBatches={availableBatches}
          assignedBatchIds={assignedBatchIds}
          onAssign={handleAssignBatch}
        />

        <ViewProgressModal
          isOpen={isProgressModalOpen}
          onClose={() => {
            setIsProgressModalOpen(false);
            setSelectedTeacher(null);
          }}
          teacher={selectedTeacher}
        />

        <DeleteTeacherModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedTeacher(null);
          }}
          teacher={selectedTeacher}
          onConfirm={handleDeleteTeacher}
        />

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