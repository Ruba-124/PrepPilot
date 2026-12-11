"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createSupabaseClient } from "@/lib/supabase";
import { SmoothScrollShell } from "@/components/MotionPrimitives";
import {
  LayoutDashboard,
  Users,
  FileCheck,
  BarChart3,
  FileText,
  Bell,
  Activity,
  ShieldCheck,
  Settings,
  User,
  LogOut,
  Search,
  Sparkles,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";

const NAV_SECTIONS = [
  {
    title: "MAIN",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Users", href: "/admin/users", icon: Users },
      { label: "Assessments", href: "/admin/assessments", icon: FileCheck },
      { label: "My Learning", href: "/admin/my-learning", icon: GraduationCap },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
      { label: "Reports", href: "/admin/reports", icon: FileText },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
      { label: "System Health", href: "/admin/system", icon: Activity },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: ShieldCheck },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleSearchChange = (val: string) => {
    setSearchValue(val);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("preppilot:admin-search", { detail: val }));
    }
  };

  if (pathname === "/admin/login" || pathname === "/admin/signup") {
    return <>{children}</>;
  }

  async function handleSignOut() {
    const supabase = createSupabaseClient();
    await supabase.auth.signOut();
    router.push("/role-selection");
  }

  const isItemActive = (href: string) => {
    if (href === "/admin/dashboard") {
      return pathname === "/admin/dashboard";
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full min-h-0">
      {/* Logo Header */}
      <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
        <Link
          href="/admin/dashboard"
          onClick={() => isMobileDrawer && setMobileMenuOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-heading font-bold text-lg tracking-tight text-slate-900">
            PrepPilot
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            Admin
          </span>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close admin menu"
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Grouped Navigation Links */}
      <nav className="p-3.5 space-y-5 overflow-y-auto flex-1" aria-label="Admin navigation">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1.5">
              {section.title}
            </p>
            {section.items.map((item) => {
              const active = isItemActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobileDrawer && setMobileMenuOpen(false)}
                  className={`relative flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs transition-colors z-10 ${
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
                        layoutId="adminSidebarActiveNav"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-indigo-50 border border-indigo-200/80 -z-10 shadow-2xs"
                      />
                    ))}
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#4F46E5]" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Account Footer */}
      <div className="p-3.5 border-t border-slate-100 space-y-1 shrink-0">
        <p className="px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-amber-600">
          Administrator
        </p>
        <Link
          href="/admin/settings"
          onClick={() => isMobileDrawer && setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
        >
          <User className="w-4 h-4 text-slate-400" />
          <span>Admin Profile</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            if (isMobileDrawer) setMobileMenuOpen(false);
            handleSignOut();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition text-left"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <SmoothScrollShell>
      <div className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] flex flex-col lg:flex-row">
        {/* Mobile & Portrait Tablet Slide-Over Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div
              data-lenis-prevent
              className="fixed inset-0 z-50 lg:hidden flex"
              role="dialog"
              aria-modal="true"
              aria-label="Admin navigation drawer"
            >
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
              />
              <motion.aside
                initial={prefersReducedMotion ? false : { x: "-100%" }}
                animate={{ x: 0 }}
                exit={prefersReducedMotion ? undefined : { x: "-100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 36 }}
                className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 shadow-2xl"
              >
                {renderSidebarContent(true)}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Desktop Sidebar (>= lg) */}
        <aside className="hidden lg:flex w-60 bg-white/90 backdrop-blur-md border-r border-slate-200/90 flex-col justify-between shrink-0 h-screen sticky top-0 z-20">
          {renderSidebarContent(false)}
        </aside>

        {/* Main Container */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#F8FAFC]">
          {/* Sticky Glass Top Header (h-16) */}
          <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-2.5 sm:gap-3 shrink-0 sticky top-0 z-20">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              {/* Mobile/Tablet Hamburger Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin navigation"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0 transition"
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Search bar with shortcut key */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchValue.trim() && pathname !== "/admin/dashboard") {
                    router.push(`/admin/users?q=${encodeURIComponent(searchValue.trim())}`);
                  }
                }}
                className="relative flex-1 min-w-0 max-w-xs sm:max-w-sm"
              >
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search users, assessments..."
                  aria-label="Search users and assessments"
                  className="w-full rounded-xl bg-slate-50/80 border border-slate-200 pl-9 pr-8 sm:pr-14 py-1.5 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none transition"
                />
                {searchValue ? (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="hidden sm:inline-flex absolute right-2.5 top-1.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded px-1.5 py-0.5 pointer-events-none">
                    ⌘K
                  </span>
                )}
              </form>
            </div>

            {/* Right Header items */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/admin/notifications"
                aria-label="Admin Notifications"
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-indigo-200 transition relative"
              >
                <Bell className="w-4 h-4 text-slate-500" />
                <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1.5 right-1.5 border-2 border-white" />
              </Link>

              <div className="flex items-center gap-2.5 border-l border-slate-200 pl-2 sm:pl-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-amber-500 text-white font-bold text-[11px] flex items-center justify-center shadow-xs">
                  SA
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-slate-900 leading-none">System Admin</p>
                  <p className="text-[10px] font-medium text-amber-600 mt-0.5">Administrator</p>
                </div>
              </div>
            </div>
          </header>

          {/* Viewport Content Container */}
          <main className="flex-1 bg-[#F8FAFC] min-h-[calc(100vh-64px)] min-w-0">{children}</main>
        </div>
      </div>
    </SmoothScrollShell>
  );
}
