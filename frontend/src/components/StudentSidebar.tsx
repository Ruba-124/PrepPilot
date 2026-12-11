"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  GraduationCap,
  FileSearch,
  FileCheck,
  User,
  LogOut,
  Sparkles,
  Menu,
  X,
} from "lucide-react";

interface StudentSidebarProps {
  fullName: string;
  targetRole?: string;
  userRole?: string;
  onSignOut: () => void;
}

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true, adminOnly: false },
  { label: "My Learning", href: "/my-learning", icon: GraduationCap, exact: false, adminOnly: false },
  { label: "Resume Analyzer", href: "/dashboard/resume-analyzer", icon: FileSearch, exact: false, adminOnly: false },
  { label: "Mock Interview", href: "/upload", icon: FileCheck, exact: false, adminOnly: false },
  { label: "Admin Console", href: "/admin/login", icon: User, exact: false, adminOnly: true },
];

export default function StudentSidebar({
  fullName,
  targetRole,
  userRole = "user",
  onSignOut,
}: StudentSidebarProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = userRole.toLowerCase() === "admin";
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const formattedName =
    fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ") || "Candidate";

  const initials =
    formattedName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CN";

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const renderSidebarBody = (isMobileDrawer: boolean) => (
    <>
      <div>
        {/* Logo Header */}
        <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <Link
            href="/dashboard"
            onClick={() => isMobileDrawer && setMobileOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-indigo-500/25">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg tracking-tight text-slate-900">
              PrepPilot
            </span>
          </Link>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links with Animated Active Pill */}
        <nav className="p-3.5 space-y-1.5" aria-label="Primary student navigation">
          {visibleItems.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => isMobileDrawer && setMobileOpen(false)}
                className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-colors z-10 ${
                  active
                    ? "font-semibold text-[#4F46E5]"
                    : "font-medium text-slate-600 hover:bg-slate-50/90 hover:text-slate-900"
                }`}
              >
                {active &&
                  (prefersReducedMotion || isMobileDrawer ? (
                    <span className="absolute inset-0 rounded-xl bg-indigo-50 border border-indigo-200/80 -z-10" />
                  ) : (
                    <motion.span
                      layoutId="sidebarActiveNav"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-indigo-50 border border-indigo-200/80 -z-10 shadow-2xs"
                    />
                  ))}
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#4F46E5]" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account Footer */}
      <div className="p-3.5 border-t border-slate-100 space-y-1">
        <p className="px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-slate-400">
          Account
        </p>
        <div className="px-3 py-2 rounded-xl bg-slate-50/80 border border-slate-200/70 mb-1.5">
          <p className="text-xs font-semibold text-slate-900 truncate capitalize">
            {formattedName}
          </p>
          <p className="text-[11px] font-medium text-[#4F46E5] truncate mt-0.5">
            {targetRole || "Learner"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (isMobileDrawer) setMobileOpen(false);
            onSignOut();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile & Portrait Tablet Compact Top Bar (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 h-14 px-4 sm:px-6 bg-white/90 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0 transition"
          >
            <Menu className="w-4 h-4" />
          </button>

          <Link href="/dashboard" className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#4F46E5] to-violet-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-heading font-bold text-base tracking-tight text-slate-900 truncate">
              PrepPilot
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/upload"
            className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 text-white px-3 py-1.5 text-[11px] font-bold shadow-xs flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            <span>Interview</span>
          </Link>
          <div
            title={formattedName}
            className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200/80 text-[#4F46E5] font-bold text-[11px] flex items-center justify-center shrink-0"
          >
            {initials}
          </div>
        </div>
      </div>

      {/* Mobile & Portrait Tablet Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={prefersReducedMotion ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              {renderSidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sticky Sidebar (>= lg) */}
      <aside className="hidden lg:flex w-60 bg-white/90 backdrop-blur-md border-r border-slate-200/90 flex-col justify-between shrink-0 h-screen sticky top-0 z-20">
        {renderSidebarBody(false)}
      </aside>
    </>
  );
}
