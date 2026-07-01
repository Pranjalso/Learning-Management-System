// app/student/page.tsx or app/student/dashboard/page.tsx
"use client";

import StudentShell from "@/app/components/StudentShell";

export default function StudentDashboard() {
  return (
    <StudentShell>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-2 text-[#B8860B] mb-1">
          <span className="w-1 h-1 rounded-full bg-[#B8860B]" />
          <span className="text-xs font-bold uppercase tracking-wider">Student Dashboard</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Welcome, Student!</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-[#F5E6C8] text-[#B8860B]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800">My Roadmap</h3>
                <p className="text-xs text-gray-500">Track your learning progress</p>
              </div>
            </div>
            <a href="/student/roadmap" className="text-xs font-semibold text-[#B8860B] hover:text-[#D4A017] transition-colors inline-flex items-center gap-1">
              View Roadmap →
            </a>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-[#F5E6C8] text-[#B8860B]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800">My Profile</h3>
                <p className="text-xs text-gray-500">Manage your account</p>
              </div>
            </div>
            <a href="/student/profile" className="text-xs font-semibold text-[#B8860B] hover:text-[#D4A017] transition-colors inline-flex items-center gap-1">
              View Profile →
            </a>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-[#F5E6C8] text-[#B8860B]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-800">Certificate</h3>
                <p className="text-xs text-gray-500">View your achievements</p>
              </div>
            </div>
            <a href="/student/certificate" className="text-xs font-semibold text-[#B8860B] hover:text-[#D4A017] transition-colors inline-flex items-center gap-1">
              View Certificate →
            </a>
          </div>
        </div>
      </div>
    </StudentShell>
  );
}