// app/admin/courses/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";

interface Course {
  id: string;
  _id?: string;
  courseId?: string;
  name: string;
  duration: string | number;
  description?: string;
  students?: number;
  status?: string;
  price?: number;
  level?: string;
  isActive?: boolean;
}

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  Courses: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  Students: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Clock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  ArrowRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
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
  Trash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Active: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Search: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Filter: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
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

/* ─── Add Course Modal ────────────────────── */
const AddCourseModal = ({ 
  isOpen, 
  onClose, 
  onAdd 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onAdd: (data: any) => void;
}) => {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    duration: "90 Days",
    description: "",
    level: "Beginner",
    price: "",
  });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      students: 0,
      status: "active",
      price: formData.price ? parseInt(formData.price) : undefined,
    });
    onClose();
    setFormData({
      id: "",
      name: "",
      duration: "90 Days",
      description: "",
      level: "Beginner",
      price: "",
    });
  };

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
            <h3 className="text-lg font-bold text-gray-900">Add New Course</h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <Icons.Close />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Course ID *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                placeholder="e.g., WD002"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value.toUpperCase() })}
              />
              <p className="text-[10px] text-gray-400 mt-1">Unique identifier for the course (e.g., WD002, MERN002)</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Course Name *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                placeholder="Enter course name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Duration *</label>
              <select
                required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              >
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
                <option value="120 Days">120 Days</option>
                <option value="180 Days">180 Days</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition resize-none"
                placeholder="Brief description of the course"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Level</label>
              <select
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Price (₹)</label>
              <input
                type="number"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                placeholder="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div className="bg-[#F5E6C8]/30 rounded-lg p-3 text-xs text-[#7A5C00] border border-[#B8860B]/20">
              <p>📚 A new course will be created with an empty roadmap. You can add days later.</p>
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
                Create Course
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

/* ─── Edit Course Modal ────────────────────── */
const EditCourseModal = ({ 
  isOpen, 
  onClose, 
  course, 
  onUpdate 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  course: Course | null;
  onUpdate: (id: string, data: any) => void;
}) => {
  const [formData, setFormData] = useState({
    name: "",
    duration: "90 Days",
    description: "",
    level: "Beginner",
    price: "",
    status: "active",
  });

  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && course) {
      setFormData({
        name: course.name,
        duration: String(course.duration || "90 Days"),
        description: course.description || "",
        level: course.level || "Beginner",
        price: course.price ? course.price.toString() : "",
        status: course.status || "active",
      });
    }
  }, [isOpen, course]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (course) {
      onUpdate(course.id, {
        ...formData,
        price: formData.price ? parseInt(formData.price) : undefined,
      });
      onClose();
    }
  };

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
            <h3 className="text-lg font-bold text-gray-900">Edit Course</h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <Icons.Close />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Course Name *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                placeholder="Enter course name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Duration *</label>
              <select
                required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              >
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
                <option value="120 Days">120 Days</option>
                <option value="180 Days">180 Days</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition resize-none"
                placeholder="Brief description of the course"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Level</label>
              <select
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Price (₹)</label>
              <input
                type="number"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
                placeholder="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
              <select
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition"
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
                className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                Update Course
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

/* ─── Delete Confirmation Modal ───────────── */
const DeleteCourseModal = ({ 
  isOpen, 
  onClose, 
  course, 
  onConfirm 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  course: Course | null; 
  onConfirm: () => void;
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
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
          ref={modalRef}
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
            <h4 className="text-lg font-bold text-gray-900 mb-2">Delete Course</h4>
            <p className="text-sm text-gray-600 mb-2">
              Are you sure you want to delete <strong className="text-gray-900">{course?.name}</strong>?
            </p>
            <p className="text-sm text-red-600 mb-6">
              ⚠️ This will also delete all roadmap data for this course. This action cannot be undone.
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
                Delete Course
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

/* ─── Badge Components ────────────────────── */
const CourseBadge: React.FC<{ id: string }> = ({ id }) => {
  const isWD = id.includes("WD");
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-[9px] font-semibold ${
        isWD ? "bg-[#E3F2FD] text-[#1565C0]" : "bg-[#FFF8E1] text-[#E65100]"
      }`}
    >
      {id}
    </span>
  );
};

const StatusBadge: React.FC<{ status?: string }> = ({ status }) => {
  const isActive = status?.toLowerCase() === "active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold ${
        isActive ? "bg-[#E8F5E9] text-[#2E7D32]" : "bg-[#FFEBEE] text-[#C62828]"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-[#2E7D32]" : "bg-[#C62828]"}`} />
      {status || "Active"}
    </span>
  );
};

// DUMMY DATA REMOVED

