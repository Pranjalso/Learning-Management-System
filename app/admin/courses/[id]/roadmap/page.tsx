// app/admin/courses/[id]/roadmap/page.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import gsap from "gsap";
import AdminShell from "@/app/components/AdminShell";

interface RoadmapDay {
  _id?: string;
  dayNumber: number;
  title: string;
  description: string;
  _new?: boolean;
}

interface CourseInfo {
  name: string;
  courseId: string;
  duration: number;
}

/* ─── Inline SVG Icons ───────────────────── */
const CloseIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const EditIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const TrashIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
const SaveIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>;
const CancelIcon= () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const AddIcon   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const PlusIcon  = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const MinusIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const BackIcon  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>;
const CheckIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;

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
        <CloseIcon />
      </button>
    </div>
  );
};

/* ─── Bulk Add Modal ─────────────────────── */
function BulkAddModal({ isOpen, onClose, onAdd, nextDay }: {
  isOpen: boolean; onClose: () => void;
  onAdd: (days: { title: string; description: string }[]) => void;
  nextDay: number;
}) {
  const [entries, setEntries] = useState([{ title: "", description: "" }]);
  useEffect(() => { if (!isOpen) setEntries([{ title: "", description: "" }]); }, [isOpen]);

  if (!isOpen) return null;

  const valid = entries.filter(e => e.title.trim() && e.description.trim());

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose}/>
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Bulk Add Days</h3>
              <p className="text-xs text-gray-500">Starting from Day {nextDay}</p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg cursor-pointer"><CloseIcon/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {entries.map((e, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-4 bg-gray-50/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#B8860B]">Day {nextDay + i}</span>
                  {entries.length > 1 && (
                    <button onClick={() => setEntries(entries.filter((_, j) => j !== i))} className="p-1 text-gray-400 hover:text-red-500 cursor-pointer"><MinusIcon/></button>
                  )}
                </div>
                <div className="space-y-2">
                  <input type="text" placeholder="Topic Title *" value={e.title}
                    onChange={ev => { const n=[...entries]; n[i].title=ev.target.value; setEntries(n); }}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] outline-none"/>
                  <input type="text" placeholder="Description *" value={e.description}
                    onChange={ev => { const n=[...entries]; n[i].description=ev.target.value; setEntries(n); }}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#B8860B] outline-none"/>
                </div>
              </div>
            ))}
            <button onClick={() => setEntries([...entries, { title:"", description:"" }])}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#B8860B] border-2 border-dashed border-[#B8860B]/30 rounded-lg hover:bg-[#F5E6C8]/20 hover:border-[#B8860B] transition-all cursor-pointer">
              <PlusIcon/> Add Another Day
            </button>
          </div>
          <div className="flex gap-3 p-6 border-t border-gray-100 flex-shrink-0">
            <button onClick={onClose} className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">Cancel</button>
            <button onClick={() => { if(valid.length) { onAdd(valid); onClose(); }}}
              disabled={valid.length === 0}
              className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-lg hover:shadow-lg cursor-pointer disabled:opacity-50">
              Add {valid.length} Day{valid.length !== 1 ? "s" : ""}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Delete Confirm Modal ───────────────── */
