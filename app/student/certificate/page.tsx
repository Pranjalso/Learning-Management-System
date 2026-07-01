// app/student/certificate/page.tsx
"use client";

import { useEffect, useState, FC, useRef } from "react";
import StudentShell from "@/app/components/StudentShell";
import gsap from "gsap";

interface Certificate {
  certId: string;
  studentName: string;
  courseName: string;
  batchName: string;
  issuedDate: string;
  available: boolean;
  driveViewLink?: string;
}

const BASE_URL = "https://portal.buildbeyondstudio.com";

/* ─── Icons ─────────────────────────────────── */
const Icons = {
  Sparkle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M12 2L13.5 10.5L22 12L13.5 13.5L12 22L10.5 13.5L2 12L10.5 10.5Z" />
    </svg>
  ),
  Download: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Copy: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </svg>
  ),
  Check: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Lock: () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Award: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <polyline points="8 21 12 17 16 21" />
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
  Id: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Clock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
};

// ─── Toast Component ──────────────────────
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
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
};

// DUMMY DATA REMOVED

const StudentCertificate: FC = () => {
  const [cert, setCert] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const certificateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadCertificate = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await fetch("/api/v1/student/certificate", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const result = await res.json();
          if (result.data.hasCertificate) {
            const certData = result.data.certificate;
            setCert({
              certId: certData.certificateId,
              studentName: certData.studentName,
              courseName: certData.course?.name || "Unknown Course",
              batchName: certData.batch?.batchName || "Unknown Batch",
              issuedDate: certData.issueDate,
              available: true,
              driveViewLink: certData.driveViewLink,
            });
          } else {
            setCert({
              certId: "",
              studentName: "",
              courseName: "",
              batchName: "",
              issuedDate: "",
              available: false,
            });
          }
        }
      } catch (error) {
        console.error("Error loading certificate:", error);
      } finally {
        setLoading(false);
      }
    };
    loadCertificate();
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

      if (certificateRef.current && cert?.available) {
        gsap.fromTo(
          certificateRef.current,
          { opacity: 0, scale: 0.95, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.8,
            delay: 0.2,
            ease: "back.out(1.7)",
          }
        );
      }
    });

    return () => ctx.revert();
  }, [cert?.available]);

  const downloadPdf = (): void => {
    if (!cert || !cert.driveViewLink) {
      setToast({ message: "Certificate file is not available.", type: 'error' });
      return;
    }
    
    setToast({ message: "Opening certificate...", type: 'success' });
    window.open(cert.driveViewLink, '_blank');
    
    setTimeout(() => setToast(null), 3000);
  };

  const copyLink = (): void => {
    if (!cert) return;
    navigator.clipboard.writeText(`${BASE_URL}/verify/${cert.certId}`);
    setCopied(true);
    setToast({ message: "Link copied to clipboard!", type: 'success' });
    setTimeout(() => {
      setCopied(false);
      setToast(null);
    }, 2000);
  };

  return (
    <StudentShell>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div ref={containerRef} className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div ref={headerRef} className="mb-8">
          <div className="flex items-center gap-2 text-[#B8860B] mb-1">
            <Icons.Sparkle />
            <span className="text-xs font-bold uppercase tracking-wider">My Certificate</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Certificate</h1>
          <p className="text-sm text-gray-500 mt-1">View and download your course completion certificate</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[300px]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-3 border-[#B8860B] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500">Loading certificate...</p>
            </div>
          </div>
        ) : !cert?.available ? (
          // State 1 — Not available
          <div className="bg-white rounded-2xl border border-gray-100/80 shadow-[0_4px_20px_rgba(184,134,11,0.08)] p-12 text-center hover:shadow-[0_8px_30px_rgba(184,134,11,0.12)] transition-all duration-300">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[#F5E6C8]/30 flex items-center justify-center text-[#B8860B]">
              <Icons.Lock />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Certificate Not Available</h3>
            <div className="w-16 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] mx-auto rounded-full mb-4" />
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Your certificate will be available once your batch is marked complete by the admin.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-xs text-gray-400 bg-gray-50 px-4 py-2 rounded-full">
              <Icons.Clock />
              <span>Check back after batch completion</span>
            </div>
          </div>
        ) : (
          // State 2 — Available
          <div>
            {/* Certificate Preview Card */}
            <div
              ref={certificateRef}
              className="bg-gradient-to-br from-[#1A1A1A] to-[#2A2A2A] rounded-2xl p-8 mb-8 text-center border border-[#B8860B]/20 shadow-[0_8px_40px_rgba(184,134,11,0.15)] relative overflow-hidden group"
            >
              {/* Decorative elements */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8860B] to-[#D4A017] opacity-50" />
              <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-[#B8860B]/5 blur-2xl" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-[#D4A017]/5 blur-2xl" />

              {/* Gold Border Pattern */}
              <div className="relative">
                <div className="absolute inset-0 border-2 border-[#B8860B]/10 rounded-xl pointer-events-none" />
                
                <div className="relative z-10">
                  {/* Logo */}
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#B8860B] flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold text-lg">BBS</span>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-[#B8860B] tracking-[0.15em] uppercase">
                        Build Beyond Studio
                      </div>
                      <div className="text-[8px] text-white/30 tracking-[0.2em] uppercase">
                        Learning Management System
                      </div>
                    </div>
                  </div>

                  <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#B8860B]/50 to-transparent mx-auto my-4" />

                  <div className="text-xs text-white/50 uppercase tracking-[0.15em] mb-2">
                    Certificate of Completion
                  </div>

                  <div className="w-20 h-px bg-gradient-to-r from-transparent via-[#B8860B]/30 to-transparent mx-auto my-4" />

                  <div className="text-3xl font-bold text-white mb-2">
                    {cert.studentName}
                  </div>

                  <div className="text-xs text-white/50 mb-1">has successfully completed</div>

                  <div className="text-lg font-semibold text-[#B8860B] mb-1">
                    {cert.courseName}
                  </div>

                  <div className="text-xs text-white/40 mb-4">{cert.batchName}</div>

                  <div className="w-24 h-px bg-gradient-to-r from-transparent via-[#B8860B]/30 to-transparent mx-auto my-4" />

                  <div className="flex flex-wrap items-center justify-center gap-6 text-xs">
                    <div>
                      <div className="text-[8px] text-white/30 uppercase tracking-[0.06em]">Issued Date</div>
                      <div className="text-white/70 flex items-center gap-1.5 justify-center mt-0.5">
                        <Icons.Calendar />
                        {new Date(cert.issuedDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                    </div>
                    <div className="w-px h-8 bg-white/10" />
                    <div>
                      <div className="text-[8px] text-white/30 uppercase tracking-[0.06em]">Certificate ID</div>
                      <div className="text-white/70 font-mono text-[10px] flex items-center gap-1.5 justify-center mt-0.5">
                        <Icons.Id />
                        {cert.certId}
                      </div>
                    </div>
                  </div>

                  {/* Verification Badge */}
                  <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8860B]/20 border border-[#B8860B]/30">
                    <Icons.Check />
                    <span className="text-[9px] font-semibold text-[#B8860B]">Verified & Authentic</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <button
                onClick={downloadPdf}
                className="flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-[#B8860B] to-[#D4A017] rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 group"
              >
                <span className="group-hover:scale-110 transition-transform">
                  <Icons.Download />
                </span>
                Download PDF Certificate
              </button>

              <button
                onClick={copyLink}
                className="flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-gray-700 border-2 border-gray-200 rounded-xl hover:border-[#B8860B] hover:bg-[#F5E6C8]/20 hover:text-[#B8860B] transition-all duration-200 group"
              >
                {copied ? (
                  <>
                    <span className="text-emerald-600">
                      <Icons.Check />
                    </span>
                    Copied!
                  </>
                ) : (
                  <>
                    <span className="group-hover:scale-110 transition-transform">
                      <Icons.Copy />
                    </span>
                    Copy Verify Link
                  </>
                )}
              </button>
            </div>

            {/* Verification URL */}
            <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-gray-500 font-medium">Verification URL</span>
                <code className="text-xs font-mono text-[#B8860B] bg-white px-3 py-1.5 rounded-lg border border-gray-200 break-all max-w-full sm:max-w-md">
                  {BASE_URL}/verify/{cert.certId}
                </code>
              </div>
            </div>

            {/* Footer Info */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span>Certificate is verified and authentic</span>
              </div>
              <div className="flex items-center gap-2">
                <Icons.Award />
                <span>Issued by Build Beyond Studio</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease forwards;
        }
      `}</style>
    </StudentShell>
  );
};

export default StudentCertificate;