export default function AdminCourses() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch("/api/v1/admin/courses", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const result = await res.json();
        // Map backend courses to frontend format
        const mappedCourses = result.data.map((c: any) => ({
          ...c,
          id: c.courseId,
          duration: `${c.duration} Days`,
          status: c.isActive ? "active" : "inactive"
        }));
        setCourses(mappedCourses);
      } else {
        setToast({ message: "Failed to load courses", type: "error" });
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      setToast({ message: "An error occurred", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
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

      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".course-card");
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
            delay: 0.3
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  // Re-animate cards when courses change
  useEffect(() => {
    if (cardsRef.current && !loading) {
      const cards = cardsRef.current.querySelectorAll(".course-card");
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
  }, [courses, loading]);

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(search.toLowerCase()) ||
                          course.id.toLowerCase().includes(search.toLowerCase()) ||
                          (course.description?.toLowerCase().includes(search.toLowerCase()) || false);
    const matchesFilter = filterStatus === "All" || course.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: courses.length,
    active: courses.filter(c => c.status === "active").length,
    totalStudents: courses.reduce((acc, c) => acc + (c.students || 0), 0),
  };

  const parseDuration = (d: string | number): number => {
    if (typeof d === "number") return d;
    const n = parseInt(String(d));
    return isNaN(n) ? 90 : n;
  };

  const handleAddCourse = async (data: any) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/v1/admin/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: data.id.trim().toUpperCase(),
          name: data.name,
          duration: parseInt(data.duration),
          description: data.description || "",
        })
      });
      
      const result = await res.json();
      if (res.ok) {
        await fetchCourses();
        setToast({ message: `Course "${result.data.name}" created successfully!`, type: "success" });
      } else {
        setToast({ message: result.error || "Failed to create course", type: "error" });
      }
    } catch (error) {
      setToast({ message: "An error occurred", type: "error" });
    }
  };

  const handleEditCourse = async (id: string, data: any) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/v1/admin/courses/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: data.name,
          duration: parseInt(data.duration),
          description: data.description || "",
          isActive: data.status === "active",
        })
      });

      const result = await res.json();
      if (res.ok) {
        await fetchCourses();
        setToast({ message: "Course updated successfully!", type: "success" });
      } else {
        setToast({ message: result.error || "Failed to update course", type: "error" });
      }
    } catch (error) {
      setToast({ message: "An error occurred", type: "error" });
    }
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourse) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/v1/admin/courses/${selectedCourse.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        await fetchCourses();
        setToast({ message: `Course "${selectedCourse.name}" deleted successfully!`, type: "success" });
        setSelectedCourse(null);
      } else {
        const result = await res.json();
        setToast({ message: result.error || "Failed to delete course", type: "error" });
      }
    } catch (error) {
      setToast({ message: "An error occurred", type: "error" });
    }
  };

  const handleEditClick = (course: Course) => {
    setSelectedCourse(course);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (course: Course) => {
    setSelectedCourse(course);
    setIsDeleteModalOpen(true);
  };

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
          <div className="flex items-center gap-2 text-[#B8860B] mb-1">
            <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
            <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider">Course Management</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Courses</h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block">Manage your course offerings and roadmaps.</p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Icons.Plus />
              <span className="hidden lg:inline">Add Course</span>
              <span className="lg:hidden">Add</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div ref={statsRef} className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
          {/* Total Courses Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Total Courses</span>
                  <span className="md:hidden">Courses</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-gray-900 mt-0.5 sm:mt-1">{stats.total}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Courses />
              </div>
            </div>
          </div>

          {/* Active Courses Card */}
          <div className="stat-card bg-white rounded-xl border border-gray-100/80 p-2.5 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#B8860B]/20 shadow-[0_4px_20px_rgba(184,134,11,0.10)] relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider text-gray-500">
                  <span className="hidden md:inline">Active Courses</span>
                  <span className="md:hidden">Active</span>
                </div>
                <div className="text-base sm:text-lg lg:text-2xl font-bold text-[#2E7D32] mt-0.5 sm:mt-1">{stats.active}</div>
              </div>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F5E6C8] to-[#F5E6C8]/50 text-[#B8860B] shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                <Icons.Active />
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
                <Icons.Students />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div ref={filterRef} className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="flex-1 min-w-[120px] sm:min-w-[180px] relative">
            <span className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Icons.Search />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full h-8 sm:h-10 pl-8 sm:pl-9 pr-3 sm:pr-4 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#B8860B] focus:border-transparent outline-none transition bg-white/80 backdrop-blur-sm"
            />
          </div>

          <div className="flex items-center gap-1 bg-gray-50/80 p-0.5 sm:p-1 rounded-xl overflow-x-auto scrollbar-hide backdrop-blur-sm border border-gray-100/50">
            {["All", "active", "inactive"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-2 sm:px-3 py-0.5 sm:py-1.5 text-[9px] sm:text-xs font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  filterStatus === status
                    ? "bg-[#B8860B] text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-200/80"
                }`}
              >
                {status === "All" ? "All" : status}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-500 bg-gray-50/80 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-gray-100/50">
            <span className="hidden xs:inline">{filteredCourses.length} courses</span>
            <span className="xs:hidden">{filteredCourses.length}</span>
          </div>
        </div>

        {/* Course Cards */}
        <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="course-card bg-white rounded-xl border border-gray-100/80 shadow-sm overflow-hidden">
                <div className="h-28 sm:h-32 bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse" />
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="h-4 sm:h-5 bg-gray-200 rounded animate-pulse w-3/4" />
                  <div className="h-3 sm:h-4 bg-gray-200 rounded animate-pulse w-1/2" />
                  <div className="h-3 sm:h-4 bg-gray-200 rounded animate-pulse w-full" />
                  <div className="h-3 sm:h-4 bg-gray-200 rounded animate-pulse w-2/3" />
                  <div className="h-9 sm:h-10 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            ))
          ) : filteredCourses.length === 0 ? (
            <div className="col-span-1 sm:col-span-2 xl:col-span-3 bg-white rounded-xl border border-gray-100/80 shadow-sm p-8 sm:p-12 text-center">
              <div className="text-5xl mb-4">📚</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">No Courses Found</h3>
              <p className="text-sm text-gray-500 mb-4">
                {search || filterStatus !== "All" 
                  ? "Try adjusting your search or filters" 
                  : "Get started by adding your first course"}
              </p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Icons.Plus />
                Add Course
              </button>
            </div>
          ) : (
            filteredCourses.map((course) => (
              <div
                key={course.id}
                className="course-card bg-white rounded-xl border border-gray-100/80 shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
              >
                {/* Card Header */}
                <div className="relative h-24 sm:h-28 lg:h-32 bg-gradient-to-r from-[#B8860B]/10 via-[#D4A017]/10 to-[#B8860B]/5">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#B8860B]/5 to-transparent" />
                  
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <CourseBadge id={course.id} />
                    <StatusBadge status={course.status} />
                  </div>
                  
                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 truncate">{course.name}</h3>
                    {course.level && (
                      <span className="text-[10px] sm:text-xs text-gray-500 font-medium">{course.level}</span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-3 sm:p-4 lg:p-5">
                  <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
                    {course.description || "No description available."}
                  </p>
                  
                  {/* Course metadata */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
                    <div className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-500">
                      <Icons.Clock />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-500">
                      <Icons.Students />
                      <span>{course.students || 0}</span>
                    </div>
                    {course.price && (
                      <div className="flex items-center text-[10px] sm:text-xs font-semibold text-[#B8860B]">
                        ₹{course.price.toLocaleString()}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Link href={`/admin/courses/${course.id}/roadmap`} className="flex-1">
                      <button className="w-full flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-[10px] sm:text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 5v14M5 12h14" />
                          <path d="M5 5l14 14" />
                        </svg>
                        <span className="hidden xs:inline">Edit Roadmap</span>
                        <span className="xs:hidden">Roadmap</span>
                        <Icons.ArrowRight />
                      </button>
                    </Link>
                    
                    <button
                      onClick={() => handleEditClick(course)}
                      className="p-2 sm:p-2.5 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-[#B8860B] hover:text-[#B8860B] transition-all duration-200 cursor-pointer"
                      title="Edit Course"
                    >
                      <Icons.Edit />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteClick(course)}
                      className="p-2 sm:p-2.5 text-gray-600 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all duration-200 cursor-pointer"
                      title="Delete Course"
                    >
                      <Icons.Trash />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {!loading && filteredCourses.length > 0 && (
          <div className="mt-6 sm:mt-8 pt-3 sm:pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] sm:text-xs text-gray-500">
            <span>
              Showing <strong className="text-gray-700">{filteredCourses.length}</strong> of <strong className="text-gray-700">{courses.length}</strong> courses
            </span>
            <span className="font-semibold text-[#B8860B]">✨ {stats.active} active courses</span>
          </div>
        )}

        {/* Modals */}
        <AddCourseModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddCourse}
        />

        <EditCourseModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedCourse(null);
          }}
          course={selectedCourse}
          onUpdate={handleEditCourse}
        />

        <DeleteCourseModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedCourse(null);
          }}
          course={selectedCourse}
          onConfirm={handleDeleteCourse}
        />

        <style jsx>{`
          @keyframes slideIn {
            from { opacity: 0; transform: translateX(20px); }
            to { opacity: 1; transform: translateX(0); }
          }
          .animate-slideIn {
            animation: slideIn 0.3s ease forwards;
          }
          .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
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