function DeleteModal({ dayNumber, onConfirm, onClose }: { dayNumber: number; onConfirm: () => void; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose}/>
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
          <div className="text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C62828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-2">Delete Day {dayNumber}?</h4>
            <p className="text-sm text-gray-600 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 px-4 py-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">Cancel</button>
              <button onClick={() => { onConfirm(); onClose(); }} className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Main Page Component ────────────────── */
export default function RoadmapPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [days, setDays] = useState<RoadmapDay[]>([]);
  const [course, setCourse] = useState<CourseInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // modals
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RoadmapDay | null>(null);

  const tableRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  /* ── Load real data ─────────────────── */
  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // First load course details
      const courseRes = await fetch(`/api/v1/admin/courses/${id}`, { headers });
      if (!courseRes.ok) {
        throw new Error("Failed to load course");
      }
      const courseData = await courseRes.json();
      const courseInfo: CourseInfo = {
        name: courseData.data.name,
        courseId: courseData.data.courseId,
        duration: courseData.data.duration,
      };
      setCourse(courseInfo);

      // Then load roadmap days
      const roadmapRes = await fetch(`/api/v1/admin/courses/${id}/roadmap`, { headers });
      if (!roadmapRes.ok) {
        throw new Error("Failed to load roadmap");
      }
      const roadmapData = await roadmapRes.json();
      const mappedDays: RoadmapDay[] = roadmapData.data.map((d: any) => ({
        _id: String(d._id),
        dayNumber: d.dayNumber,
        title: d.topicTitle,
        description: d.topicDescription,
      }));
      setDays(mappedDays.sort((a, b) => a.dayNumber - b.dayNumber));
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to load roadmap", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [id]);

  // GSAP entrance
  useEffect(() => {
    if (!loading && tableRef.current) {
      const rows = tableRef.current.querySelectorAll(".rm-row");
      if (rows.length) {
        gsap.fromTo(rows, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.04, ease: "power2.out" });
      }
    }
  }, [days, loading]);

  useEffect(() => {
    if (headerRef.current) {
      gsap.fromTo(headerRef.current, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
    }
  }, []);

  /* ── Helpers ─────────────────────────── */
  const nextDayNumber = days.length > 0 ? Math.max(...days.map(d => d.dayNumber)) + 1 : 1;

  const startEdit = (day: RoadmapDay) => {
    setEditingId(day._id || "_new_" + day.dayNumber);
    setEditTitle(day.title);
    setEditDesc(day.description);
  };

  const cancelEdit = () => {
    // remove unsaved new row
    setDays(prev => prev.filter(d => d._id || !d._new));
    setEditingId(null);
    setEditTitle("");
    setEditDesc("");
  };

  /* ── Save (create or update) ─────────── */
  const saveDay = async (day: RoadmapDay) => {
    if (!editTitle.trim()) { setToast({ message: "Title is required", type: 'error' }); return; }

    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Use the PUT endpoint for upsert
      const res = await fetch(`/api/v1/admin/courses/${id}/roadmap/${day.dayNumber}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          topicTitle: editTitle.trim(),
          topicDescription: editDesc.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save day");
      }

      await loadData();
      setEditingId(null);
      setToast({ message: `Day ${day.dayNumber} saved!`, type: "success" });
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to save day", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  /* ── Add new inline row ──────────────── */
  const addDay = () => {
    const newDay: RoadmapDay = { dayNumber: nextDayNumber, title: "", description: "", _new: true };
    setDays(prev => [...prev, newDay]);
    setEditingId("_new_" + nextDayNumber);
    setEditTitle("");
    setEditDesc("");
  };

  /* ── Delete ──────────────────────────── */
  const confirmDelete = async (day: RoadmapDay) => {
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/v1/admin/courses/${id}/roadmap/${day.dayNumber}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error("Failed to delete day");
      }

      await loadData();
      setToast({ message: `Day ${day.dayNumber} deleted!`, type: "success" });
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to delete day", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  /* ── Bulk add ────────────────────────── */
  const handleBulkAdd = async (entries: { title: string; description: string }[]) => {
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Prepare data for bulk upsert
      const bulkDays = entries.map((e, i) => ({
        dayNumber: nextDayNumber + i,
        topicTitle: e.title,
        topicDescription: e.description,
      }));

      const res = await fetch(`/api/v1/admin/courses/${id}/roadmap`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ days: bulkDays }),
      });

      if (!res.ok) {
        throw new Error("Failed to add days");
      }

      await loadData();
      setToast({ message: `${entries.length} days added!`, type: "success" });
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to add days", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const completedCount = days.filter(d => d.title && d.description && !d._new).length;
  const totalDays = days.filter(d => !d._new).length;
  const pct = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  /* ── Render ──────────────────────────── */
  if (loading) {
    return (
      <AdminShell>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-[3px] border-[#B8860B] border-t-transparent rounded-full animate-spin"/>
            <p className="text-sm text-gray-500">Loading roadmap…</p>
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">

        {/* ── Header ─────────────────────── */}
        <div ref={headerRef} className="mb-6">
          <button onClick={() => router.push("/admin/courses")}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-[#B8860B] transition-colors mb-3 cursor-pointer group">
            <BackIcon/>
            <span className="group-hover:underline">Back to Courses</span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#B8860B] mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">Roadmap Editor</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex flex-wrap items-center gap-2">
                {course?.name || id}
                <span className="px-3 py-0.5 bg-[#F5E6C8]/40 text-[#B8860B] rounded-lg text-base font-mono border border-[#B8860B]/20">
                  {course?.courseId || id}
                </span>
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage course curriculum and learning path.</p>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={() => setBulkOpen(true)} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#B8860B] border-2 border-[#B8860B] rounded-xl hover:bg-[#F5E6C8]/20 transition-all cursor-pointer disabled:opacity-50">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/><path d="M19 5l-4 4"/><path d="M5 19l4-4"/></svg>
                Bulk Add
              </button>
              <button onClick={addDay} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50">
                <AddIcon/> Add Day
              </button>
            </div>
          </div>
        </div>

        {/* ── Stats ──────────────────────── */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total Days", value: totalDays, color: "text-gray-900" },
            { label: "Filled",     value: completedCount, color: "text-[#2E7D32]" },
            { label: "Completion", value: `${pct}%`,      color: "text-[#B8860B]" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-all">
              <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{s.label}</div>
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* ── Progress bar ───────────────── */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-gray-700">Roadmap Progress</span>
            <span className="font-bold text-[#B8860B]">{completedCount} / {Math.max(totalDays, course?.duration || 90)} days</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-full transition-all duration-700" style={{ width: `${pct}%` }}/>
          </div>
        </div>

        {/* ── Table ──────────────────────── */}
        <div ref={tableRef} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-[#F5E6C8]/30 to-transparent border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 w-20">Day</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">Topic Title</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500">Description</th>
                  <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-500 w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {days.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="text-5xl">📋</div>
                        <p className="text-sm font-medium text-gray-600">No roadmap days yet</p>
                        <p className="text-xs text-gray-400">Click "Add Day" or "Bulk Add" to get started</p>
                      </div>
                    </td>
                  </tr>
                ) : days.map((day) => {
                  const rowKey = day._id || ("_new_" + day.dayNumber);
                  const isEditing = editingId === rowKey || (day._new && editingId === "_new_" + day.dayNumber);
                  return (
                    <tr key={rowKey} className={`rm-row hover:bg-[#F5E6C8]/10 transition-colors ${day._new ? "bg-yellow-50/30" : ""}`}>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-xl text-xs font-bold text-white shadow-md ${day._new ? "bg-[#B8860B]/50" : "bg-gradient-to-br from-[#B8860B] to-[#D4A017]"}`}>
                          {day.dayNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)}
                            placeholder="Topic title…"
                            className="w-full px-3 py-1.5 text-sm border border-[#B8860B] rounded-lg focus:ring-2 focus:ring-[#B8860B] outline-none"/>
                        ) : (
                          <span className="text-sm font-semibold text-gray-900">{day.title || <span className="text-gray-400 italic">Unsaved</span>}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input value={editDesc} onChange={e => setEditDesc(e.target.value)}
                            placeholder="Description…"
                            className="w-full px-3 py-1.5 text-sm border border-[#B8860B] rounded-lg focus:ring-2 focus:ring-[#B8860B] outline-none"/>
                        ) : (
                          <span className="text-sm text-gray-600">{day.description || "—"}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => saveDay(day)} disabled={saving}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#B8860B] rounded-lg hover:bg-[#D4A017] cursor-pointer disabled:opacity-50">
                              <SaveIcon/>{saving ? "…" : "Save"}
                            </button>
                            <button onClick={cancelEdit} disabled={saving}
                              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer disabled:opacity-50">
                              <CancelIcon/>
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => startEdit(day)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] cursor-pointer" title="Edit">
                              <EditIcon/>
                            </button>
                            <button onClick={() => setDeleteTarget(day)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 cursor-pointer" title="Delete">
                              <TrashIcon/>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-gray-100">
            {days.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-sm font-medium text-gray-600">No roadmap days yet</p>
              </div>
            ) : days.map((day) => {
              const rowKey = day._id || ("_new_" + day.dayNumber);
              const isEditing = editingId === rowKey || (day._new && editingId === "_new_" + day.dayNumber);
              return (
                <div key={rowKey} className={`rm-row p-4 ${day._new ? "bg-yellow-50/30" : ""}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold text-white ${day._new ? "bg-[#B8860B]/50" : "bg-gradient-to-br from-[#B8860B] to-[#D4A017]"}`}>
                      {day.dayNumber}
                    </span>
                    {!isEditing && (
                      <div className="flex gap-1.5">
                        <button onClick={() => startEdit(day)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-[#B8860B] cursor-pointer"><EditIcon/></button>
                        <button onClick={() => setDeleteTarget(day)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 cursor-pointer"><TrashIcon/></button>
                      </div>
                    )}
                  </div>
                  {isEditing ? (
                    <div className="space-y-2">
                      <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Topic title…"
                        className="w-full px-3 py-2 text-sm border border-[#B8860B] rounded-lg focus:ring-2 focus:ring-[#B8860B] outline-none"/>
                      <input value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Description…"
                        className="w-full px-3 py-2 text-sm border border-[#B8860B] rounded-lg focus:ring-2 focus:ring-[#B8860B] outline-none"/>
                      <div className="flex gap-2 pt-1">
                        <button onClick={() => saveDay(day)} disabled={saving}
                          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-semibold text-white bg-[#B8860B] rounded-lg cursor-pointer disabled:opacity-50">
                          <SaveIcon/>{saving ? "Saving…" : "Save"}
                        </button>
                        <button onClick={cancelEdit} className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"><CancelIcon/></button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-sm font-semibold text-gray-900 mb-0.5">{day.title || <span className="text-gray-400 italic">Unsaved</span>}</div>
                      <div className="text-xs text-gray-500">{day.description || "—"}</div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <span className="text-xs text-gray-500">{totalDays} days in roadmap</span>
            <span className="text-xs font-semibold text-[#B8860B]">{completedCount} filled</span>
          </div>
        </div>

      </div>

      {/* ── Modals ─────────────────────── */}
      <BulkAddModal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} onAdd={handleBulkAdd} nextDay={nextDayNumber}/>
      {deleteTarget && (
        <DeleteModal dayNumber={deleteTarget.dayNumber} onConfirm={() => { confirmDelete(deleteTarget); setDeleteTarget(null); }} onClose={() => setDeleteTarget(null)}/>
      )}

      <style jsx>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease forwards;
        }
      `}</style>
    </AdminShell>
  );
}