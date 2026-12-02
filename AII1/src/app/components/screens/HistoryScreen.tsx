import React, { useState, useEffect, useMemo } from "react";
import type { User } from "@supabase/supabase-js";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  X,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  XCircle,
  BookOpen,
  Mic2,
  Code2,
  FileText,
  TrendingUp,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { apiFetch } from "../../../lib/api";
import { calculateQuizScore, type CanonicalQuizQuestion } from "../../../lib/scoring";
import {
  Btn,
  Panel,
  Tag,
  ScoreBar,
  ScoreRing,
  InlineAlert,
  EmptyState,
  LoadingState,
  SectionHeader,
} from "../design/Primitives";
import { getStoredProjects, type StoredProjectRecord } from "./ProjectScreens";
import type { SavedResumeRecord } from "../resume/ResumeHomeScreen";
import type {
  Screen,
  ProjectAnalysis,
  TranscriptEntry,
  TechnicalFeedbackObject,
} from "./types";

interface QuizAttemptRow {
  id: string;
  topic: string;
  difficulty: string;
  score: number;
  total: number;
  questions: CanonicalQuizQuestion[];
  created_at: string;
}

interface InterviewSessionRow {
  id: string;
  mode: string;
  topic: string;
  technical_score: number;
  communication_score: number;
  transcript: TranscriptEntry[];
  created_at: string;
}

type HistoryFilter = "all" | "quiz" | "interview" | "project" | "resume";

