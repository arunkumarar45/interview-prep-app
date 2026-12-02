import React, { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  BookOpen,
  Mic2,
  Code2,
  FileText,
  TrendingUp,
  HelpCircle,
  UserCircle2,
  Settings,
  LogOut,
  Menu,
  X,
  Flame,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { BrandLogo } from "../brand/BrandLogo";
import type { Screen } from "./types";

const NAV_ITEMS: Array<{ icon: typeof LayoutDashboard; label: string; screen: Screen }> = [
  { icon: LayoutDashboard, label: "Dashboard", screen: "dashboard" },
  { icon: BookOpen, label: "Quizzes", screen: "quiz-select" },
  { icon: Mic2, label: "Interview Room", screen: "interview-setup" },
  { icon: Code2, label: "Project Analyzer", screen: "project-upload" },
  { icon: FileText, label: "Resume Studio", screen: "resume-home" },
  { icon: TrendingUp, label: "History", screen: "history" },
  { icon: HelpCircle, label: "User Guide", screen: "help" },
  { icon: UserCircle2, label: "Profile", screen: "profile" },
];

export function UserAvatar({ user, size = "md" }: { user: User | null; size?: "sm" | "md" | "lg" }) {
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "U";
  const initials = name.slice(0, 2).toUpperCase();
  const dim =
    size === "sm" ? "w-8 h-8 text-xs" : size === "lg" ? "w-16 h-16 text-xl" : "w-9 h-9 text-sm";

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`${dim} rounded-full object-cover border border-[#D8D2C8] shrink-0`}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div
      className={`${dim} rounded-full bg-[#24231F] text-[#F4F1EA] flex items-center justify-center font-bold shrink-0`}
    >
      {initials}
    </div>
  );
}

function isNavActive(itemScreen: Screen, current: Screen): boolean {
  if (itemScreen === current) return true;
  if (itemScreen === "quiz-select" && ["quiz-select", "quiz-progress", "quiz-results"].includes(current)) {
    return true;
  }
  if (
    itemScreen === "interview-setup" &&
    ["interview-setup", "interview-live", "interview-feedback", "interview-summary"].includes(current)
  ) {
    return true;
  }
  if (
    itemScreen === "project-upload" &&
    ["project-upload", "project-results", "project-question-practice", "project-pitch-practice"].includes(current)
  ) {
    return true;
  }
  if (
    itemScreen === "resume-home" &&
    ["resume-home", "resume-upload", "resume-gallery", "resume-editor"].includes(current)
  ) {
    return true;
  }
  return false;
}

