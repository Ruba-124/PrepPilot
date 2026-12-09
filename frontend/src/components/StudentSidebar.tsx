"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  FileSearch,
  FileCheck,
  User,
  LogOut,
  Sparkles,
} from "lucide-react";

interface StudentSidebarProps {
  fullName: string;
  targetRole?: string;
  onSignOut: () => void;
}

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "My Learning", href: "/my-learning", icon: GraduationCap, exact: false },
  { label: "Resume Analyzer", href: "/dashboard/resume-analyzer", icon: FileSearch, exact: false },
  { label: "Mock Interview", href: "/upload", icon: FileCheck, exact: false },
  { label: "Admin Console", href: "/admin/login", icon: User, exact: false },
];

export default function StudentSidebar({
  fullName,
  targetRole,
  onSignOut,
}: StudentSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <aside className="w-full md:w-56 bg-white border-r border-slate-200/90 flex flex-col justify-between shrink-0 md:h-screen md:sticky md:top-0 z-20 shadow-xs">
      <div>
        {/* Logo Header */}
        <div className="h-14 px-5 border-b border-slate-100 flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-500/25">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-900">PrepPilot</span>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition ${
                  active
                    ? "font-extrabold bg-blue-50 text-blue-700 shadow-xs border border-blue-100"
                    : "font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-blue-600" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account Footer */}
      <div className="p-3 border-t border-slate-100 space-y-0.5">
        <p className="px-3 py-1 text-[9px] font-black tracking-widest uppercase text-slate-400">
          ACCOUNT
        </p>
        <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/60 mb-2">
          <p className="text-xs font-extrabold text-slate-900 truncate">{fullName}</p>
          <p className="text-[10px] font-semibold text-blue-600 truncate">
            {targetRole || "Learner"}
          </p>
        </div>
        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