type ActivityItem =
  | { id: string; kind: "quiz"; created_at: string; data: QuizAttemptRow }
  | { id: string; kind: "interview"; created_at: string; data: InterviewSessionRow }
  | { id: string; kind: "project"; created_at: string; data: StoredProjectRecord }
  | { id: string; kind: "resume"; created_at: string; data: SavedResumeRecord };

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InterviewFeedbackDetail({
  feedback,
}: {
  feedback: string[] | TechnicalFeedbackObject | undefined;
}) {
  if (!feedback) return null;

  if (Array.isArray(feedback)) {
    if (feedback.length === 0) return null;
    return (
      <ul className="space-y-1 text-xs text-[#24231F] mt-2">
        {feedback.map((line, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-[#D96B42]">·</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
    );
  }

  const obj = feedback as TechnicalFeedbackObject;
  const groups = [
    { title: "Strengths", items: obj.strengths, color: "text-[#1E6B43]" },
    { title: "Missing", items: obj.missing, color: "text-[#9A5B13]" },
    { title: "Incorrect", items: obj.incorrect, color: "text-[#B3261E]" },
    { title: "Expected", items: obj.expected, color: "text-[#66635B]" },
  ].filter((g) => Array.isArray(g.items) && g.items.length > 0);

  if (groups.length === 0) return null;

  return (
    <div className="mt-2 space-y-2">
      {groups.map((g) => (
        <div key={g.title}>
          <span className={`text-[11px] font-semibold uppercase tracking-wider ${g.color}`}>
            {g.title}
          </span>
          <ul className="space-y-0.5 text-xs text-[#24231F] mt-0.5">
            {g.items!.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className={g.color}>·</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function HistoryScreen({
  navigate: _navigate,
  user,
  onPracticeAgain,
  onOpenResume,
  onOpenProject,
  onStartQuiz,
  onStartInterview,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  onPracticeAgain: (topic: string, difficulty: string) => void;
  onOpenResume: (resume: SavedResumeRecord) => void;
  onOpenProject: (analysis: ProjectAnalysis) => void;
  onStartQuiz: () => void;
  onStartInterview: () => void;
}) {
  const [quizzes, setQuizzes] = useState<QuizAttemptRow[]>([]);
  const [interviews, setInterviews] = useState<InterviewSessionRow[]>([]);
  const [resumes, setResumes] = useState<SavedResumeRecord[]>([]);
  const [projects, setProjects] = useState<StoredProjectRecord[]>([]);
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<
    | { kind: "quiz"; data: QuizAttemptRow }
    | { kind: "interview"; data: InterviewSessionRow }
    | null
  >(null);

  const loadAll = async () => {
    setLoading(true);
    setLoadError(null);
    const errors: string[] = [];

    const [qRes, iRes, rRes] = await Promise.allSettled([
      supabase
        .from("quiz_attempts")
        .select("id, topic, difficulty, score, total, questions, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("interview_sessions")
        .select("id, mode, topic, technical_score, communication_score, transcript, created_at")
        .order("created_at", { ascending: false }),
      apiFetch<{ resumes: SavedResumeRecord[] }>("/api/resume/list"),
    ]);

    if (qRes.status === "fulfilled") {
      if (qRes.value.error) errors.push("Could not load quiz attempts.");
      else setQuizzes((qRes.value.data as QuizAttemptRow[]) ?? []);
    } else {
      errors.push("Could not load quiz attempts.");
    }

    if (iRes.status === "fulfilled") {
      if (iRes.value.error) errors.push("Could not load interview sessions.");
      else setInterviews((iRes.value.data as InterviewSessionRow[]) ?? []);
    } else {
      errors.push("Could not load interview sessions.");
    }

    if (rRes.status === "fulfilled") {
      setResumes(rRes.value.resumes ?? []);
    }

    setProjects(getStoredProjects(user?.id));
    if (errors.length > 0) setLoadError(errors.join(" "));
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, [user?.id]);

  useEffect(() => {
    if (!selectedReport) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedReport(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedReport]);

  // Real chronological scored sessions across quizzes + mock interviews
  const scoredSessions = useMemo(() => {
    const combined: Array<{
      id: string;
      kind: "quiz" | "interview";
      topic: string;
      score: number;
      created_at: string;
      quizScore: number | null;
      interviewScore: number | null;
    }> = [];

    quizzes.forEach((q) => {
      const pct = calculateQuizScore(q).percentage;
      combined.push({
        id: `q_${q.id}`,
        kind: "quiz",
        topic: q.topic || "General Quiz",
        score: pct,
        created_at: q.created_at,
        quizScore: pct,
        interviewScore: null,
      });
    });

    interviews.forEach((iv) => {
      const pct = Math.round(((iv.technical_score ?? 0) + (iv.communication_score ?? 0)) / 2);
      combined.push({
        id: `i_${iv.id}`,
        kind: "interview",
        topic: iv.topic || `${iv.mode || "Technical"} Interview`,
        score: pct,
        created_at: iv.created_at,
        quizScore: null,
        interviewScore: pct,
      });
    });

    return combined.sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
  }, [quizzes, interviews]);

  const meanQuizScore = useMemo(() => {
    if (quizzes.length === 0) return null;
    const totalPct = quizzes.reduce((acc, q) => acc + calculateQuizScore(q).percentage, 0);
    return Math.round(totalPct / quizzes.length);
  }, [quizzes]);

  const meanInterviewScore = useMemo(() => {
    if (interviews.length === 0) return null;
    const totalPct = interviews.reduce(
      (acc, iv) =>
        acc + Math.round(((iv.technical_score ?? 0) + (iv.communication_score ?? 0)) / 2),
      0
    );
    return Math.round(totalPct / interviews.length);
  }, [interviews]);

  const allActivities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [
      ...quizzes.map((q) => ({
        id: `quiz_${q.id}`,
        kind: "quiz" as const,
        created_at: q.created_at,
        data: q,
      })),
      ...interviews.map((iv) => ({
        id: `interview_${iv.id}`,
        kind: "interview" as const,
        created_at: iv.created_at,
        data: iv,
      })),
      ...projects.map((p) => ({
        id: `project_${p.id}`,
        kind: "project" as const,
        created_at: p.created_at,
        data: p,
      })),
      ...resumes.map((r) => ({
        id: `resume_${r.id}`,
        kind: "resume" as const,
        created_at: r.updated_at || r.created_at,
        data: r,
      })),
    ];

    return items.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [quizzes, interviews, projects, resumes]);

  const filteredActivities = useMemo(() => {
    if (filter === "all") return allActivities;
    return allActivities.filter((item) => item.kind === filter);
  }, [allActivities, filter]);

  const chartData = useMemo(() => {
    return scoredSessions.slice(-12).map((s, idx) => ({
      index: `#${idx + 1}`,
      date: formatShortDate(s.created_at),
      topic: s.topic,
      kindLabel: s.kind === "quiz" ? "Quiz" : "Mock Interview",
      quizScore: s.quizScore,
      interviewScore: s.interviewScore,
    }));
  }, [scoredSessions]);

  if (loading) {
    return <LoadingState label="Loading practice history and reports..." />;
  }

  const tabs: Array<{ id: HistoryFilter; label: string; count: number }> = [
    { id: "all", label: "All Activity", count: allActivities.length },
    { id: "quiz", label: "Quizzes", count: quizzes.length },
    { id: "interview", label: "Mock Interviews", count: interviews.length },
    { id: "project", label: "Project Analyses", count: projects.length },
    { id: "resume", label: "Resumes", count: resumes.length },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Progress & Archives"
        title="History & Analytics"
        description="Inspect honest score progression and reopen full reports from previous quizzes, mock interviews, project reviews, and resumes."
        right={
          <Btn variant="secondary" size="sm" onClick={loadAll}>
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Btn>
        }
      />

      {loadError && <InlineAlert type="warning" message={loadError} />}

      {/* Adaptive Score Analytics Section */}
      {scoredSessions.length === 0 ? (
        <Panel className="p-6" tone="linen">
          <EmptyState
            title="No scored sessions recorded yet"
            description="Complete a quiz or a mock interview to review reports and track real score progression here."
            action={
              <div className="flex flex-wrap gap-2 justify-center">
                <Btn variant="primary" size="sm" onClick={onStartQuiz}>
                  Start a Quiz
                </Btn>
                <Btn variant="secondary" size="sm" onClick={onStartInterview}>
                  Run Mock Interview
                </Btn>
              </div>
            }
          />
        </Panel>
      ) : scoredSessions.length === 1 ? (
        <Panel className="p-6 space-y-3" tone="linen">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Tag variant="neutral">Single-Result Snapshot</Tag>
                <span className="text-xs text-[#66635B]">
                  {formatDateTime(scoredSessions[0].created_at)}
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#24231F]">
                {scoredSessions[0].topic} (
                {scoredSessions[0].kind === "quiz" ? "Quiz" : "Mock Interview"})
              </h2>
              <p className="text-xs text-[#66635B]">
                Only 1 scored session is saved so far. Trend charts are shown once at least 3 sessions are completed.
              </p>
            </div>
            <ScoreRing score={scoredSessions[0].score} total={100} size="md" />
          </div>
        </Panel>
      ) : scoredSessions.length === 2 ? (
        (() => {
          const [first, second] = scoredSessions;
          const delta = second.score - first.score;
          return (
            <Panel className="p-6 space-y-4" tone="linen">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#24231F]">
                    Two-Session Comparison
                  </h2>
                  <p className="text-xs text-[#66635B]">
                    Complete 1 more scored session to unlock a multi-session trend chart.
                  </p>
                </div>
                <Tag variant={delta > 0 ? "success" : delta < 0 ? "warning" : "neutral"}>
                  Delta: {delta > 0 ? `+${delta}%` : `${delta}%`}
                </Tag>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Session 1", item: first },
                  { label: "Session 2 (Latest)", item: second },
                ].map(({ label, item }) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E5E0D8] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-[#8C887E]">
                        {label} · {formatShortDate(item.created_at)}
                      </span>
                      <p className="text-sm font-semibold text-[#24231F] truncate mt-0.5">
                        {item.topic}
                      </p>
                      <span className="text-xs text-[#66635B]">
                        {item.kind === "quiz" ? "Quiz" : "Mock Interview"}
                      </span>
                    </div>
                    <ScoreRing score={item.score} total={100} size="sm" />
                  </div>
                ))}
              </div>
            </Panel>
          );
        })()
      ) : (
        <Panel className="p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#D96B42]" />
                <h2 className="text-base font-semibold text-[#24231F]">
                  Score Progression ({scoredSessions.length} scored sessions)
                </h2>
              </div>
              <p className="text-xs text-[#66635B] mt-0.5">
                Showing up to the 12 most recent quizzes and mock interviews in chronological order.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-right">
              {meanQuizScore !== null && (
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#8C887E] block">
                    Avg Quiz ({quizzes.length})
                  </span>
                  <span className="text-base font-semibold text-[#D96B42] font-mono">
                    {meanQuizScore}%
                  </span>
                </div>
              )}
              {meanInterviewScore !== null && (
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#8C887E] block">
                    Avg Interview ({interviews.length})
                  </span>
                  <span className="text-base font-semibold text-[#24231F] font-mono">
                    {meanInterviewScore}%
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#E5E0D8" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#66635B", fontSize: 12 }}
                  axisLine={{ stroke: "#E5E0D8" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#66635B", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E0D8",
                    borderRadius: "10px",
                    color: "#24231F",
                    fontSize: "12px",
                  }}
                  formatter={(value: unknown, name: string) => [
                    `${value}%`,
                    name === "quizScore" ? "Quiz Score" : "Mock Interview",
                  ]}
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload;
                    return row ? `${row.topic} (${row.kindLabel} · ${row.date})` : "";
                  }}
                />
                <Legend
                  formatter={(value) =>
                    value === "quizScore" ? "Quiz Accuracy" : "Mock Interview Combined"
                  }
                  wrapperStyle={{ fontSize: "12px", color: "#66635B" }}
                />
                {quizzes.length > 0 && (
                  <Line
                    type="monotone"
                    dataKey="quizScore"
                    stroke="#D96B42"
                    strokeWidth={2.5}
                    connectNulls
                    dot={{ r: 4, fill: "#D96B42", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                  />
                )}
                {interviews.length > 0 && (
                  <Line
                    type="monotone"
                    dataKey="interviewScore"
                    stroke="#24231F"
                    strokeWidth={2}
                    connectNulls
                    dot={{ r: 4, fill: "#24231F", stroke: "#FFFFFF", strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      )}

      {/* Filter Bar + Activity Log */}
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Filter history records"
          className="flex flex-wrap gap-1.5 border-b border-[#E5E0D8] pb-3"
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#24231F] text-[#FFFFFF]"
                    : "bg-[#EFECE6] text-[#4A473F] hover:bg-[#E5E0D8]"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        {filteredActivities.length === 0 ? (
          <EmptyState
            title="Nothing matches this filter"
            description={
              filter === "project"
                ? "Project analyses you run in this browser appear here so you can reopen their briefings anytime."
                : "Try switching filters or complete a new session."
            }
          />
        ) : (
          <Panel className="divide-y divide-[#E5E0D8]">
            {filteredActivities.map((item) => {
              if (item.kind === "quiz") {
                const q = item.data;
                const summary = calculateQuizScore(q);
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F5] transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <BookOpen className="w-4 h-4 text-[#D96B42] shrink-0 mt-1" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-[#24231F] truncate">
                            {q.topic}
                          </span>
                          <Tag variant="neutral">{q.difficulty}</Tag>
                        </div>
                        <p className="text-xs text-[#66635B] mt-0.5">
                          Quiz · {summary.correct}/{summary.total} correct ({summary.percentage}%) ·{" "}
                          {formatDateTime(q.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Btn
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedReport({ kind: "quiz", data: q })}
                      >
                        Open Report
                      </Btn>
                    </div>
                  </div>
                );
              }

              if (item.kind === "interview") {
                const iv = item.data;
                const combined = Math.round(
                  ((iv.technical_score ?? 0) + (iv.communication_score ?? 0)) / 2
                );
                const turns = Array.isArray(iv.transcript) ? iv.transcript.length : 0;
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F5] transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Mic2 className="w-4 h-4 text-[#24231F] shrink-0 mt-1" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-[#24231F] truncate">
                            {iv.topic || "Mock Interview"}
                          </span>
                          <Tag variant="accent">{iv.mode}</Tag>
                        </div>
                        <p className="text-xs text-[#66635B] mt-0.5">
                          Mock Interview · {combined}% combined ({turns} Qs) ·{" "}
                          {formatDateTime(iv.created_at)}
                        </p>
                      </div>
                    </div>

                    <Btn
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedReport({ kind: "interview", data: iv })}
                      className="shrink-0"
                    >
                      Open Report
                    </Btn>
                  </div>
                );
              }

              if (item.kind === "project") {
                const p = item.data;
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F5] transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Code2 className="w-4 h-4 text-[#D96B42] shrink-0 mt-1" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-[#24231F] font-mono truncate">
                            {p.repoName}
                          </span>
                          <Tag variant="neutral">Browser archive</Tag>
                        </div>
                        <p className="text-xs text-[#66635B] mt-0.5 truncate">
                          {p.stack.slice(0, 4).join(", ") || "Repository briefing"} ·{" "}
                          {formatDateTime(p.created_at)}
                        </p>
                      </div>
                    </div>

                    <Btn
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenProject(p.analysis)}
                      className="shrink-0"
                    >
                      Open Briefing
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Btn>
                  </div>
                );
              }

              // Resume item
              const r = item.data;
              const name = r.form_data?.contactInfo?.fullName || r.generated_content?.contactInfo?.fullName || "Untitled Resume";
              return (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F5] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#66635B] shrink-0 mt-1" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#24231F] truncate">
                          {name}
                        </span>
                        <Tag variant="neutral">{r.template_id}</Tag>
                      </div>
                      <p className="text-xs text-[#66635B] mt-0.5">
                        Resume · Updated {formatDateTime(r.updated_at || r.created_at)}
                      </p>
                    </div>
                  </div>

                  <Btn
                    variant="secondary"
                    size="sm"
                    onClick={() => onOpenResume(r)}
                    className="shrink-0"
                  >
                    Edit Resume
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Btn>
                </div>
              );
            })}
          </Panel>
        )}
      </div>

      {/* Report Detail Drawer */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-[#24231F]/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Session report details"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedReport(null);
          }}
        >
          <div className="w-full max-w-2xl bg-[#FFFFFF] h-full overflow-y-auto border-l border-[#E5E0D8] p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D8] pb-4">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-[#D96B42]">
                  {selectedReport.kind === "quiz" ? "Quiz Report" : "Mock Interview Report"}
                </span>
                <h2 className="text-xl font-bold text-[#24231F] mt-0.5">
                  {selectedReport.kind === "quiz"
                    ? selectedReport.data.topic
                    : selectedReport.data.topic || `${selectedReport.data.mode} Interview`}
                </h2>
                <p className="text-xs text-[#66635B] mt-0.5">
                  {formatDateTime(selectedReport.data.created_at)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close report"
                onClick={() => setSelectedReport(null)}
                className="p-2 rounded-lg text-[#66635B] hover:text-[#24231F] hover:bg-[#EFECE6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedReport.kind === "quiz" ? (
              (() => {
                const quiz = selectedReport.data;
                const stats = calculateQuizScore(quiz);
                const list = Array.isArray(quiz.questions) ? quiz.questions : [];
                return (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]">
                      <div>
                        <p className="text-sm font-semibold text-[#24231F]">
                          Score: {stats.correct} / {stats.total} ({stats.percentage}%)
                        </p>
                        <p className="text-xs text-[#66635B]">
                          Difficulty: {quiz.difficulty}
                          {stats.unansweredCount > 0
                            ? ` · ${stats.unansweredCount} unanswered`
                            : ""}
                        </p>
                      </div>
                      <Btn
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setSelectedReport(null);
                          onPracticeAgain(quiz.topic, quiz.difficulty || "medium");
                        }}
                      >
                        Practice Topic Again
                      </Btn>
                    </div>

                    <div className="space-y-4">
                      {list.map((q, idx) => {
                        const isMcq =
                          q.type === "mcq" || (Array.isArray(q.options) && q.options.length > 0);
                        const selectedIdx = q.userAnswer?.selectedIndex;
                        const isCorrect =
                          isMcq &&
                          typeof selectedIdx === "number" &&
                          typeof q.correct === "number" &&
                          selectedIdx === q.correct;

                        return (
                          <Panel key={idx} className="p-4 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-mono text-[#8C887E]">Q{idx + 1}</span>
                              {isMcq ? (
                                isCorrect ? (
                                  <Tag variant="success">
                                    <CheckCircle2 className="w-3 h-3 mr-1 inline" />
                                    Correct
                                  </Tag>
                                ) : (
                                  <Tag variant="danger">
                                    <XCircle className="w-3 h-3 mr-1 inline" />
                                    Incorrect
                                  </Tag>
                                )
                              ) : (
                                <Tag variant="neutral">Text Answer</Tag>
                              )}
                            </div>

                            <p className="text-sm font-medium text-[#24231F]">{q.question}</p>

                            {isMcq && q.options ? (
                              <div className="space-y-1 text-xs">
                                {q.options.map((opt, optIdx) => {
                                  const isPicked = selectedIdx === optIdx;
                                  const isRight = q.correct === optIdx;
                                  return (
                                    <div
                                      key={optIdx}
                                      className={`px-3 py-1.5 rounded border ${
                                        isRight
                                          ? "bg-[#EEF6F1] border-[#1E6B43]/40 text-[#1E6B43] font-medium"
                                          : isPicked
                                            ? "bg-[#FCEEEE] border-[#B3261E]/40 text-[#B3261E]"
                                            : "bg-[#FAF8F5] border-[#E5E0D8] text-[#4A473F]"
                                      }`}
                                    >
                                      {opt}
                                      {isPicked && !isRight && " (Your pick)"}
                                      {isRight && " (Correct answer)"}
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="p-2.5 rounded bg-[#FAF8F5] border border-[#E5E0D8] text-xs text-[#24231F]">
                                Your answer: {q.userAnswer?.textAnswer || "No response provided"}
                              </div>
                            )}

                            {q.explanation && (
                              <p className="text-xs text-[#66635B] pt-1 leading-relaxed">
                                <span className="font-semibold text-[#24231F]">Explanation: </span>
                                {q.explanation}
                              </p>
                            )}
                          </Panel>
                        );
                      })}
                    </div>
                  </div>
                );
              })()
            ) : (
              (() => {
                const iv = selectedReport.data;
                const transcript = Array.isArray(iv.transcript) ? iv.transcript : [];
                return (
                  <div className="space-y-6">
                    <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] space-y-3">
                      <ScoreBar
                        label="Technical Depth"
                        value={iv.technical_score ?? 0}
                        tone="accent"
                      />
                      <ScoreBar
                        label="Communication Clarity"
                        value={iv.communication_score ?? 0}
                        tone="charcoal"
                      />
                    </div>

                    {transcript.length === 0 ? (
                      <p className="text-sm text-[#66635B]">
                        No per-question transcript entries saved for this session.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {transcript.map((entry, idx) => (
                          <Panel key={idx} className="p-4 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <Tag variant="neutral">Question {idx + 1}</Tag>
                              <span className="text-xs font-mono text-[#66635B]">
                                Tech {entry.technicalScore}% · Comm {entry.communicationScore}%
                              </span>
                            </div>

                            <p className="text-sm font-semibold text-[#24231F]">{entry.question}</p>

                            <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8]">
                              <span className="text-[11px] uppercase tracking-wider text-[#8C887E] block mb-1">
                                Your Answer
                              </span>
                              <p className="text-xs text-[#24231F] whitespace-pre-wrap leading-relaxed">
                                {entry.answer || "—"}
                              </p>
                            </div>

                            <InterviewFeedbackDetail feedback={entry.feedback} />

                            {(entry.betterAnswerOutline || entry.improvedAnswerOutline || entry.strongInterviewAnswer) && (
                              <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] text-xs text-[#24231F] space-y-1">
                                <span className="font-semibold text-[#D96B42] block">
                                  Reference Structure
                                </span>
                                <p className="leading-relaxed">
                                  {entry.strongInterviewAnswer ||
                                    entry.betterAnswerOutline ||
                                    entry.improvedAnswerOutline}
                                </p>
                              </div>
                            )}
                          </Panel>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </div>
  );
}
