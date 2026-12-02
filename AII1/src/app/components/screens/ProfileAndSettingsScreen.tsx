import React, { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import {
  UserCircle2,
  Sliders,
  Key,
  AlertCircle,
  Shield,
  LogOut,
  Trash2,
  Check,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { apiFetch } from "../../../lib/api";
import { AiProviderSettings } from "../settings/AiProviderSettings";
import { MisconceptionPanel } from "../candidate/MisconceptionPanel";
import { useCandidateIntelligence } from "../candidate/useCandidateIntelligence";
import { UserAvatar } from "./LayoutShell";
import {
  Btn,
  Panel,
  Tag,
  InlineAlert,
  SectionHeader,
  FIELD_CLASS,
} from "../design/Primitives";
import type { Screen } from "./types";

export type SettingsTab =
  | "personal"
  | "preferences"
  | "ai-provider"
  | "misconceptions"
  | "account";

const CAREER_LEVELS = [
  { value: "student", label: "Student / Intern Candidate" },
  { value: "new_grad", label: "New Grad / Entry-Level (0–1 yrs)" },
  { value: "mid", label: "Mid-Level Engineer (2–5 yrs)" },
  { value: "senior", label: "Senior / Staff Engineer (5+ yrs)" },
];

const TARGET_ROLES = [
  { value: "general", label: "General Software Engineering" },
  { value: "frontend", label: "Frontend / UI Engineering" },
  { value: "backend", label: "Backend / Distributed Systems" },
  { value: "fullstack", label: "Full-Stack Web Engineering" },
  { value: "devops", label: "DevOps / Cloud & Infrastructure" },
  { value: "ml", label: "Machine Learning / AI Engineering" },
];

export function ProfileScreen({
  navigate: _navigate,
  user,
  onUserUpdated,
  onPracticeTopic,
  initialTab = "personal",
  onOpenPrivacy,
  onOpenTerms,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  onUserUpdated: (updated: User) => void;
  onPracticeTopic: (topic: string) => void;
  initialTab?: SettingsTab;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  // Sync tab when parent route transitions between "profile" and "settings"
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const meta = user?.user_metadata || {};

  // Personal & Academic state
  const [fullName, setFullName] = useState<string>(meta.full_name || meta.name || "");
  const [college, setCollege] = useState<string>(meta.college || "");
  const [gradYear, setGradYear] = useState<string>(meta.grad_year ? String(meta.grad_year) : "");
  const [careerLevel, setCareerLevel] = useState<string>(meta.career_level || "new_grad");
  const [targetRole, setTargetRole] = useState<string>(meta.target_role || "fullstack");
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [personalNotice, setPersonalNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Practice Preferences state
  const [preferredDifficulty, setPreferredDifficulty] = useState<string>(
    meta.preferred_difficulty || "medium"
  );
  const [preferredMode, setPreferredMode] = useState<string>(
    meta.preferred_response_mode || "voice"
  );
  const [analyticsOptOut, setAnalyticsOptOut] = useState<boolean>(() => {
    try {
      return typeof window !== "undefined" && localStorage.getItem("analytics_opt_out") === "true";
    } catch {
      return false;
    }
  });
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsNotice, setPrefsNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Account Deletion state
  const [confirmDeleteText, setConfirmDeleteText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [localCacheCleared, setLocalCacheCleared] = useState(false);

  // Keep form fields synced if user refreshes
  useEffect(() => {
    const m = user?.user_metadata || {};
    setFullName(m.full_name || m.name || "");
    setCollege(m.college || "");
    setGradYear(m.grad_year ? String(m.grad_year) : "");
    setCareerLevel(m.career_level || "new_grad");
    setTargetRole(m.target_role || "fullstack");
    setPreferredDifficulty(m.preferred_difficulty || "medium");
    setPreferredMode(m.preferred_response_mode || "voice");
  }, [user]);

  const {
    unresolvedMisconceptions,
    loading: intelLoading,
    error: intelError,
    refresh: refreshIntel,
  } = useCandidateIntelligence();

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    setPersonalNotice(null);

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setPersonalNotice({ type: "error", text: "Please enter your full name." });
      return;
    }

    const trimmedYear = gradYear.trim();
    if (trimmedYear) {
      const yearNum = Number(trimmedYear);
      if (!Number.isInteger(yearNum) || yearNum < 1970 || yearNum > 2036) {
        setPersonalNotice({
          type: "error",
          text: "Graduation year must be a 4-digit year between 1970 and 2036.",
        });
        return;
      }
    }

    setSavingPersonal(true);
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
          college: college.trim(),
          grad_year: trimmedYear,
          career_level: careerLevel,
          target_role: targetRole,
        },
      });
      if (error) throw error;
      if (data.user) onUserUpdated(data.user);
      setPersonalNotice({
        type: "success",
        text: "Personal and career details saved.",
      });
    } catch (err) {
      setPersonalNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save details.",
      });
    } finally {
      setSavingPersonal(false);
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrefsNotice(null);
    setSavingPrefs(true);
    try {
      try {
        if (analyticsOptOut) {
          localStorage.setItem("analytics_opt_out", "true");
        } else {
          localStorage.removeItem("analytics_opt_out");
        }
      } catch {
        // ignore localStorage access failures
      }

      const { data, error } = await supabase.auth.updateUser({
        data: {
          preferred_difficulty: preferredDifficulty,
          preferred_response_mode: preferredMode,
        },
      });
      if (error) throw error;
      if (data.user) onUserUpdated(data.user);
      setPrefsNotice({
        type: "success",
        text: "Practice preferences updated. Quizzes and Interview Room will use these defaults.",
      });
    } catch (err) {
      setPrefsNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not update preferences.",
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleClearLocalProjects = () => {
    try {
      localStorage.removeItem(`interviewprep_projects_${user?.id || "anon"}`);
      setLocalCacheCleared(true);
    } catch {
      setLocalCacheCleared(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleDeleteAccount = async () => {
    if (confirmDeleteText.trim().toUpperCase() !== "DELETE") {
      setAccountError('Type "DELETE" in the confirmation box before continuing.');
      return;
    }

    setAccountError(null);
    setDeletingAccount(true);
    try {
      await apiFetch("/api/account", { method: "DELETE" });
      try {
        localStorage.removeItem(`interviewprep_projects_${user?.id || "anon"}`);
      } catch {
        // ignore
      }
      await supabase.auth.signOut();
    } catch (err) {
      setAccountError(
        err instanceof Error
          ? err.message
          : "Account deletion failed. Please try again."
      );
      setDeletingAccount(false);
    }
  };

  const tabs: Array<{
    id: SettingsTab;
    label: string;
    icon: typeof UserCircle2;
    badge?: number;
  }> = [
    { id: "personal", label: "Personal Details", icon: UserCircle2 },
    { id: "preferences", label: "Practice Preferences", icon: Sliders },
    { id: "ai-provider", label: "AI Provider & Keys", icon: Key },
    {
      id: "misconceptions",
      label: "Misconceptions to Review",
      icon: AlertCircle,
      badge: unresolvedMisconceptions.length || undefined,
    },
    { id: "account", label: "Privacy & Account", icon: Shield },
  ];

  const displayName = fullName || user?.email?.split("@")[0] || "Candidate";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Account & Preferences"
        title="Profile & Settings"
        description="Manage your career profile, practice defaults, bring-your-own Gemini API key, and reviewed concepts."
      />

      {/* Profile Header Summary */}
      <Panel className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" tone="linen">
        <div className="flex items-center gap-4 min-w-0">
          <UserAvatar user={user} size="lg" />
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#24231F] truncate">{displayName}</h2>
            <p className="text-sm text-[#66635B] truncate">{user?.email || "—"}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Tag variant="neutral">
                {CAREER_LEVELS.find((c) => c.value === careerLevel)?.label || "Candidate"}
              </Tag>
              <Tag variant="accent">
                {TARGET_ROLES.find((r) => r.value === targetRole)?.label || "General SWE"}
              </Tag>
            </div>
          </div>
        </div>
        <Btn variant="secondary" size="sm" onClick={handleSignOut} className="shrink-0">
          <LogOut className="w-4 h-4" />
          Sign Out
        </Btn>
      </Panel>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Profile and settings sections"
        className="flex flex-wrap gap-1.5 border-b border-[#E5E0D8] pb-3"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                active
                  ? "bg-[#24231F] text-[#FFFFFF]"
                  : "bg-[#EFECE6] text-[#4A473F] hover:bg-[#E5E0D8]"
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-[#D96B42]" : "text-[#66635B]"}`} />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#D96B42] text-[#FFFFFF]">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "personal" && (
        <Panel className="p-6 max-w-3xl">
          <form onSubmit={handleSavePersonal} className="space-y-5">
            <div>
              <h3 className="text-base font-semibold text-[#24231F]">
                Personal & Career Information
              </h3>
              <p className="text-xs text-[#66635B] mt-0.5">
                Used to tailor quiz prompts, behavioral context, and profile headers.
              </p>
            </div>

            {personalNotice && (
              <InlineAlert
                type={personalNotice.type}
                message={personalNotice.text}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-full-name" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Full Name
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Account Email (Read-only)
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  disabled
                  className={`${FIELD_CLASS} opacity-70 cursor-not-allowed bg-[#EFECE6]`}
                />
              </div>

              <div>
                <label htmlFor="profile-college" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  University / Institution
                </label>
                <input
                  id="profile-college"
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Optional (e.g. State University)"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-grad-year" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Graduation Year
                </label>
                <input
                  id="profile-grad-year"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  placeholder="e.g. 2026"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="profile-career-level" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Career Level
                </label>
                <select
                  id="profile-career-level"
                  value={careerLevel}
                  onChange={(e) => setCareerLevel(e.target.value)}
                  className={FIELD_CLASS}
                >
                  {CAREER_LEVELS.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="profile-target-role" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Target Engineering Role
                </label>
                <select
                  id="profile-target-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className={FIELD_CLASS}
                >
                  {TARGET_ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Btn type="submit" variant="primary" size="md" disabled={savingPersonal}>
                {savingPersonal ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save Personal Details
                  </>
                )}
              </Btn>
            </div>
          </form>
        </Panel>
      )}

      {activeTab === "preferences" && (
        <Panel className="p-6 max-w-3xl">
          <form onSubmit={handleSavePreferences} className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-[#24231F]">Practice Defaults</h3>
              <p className="text-xs text-[#66635B] mt-0.5">
                Controls initial defaults when you start Quizzes or open the Interview Room. You can always change them per session.
              </p>
            </div>

            {prefsNotice && <InlineAlert type={prefsNotice.type} message={prefsNotice.text} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="pref-difficulty" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Default Quiz Difficulty
                </label>
                <select
                  id="pref-difficulty"
                  value={preferredDifficulty}
                  onChange={(e) => setPreferredDifficulty(e.target.value)}
                  className={FIELD_CLASS}
                >
                  <option value="easy">Easy — Core fundamentals</option>
                  <option value="medium">Medium — Standard interview bar</option>
                  <option value="hard">Hard — Deep systems & trade-offs</option>
                </select>
              </div>

              <div>
                <label htmlFor="pref-interview-mode" className="text-xs font-medium text-[#24231F] block mb-1.5">
                  Default Interview Response Mode
                </label>
                <select
                  id="pref-interview-mode"
                  value={preferredMode}
                  onChange={(e) => setPreferredMode(e.target.value)}
                  className={FIELD_CLASS}
                >
                  <option value="voice">Voice Mode (Microphone + Text fallback)</option>
                  <option value="text">Text Mode (Silent keyboard conversation)</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] flex items-start justify-between gap-4">
              <div>
                <label htmlFor="opt-out-analytics" className="text-sm font-medium text-[#24231F] block">
                  Opt out of anonymous product usage analytics
                </label>
                <p className="text-xs text-[#66635B] mt-0.5">
                  When enabled, milestone events such as quiz completion counts are suppressed locally on this browser.
                </p>
              </div>
              <input
                id="opt-out-analytics"
                type="checkbox"
                checked={analyticsOptOut}
                onChange={(e) => setAnalyticsOptOut(e.target.checked)}
                className="w-4 h-4 accent-[#D96B42] mt-1 shrink-0"
              />
            </div>

            <div className="flex justify-end">
              <Btn type="submit" variant="primary" size="md" disabled={savingPrefs}>
                {savingPrefs ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save Preferences
                  </>
                )}
              </Btn>
            </div>
          </form>
        </Panel>
      )}

      {activeTab === "ai-provider" && (
        <div className="max-w-3xl">
          <AiProviderSettings embedded />
        </div>
      )}

      {activeTab === "misconceptions" && (
        <Panel className="p-6 max-w-4xl">
          <MisconceptionPanel
            misconceptions={unresolvedMisconceptions}
            loading={intelLoading}
            error={intelError}
            onResolved={() => refreshIntel()}
            onPracticeTopic={onPracticeTopic}
          />
        </Panel>
      )}

      {activeTab === "account" && (
        <div className="max-w-3xl space-y-5">
          <Panel className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#24231F]">Privacy & Policies</h3>
            <p className="text-xs text-[#66635B] leading-relaxed">
              Your encrypted Gemini API key, quiz attempts, interview transcripts, and saved resumes are tied strictly to your signed-in account. Project analysis archives are stored locally in this browser.
            </p>
            <div className="flex flex-wrap gap-2.5">
              {onOpenPrivacy && (
                <Btn variant="secondary" size="sm" onClick={onOpenPrivacy}>
                  Privacy Policy
                  <ExternalLink className="w-3.5 h-3.5" />
                </Btn>
              )}
              {onOpenTerms && (
                <Btn variant="secondary" size="sm" onClick={onOpenTerms}>
                  Terms of Service
                  <ExternalLink className="w-3.5 h-3.5" />
                </Btn>
              )}
              <Btn variant="secondary" size="sm" onClick={handleClearLocalProjects}>
                Clear Browser Project Archive
              </Btn>
            </div>
            {localCacheCleared && (
              <InlineAlert
                type="success"
                message="Locally cached project briefings in this browser were cleared."
              />
            )}
          </Panel>

          <Panel className="p-6 space-y-4 border-[#B3261E]/30 bg-[#FCEEEE]/40">
            <div>
              <h3 className="text-base font-semibold text-[#B3261E]">
                Permanent Account Deletion
              </h3>
              <p className="text-xs text-[#4A473F] mt-1 leading-relaxed">
                Permanently deletes your account along with all stored quiz attempts, interview sessions, resumes, encrypted API keys, and competency records. This action cannot be undone.
              </p>
            </div>

            {accountError && <InlineAlert type="error" message={accountError} />}

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label
                  htmlFor="confirm-delete-account"
                  className="text-xs font-medium text-[#24231F] block mb-1.5"
                >
                  Type <code className="font-mono font-bold">DELETE</code> to confirm
                </label>
                <input
                  id="confirm-delete-account"
                  type="text"
                  value={confirmDeleteText}
                  onChange={(e) => setConfirmDeleteText(e.target.value)}
                  placeholder="DELETE"
                  disabled={deletingAccount}
                  className={FIELD_CLASS}
                />
              </div>
              <Btn
                variant="danger"
                size="md"
                onClick={handleDeleteAccount}
                disabled={deletingAccount || confirmDeleteText.trim().toUpperCase() !== "DELETE"}
              >
                {deletingAccount ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete My Account
                  </>
                )}
              </Btn>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