export function Sidebar({
  current,
  navigate,
  streak,
  user,
  open,
  onClose,
}: {
  current: Screen;
  navigate: (s: Screen) => void;
  streak: number;
  user: User | null;
  open?: boolean;
  onClose?: () => void;
}) {
  const handleNav = (s: Screen) => {
    navigate(s);
    onClose?.();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-[#24231F]/40 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Primary Sidebar"
        className={`
          fixed lg:sticky lg:top-0 inset-y-0 left-0 z-50 lg:z-auto
          w-64 h-screen bg-[#FAF8F5] border-r border-[#E5E0D8] flex flex-col py-5 shrink-0
          transform transition-transform duration-200 ease-out
          ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
        `}
      >
        {/* Brand Header */}
        <div className="px-5 mb-6 flex items-center justify-between">
          <button
            onClick={() => handleNav("dashboard")}
            className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B42] rounded-lg"
            aria-label="Go to Dashboard"
          >
            <BrandLogo variant="full" theme="light" size="sm" />
          </button>
          <button
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden text-[#66635B] hover:text-[#24231F] p-1.5 rounded-lg hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ icon: Icon, label, screen }) => {
            const active = isNavActive(screen, current);
            return (
              <button
                key={screen}
                onClick={() => handleNav(screen)}
                aria-current={active ? "page" : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B42] ${
                  active
                    ? "bg-[#EFECE6] text-[#24231F] font-semibold"
                    : "text-[#66635B] hover:text-[#24231F] hover:bg-[#EFECE6]/60"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#D96B42]" : "text-[#8C887E]"}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer Controls */}
        <div className="px-3 mt-4 space-y-1 border-t border-[#E5E0D8] pt-4">
          {streak > 0 && (
            <div className="px-3 py-2 mb-2 rounded-lg bg-[#FDF3EF] border border-[#F3CFC0] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#D96B42] shrink-0" />
              <span className="text-xs font-semibold text-[#24231F]">
                {streak}-day streak
              </span>
            </div>
          )}

          {user && (
            <button
              onClick={() => handleNav("profile")}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer mb-1 text-left"
            >
              <UserAvatar user={user} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#24231F] truncate">
                  {user.user_metadata?.full_name || user.user_metadata?.name || "My Profile"}
                </p>
                <p className="text-[11px] text-[#66635B] truncate">{user.email}</p>
              </div>
            </button>
          )}

          <button
            onClick={() => handleNav("settings")}
            aria-current={current === "settings" ? "page" : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
              current === "settings"
                ? "bg-[#EFECE6] text-[#24231F] font-semibold"
                : "text-[#66635B] hover:text-[#24231F] hover:bg-[#EFECE6]/60"
            }`}
          >
            <Settings className={`w-4 h-4 ${current === "settings" ? "text-[#D96B42]" : "text-[#8C887E]"}`} />
            <span>AI &amp; API Key</span>
          </button>

          <button
            onClick={async () => {
              await supabase.auth.signOut();
              handleNav("landing");
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#66635B] hover:text-[#B3261E] hover:bg-[#FCEEEE] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

const MOBILE_NAV = [
  { icon: LayoutDashboard, label: "Home", screen: "dashboard" as Screen },
  { icon: BookOpen, label: "Quizzes", screen: "quiz-select" as Screen },
  { icon: Mic2, label: "Interview", screen: "interview-setup" as Screen },
  { icon: FileText, label: "Resume", screen: "resume-home" as Screen },
  { icon: Menu, label: "Menu", screen: "__menu__" as const },
];

export function BottomNav({
  current,
  navigate,
  onMenuOpen,
}: {
  current: Screen;
  navigate: (s: Screen) => void;
  onMenuOpen: () => void;
}) {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#FAF8F5]/95 backdrop-blur-sm border-t border-[#E5E0D8] flex items-center justify-around px-1 py-1.5"
    >
      {MOBILE_NAV.map(({ icon: Icon, label, screen }) => {
        if (screen === "__menu__") {
          return (
            <button
              key="menu"
              onClick={onMenuOpen}
              className="flex flex-col items-center gap-0.5 px-3 py-1 text-[#66635B] hover:text-[#24231F] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        }
        const active = isNavActive(screen, current);
        return (
          <button
            key={screen}
            onClick={() => navigate(screen)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors cursor-pointer ${
              active ? "text-[#D96B42]" : "text-[#66635B]"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-semibold">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function AppLayout({
  screen,
  navigate,
  streak,
  user,
  children,
}: {
  screen: Screen;
  navigate: (s: Screen) => void;
  streak?: number;
  user?: User | null;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F4F1EA] text-[#24231F]">
      <Sidebar
        current={screen}
        navigate={navigate}
        streak={streak ?? 0}
        user={user ?? null}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="flex-1 min-w-0 pb-20 lg:pb-8">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[#E5E0D8] bg-[#FAF8F5] sticky top-0 z-20">
          <button onClick={() => navigate("dashboard")} className="cursor-pointer" aria-label="Home">
            <BrandLogo variant="full" theme="light" size="sm" />
          </button>
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation drawer"
            className="p-2 rounded-lg text-[#24231F] hover:bg-[#EFECE6] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>
        {children}
      </main>
      <BottomNav current={screen} navigate={navigate} onMenuOpen={() => setSidebarOpen(true)} />
    </div>
  );
}
