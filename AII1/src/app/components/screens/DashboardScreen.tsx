import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import {
  ArrowRight,
  Key,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Mic2,
  Code2,
  FileText,
  Flame,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { apiFetch } from "../../../lib/api";
import { calculateQuizScore } from "../../../lib/scoring";
import { useCandidateIntelligence } from "../candidate/useCandidateIntelligence";
import { CandidateIntelligence } from "../candidate/CandidateIntelligence";
import { AppLayout } from "./LayoutShell";
import type { Screen } from "./types";
import { Panel, Btn, Tag, ScoreBar, EmptyState, LoadingState } from "../design/Primitives";

export function DashboardScreen({
  navigate,
  user,
  onPracticeTopic,
  hasLastProject,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  onPracticeTopic: (topic: string) => void;
  hasLastProject?: boolean;
}) {
  const [stats, setStats] = useState({
    totalSessions: 0,
    questionsPracticed: 0,
    avgQuizScore: null as number | null,
    interviewsDone: 0,
    confirmedTopics: 0,
    distinctTopicsCount: 0,
    streak: 0,
  });
  const [weakTopics, setWeakTopics] = useState<Array<{ topic: string; attempts: number; accuracy: number }>>([]);
  const [recentActivity, setRecentActivity] = useState<
    Array<{ label: string; topic: string; score: number; date: string; type: "quiz" | "interview" }>
  >([]);
  const [hasValidKey, setHasValidKey] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const candidateIntel = useCandidateIntelligence();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;

        // Check BYOK provider configuration silently (never blocks dashboard)
        apiFetch<{ providers: Array<{ provider: string; status: string }> }>("/api/ai/providers")
          .then((res) => {
            const gemini = res.providers?.find((p) => p.provider === "gemini");
            setHasValidKey(Boolean(gemini && gemini.status === "valid"));
          })
          .catch(() => setHasValidKey(null));

        const [quizRes, interviewRes] = await Promise.all([
          supabase
            .from("quiz_attempts")
            .select("id, topic, difficulty, score, total, questions, created_at")
            .order("created_at", { ascending: false }),
          supabase
            .from("interview_sessions")
            .select("id, mode, topic, technical_score, communication_score, transcript, created_at")
            .order("created_at", { ascending: false }),
        ]);

        const quizzes = quizRes.data ?? [];
        const interviews = interviewRes.data ?? [];

        let qCount = 0;
        quizzes.forEach((q) => {
          qCount += calculateQuizScore(q).total;
        });
        interviews.forEach((i) => {
          const tList = Array.isArray(i.transcript) ? i.transcript : [];
          qCount += tList.length || 1;
        });

        let quizScoresSum = 0;
        quizzes.forEach((q) => {
          quizScoresSum += calculateQuizScore(q).percentage;
        });
        const avgQuizScore = quizzes.length > 0 ? Math.round(quizScoresSum / quizzes.length) : null;

        // Topic map across quizzes + interviews (count attempts honestly)
        const topicScoresMap: Record<string, number[]> = {};
        quizzes.forEach((q) => {
          const t = q.topic ?? "General";
          if (!topicScoresMap[t]) topicScoresMap[t] = [];
          topicScoresMap[t].push(calculateQuizScore(q).percentage);
        });
        interviews.forEach((i) => {
          const t = i.topic ?? "General";
          const pct = Math.round(((i.technical_score ?? 0) + (i.communication_score ?? 0)) / 2);
          if (!topicScoresMap[t]) topicScoresMap[t] = [];
          topicScoresMap[t].push(pct);
        });

        const topicSummaries = Object.entries(topicScoresMap).map(([t, scores]) => ({
          topic: t,
          attempts: scores.length,
          avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
        }));

        // Mastery rule: NEVER count a single quiz as topic mastery — require >= 2 sessions at >= 80%
        const confirmedTopics = topicSummaries.filter((t) => t.attempts >= 2 && t.avg >= 80).length;

        const weakList = topicSummaries
          .filter((t) => t.avg < 70)
          .sort((a, b) => a.avg - b.avg)
          .slice(0, 4)
          .map((t) => ({
            topic: t.topic,
            attempts: t.attempts,
            accuracy: t.avg,
          }));

        // Streak in local calendar days
        const toLocalDateStr = (d: string | Date) => {
          const date = typeof d === "string" ? new Date(d) : d;
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
            date.getDate()
          ).padStart(2, "0")}`;
        };

        const datesSet = new Set<string>();
        [...quizzes, ...interviews].forEach((item) => {
          if (item.created_at) datesSet.add(toLocalDateStr(item.created_at));
        });

        let streak = 0;
        const now = new Date();
        const todayStr = toLocalDateStr(now);
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        const yesterdayStr = toLocalDateStr(yesterday);

        const startDate = datesSet.has(todayStr) ? now : datesSet.has(yesterdayStr) ? yesterday : null;
        if (startDate) {
          for (let d = 0; d < 365; d++) {
            const check = new Date(startDate);
            check.setDate(startDate.getDate() - d);
            if (datesSet.has(toLocalDateStr(check))) streak++;
            else break;
          }
        }

        const quizItems = quizzes.map((q) => ({
          label: `${q.topic ?? "CS"} Quiz`,
          topic: q.topic ?? "General",
          score: calculateQuizScore(q).percentage,
          dateRaw: new Date(q.created_at),
          date: new Date(q.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          type: "quiz" as const,
        }));

        const interviewItems = interviews.map((i) => {
          const modeLabel = i.mode ? i.mode.charAt(0).toUpperCase() + i.mode.slice(1) : "Mock";
          return {
            label: `${modeLabel} — ${i.topic ?? "Session"}`,
            topic: i.topic ?? "General",
            score: Math.round(((i.technical_score ?? 0) + (i.communication_score ?? 0)) / 2),
            dateRaw: new Date(i.created_at),
            date: new Date(i.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            type: "interview" as const,
          };
        });

        const combined = [...quizItems, ...interviewItems]
          .sort((a, b) => b.dateRaw.getTime() - a.dateRaw.getTime())
          .slice(0, 5);

        setStats({
          totalSessions: quizzes.length + interviews.length,
          questionsPracticed: qCount,
          avgQuizScore,
          interviewsDone: interviews.length,
          confirmedTopics,
          distinctTopicsCount: topicSummaries.length,
          streak,
        });
        setWeakTopics(weakList);
        setRecentActivity(combined);
      } catch (err) {
        console.error("[dashboard]", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const displayName =
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.user_metadata?.name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Engineer";
  const targetRole = user?.user_metadata?.target_role;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // Determine genuine Next Recommended Action
  const nextRecommendation = (() => {
    if (hasValidKey === false) {
      return {
        eyebrow: "Setup Required",
        title: "Connect your Gemini API key",
        description: "Configure your free Google AI Studio key to unlock quizzes, mock interviews, and project defense.",
        cta: "Add API Key",
        action: () => navigate("settings"),
      };
    }
    if (candidateIntel.unresolvedMisconceptions.length > 0) {
      const topMc = candidateIntel.unresolvedMisconceptions[0];
      return {
        eyebrow: "Focus Recommendation",
        title: `Review misconception in ${topMc.competency}`,
        description: `Clarify "${topMc.incorrect_belief.slice(0, 90)}" and reinforce with a practice check.`,
        cta: "Review Concepts",
        action: () => navigate("profile"),
      };
    }
    if (weakTopics.length > 0) {
      const topWeak = weakTopics[0];
      return {
        eyebrow: "Targeted Drill",
        title: `Strengthen ${topWeak.topic} (${topWeak.accuracy}%)`,
        description: `Your lowest recent average is in ${topWeak.topic}. A focused quiz or interview can raise confidence here.`,
        cta: `Practice ${topWeak.topic}`,
        action: () => onPracticeTopic(topWeak.topic),
      };
    }
    if (stats.totalSessions === 0) {
      return {
        eyebrow: "Start Here",
        title: "Take a baseline quiz or mock round",
        description: "Complete your first session to start tracking topic accuracy, weak concepts, and interview readiness.",
        cta: "Pick a Quiz Topic",
        action: () => navigate("quiz-select"),
      };
    }
    if (!hasLastProject) {
      return {
        eyebrow: "Next Milestone",
        title: "Analyze a real project repository",
        description: "Upload a ZIP archive or GitHub link to practice code-grounded interview defense questions.",
        cta: "Analyze Project",
        action: () => navigate("project-upload"),
      };
    }
    return {
      eyebrow: "Continue Practice",
      title: "Run a mock interview round",
      description: "Put your fundamentals to the test with real-time evaluation in Technical, HR, Resume, or Project mode.",
      cta: "Open Interview Room",
      action: () => navigate("interview-setup"),
    };
  })();

  return (
    <AppLayout screen="dashboard" navigate={navigate} streak={stats.streak} user={user}>
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Top Greeting & Today Summary Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E0D8]">
          <div>
            <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold mb-1">
              Workspace {targetRole ? `· ${String(targetRole).replace("_", " ")}` : ""}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#24231F]">
              {greeting}, {displayName}
            </h1>
            <p className="text-sm text-[#66635B] mt-1">
              Pick up where you left off or focus on one domain today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasValidKey === false ? (
              <button
                onClick={() => navigate("settings")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FDF6EA] border border-[#EAD6B0] text-xs font-semibold text-[#9A5B13] hover:border-[#D96B42] cursor-pointer transition-colors"
              >
                <Key className="w-3.5 h-3.5" /> API Key Needed
              </button>
            ) : hasValidKey === true ? (
              <Tag variant="success">
                <CheckCircle2 className="w-3 h-3" /> Gemini Key Ready
              </Tag>
            ) : null}

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E0D8] text-xs font-medium text-[#24231F]">
              <Flame className={`w-3.5 h-3.5 ${stats.streak > 0 ? "text-[#D96B42]" : "text-[#8C887E]"}`} />
              <span>{stats.streak > 0 ? `${stats.streak}-day streak` : "No active streak yet"}</span>
            </div>
          </div>
        </div>

        {/* Hero Focus Row: Next Recommended Step + Compact Workspace Totals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Panel className="lg:col-span-7 p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider font-semibold text-[#D96B42]">
                {nextRecommendation.eyebrow}
              </span>
              <h2 className="text-xl font-bold text-[#24231F]">{nextRecommendation.title}</h2>
              <p className="text-sm text-[#66635B] leading-relaxed">{nextRecommendation.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Btn variant="primary" onClick={nextRecommendation.action}>
                {nextRecommendation.cta} <ArrowRight className="w-4 h-4" />
              </Btn>
              {recentActivity.length > 0 && (
                <Btn variant="secondary" onClick={() => navigate("history")}>
                  Review Last Session
                </Btn>
              )}
            </div>
          </Panel>

          {/* Compact Real Metrics (no inflated 4-card hero, honest counts) */}
          <Panel tone="linen" className="lg:col-span-5 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E0D8]">
              <h2 className="text-sm font-bold text-[#24231F]">Practice Summary</h2>
              <button
                onClick={() => navigate("history")}
                className="text-xs font-semibold text-[#D96B42] hover:underline cursor-pointer"
              >
                Full analytics →
              </button>
            </div>

            {loading ? (
              <LoadingState label="Checking activity..." />
            ) : (
              <dl className="grid grid-cols-2 gap-4 pt-4">
                <div>
                  <dt className="text-xs text-[#66635B]">Questions Answered</dt>
                  <dd className="text-xl font-bold font-['JetBrains_Mono'] text-[#24231F] mt-0.5">
                    {stats.questionsPracticed}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#66635B]">Avg Quiz Score</dt>
                  <dd className="text-xl font-bold font-['JetBrains_Mono'] text-[#24231F] mt-0.5">
                    {stats.avgQuizScore !== null ? `${stats.avgQuizScore}%` : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#66635B]">Mock Interviews</dt>
                  <dd className="text-xl font-bold font-['JetBrains_Mono'] text-[#24231F] mt-0.5">
                    {stats.interviewsDone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#66635B]" title="Requires 2+ completed sessions scoring at least 80%">
                    Strong Subjects (2+ runs)
                  </dt>
                  <dd className="text-xl font-bold font-['JetBrains_Mono'] text-[#24231F] mt-0.5">
                    {stats.distinctTopicsCount > 0
                      ? `${stats.confirmedTopics}/${stats.distinctTopicsCount}`
                      : "—"}
                  </dd>
                </div>
              </dl>
            )}
          </Panel>
        </div>

        {/* Workspace Split: Left = Weak Topics & Practice Tools | Right = Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Weak Topics */}
            <Panel className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E0D8]">
                <div>
                  <h2 className="text-base font-bold text-[#24231F]">Weak Areas to Revisit</h2>
                  <p className="text-xs text-[#66635B]">Subjects scoring below 70% across your quizzes and interviews</p>
                </div>
                <AlertCircle className="w-4 h-4 text-[#9A5B13]" />
              </div>

              {loading ? (
                <LoadingState label="Loading topics..." />
              ) : weakTopics.length === 0 ? (
                stats.totalSessions === 0 ? (
                  <EmptyState
                    title="No practice history yet"
                    description="Complete quizzes or mock interviews to see any subjects where targeted revision will help most."
                  />
                ) : (
                  <div className="p-4 rounded-lg bg-[#EEF6F1] border border-[#C5DEC9] text-xs text-[#185636] flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>No evaluated subjects below 70% right now. Try increasing difficulty or starting an interview round.</span>
                  </div>
                )
              ) : (
                <div className="divide-y divide-[#EFECE6]">
                  {weakTopics.map(({ topic, attempts, accuracy }) => (
                    <div key={topic} className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#24231F]">{topic}</span>
                          <span className="text-[11px] text-[#66635B]">
                            ({attempts} session{attempts === 1 ? "" : "s"})
                          </span>
                        </div>
                        <div className="max-w-xs">
                          <ScoreBar label="Average accuracy" value={accuracy} tone="danger" />
                        </div>
                      </div>
                      <Btn variant="secondary" size="sm" onClick={() => onPracticeTopic(topic)}>
                        Practice {topic}
                      </Btn>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            {/* Direct Tools Navigation List */}
            <Panel className="p-6 space-y-4">
              <h2 className="text-base font-bold text-[#24231F] pb-3 border-b border-[#E5E0D8]">
                Today's Practice Modules
              </h2>
              <div className="divide-y divide-[#EFECE6]">
                {[
                  {
                    icon: BookOpen,
                    title: "Topic Quiz or Lecture Notes",
                    desc: "Targeted MCQs across 20 subjects or custom PDF notes.",
                    cta: "Select topic",
                    target: "quiz-select" as Screen,
                  },
                  {
                    icon: Mic2,
                    title: "Live Mock Interview",
                    desc: "Voice or text session in Technical, HR, Resume, or Project mode.",
                    cta: "Configure round",
                    target: "interview-setup" as Screen,
                  },
                  {
                    icon: Code2,
                    title: "Project Code Analyzer",
                    desc: "Review repo architecture, potential risks, and defense prompts.",
                    cta: "Upload ZIP / URL",
                    target: "project-upload" as Screen,
                  },
                  {
                    icon: FileText,
                    title: "Resume Studio",
                    desc: "Edit sections, run readability checks, and export single-column PDF.",
                    cta: "Open studio",
                    target: "resume-home" as Screen,
                  },
                ].map(({ icon: Icon, title, desc, cta, target }) => (
                  <button
                    key={title}
                    onClick={() => navigate(target)}
                    className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 text-left hover:bg-[#FAF8F5] px-2 -mx-2 rounded-lg transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Icon className="w-4 h-4 text-[#D96B42] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#24231F] group-hover:text-[#D96B42] transition-colors">
                          {title}
                        </p>
                        <p className="text-xs text-[#66635B] truncate">{desc}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#4A473F] group-hover:text-[#24231F] shrink-0">
                      {cta} →
                    </span>
                  </button>
                ))}
              </div>
            </Panel>
          </div>

          {/* Right: Recent Activity */}
          <div className="lg:col-span-5">
            <Panel className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E0D8]">
                <h2 className="text-base font-bold text-[#24231F]">Recent Activity</h2>
                <button
                  onClick={() => navigate("history")}
                  className="text-xs font-semibold text-[#66635B] hover:text-[#24231F] cursor-pointer"
                >
                  View all →
                </button>
              </div>

              {loading ? (
                <LoadingState label="Loading sessions..." />
              ) : recentActivity.length === 0 ? (
                <EmptyState
                  title="No completed sessions yet"
                  description="Your recent quizzes and interview simulations will appear here."
                  action={
                    <Btn variant="primary" size="sm" onClick={() => navigate("quiz-select")}>
                      Start First Quiz
                    </Btn>
                  }
                />
              ) : (
                <div className="divide-y divide-[#EFECE6]">
                  {recentActivity.map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#24231F] truncate">{item.label}</p>
                        <p className="text-xs text-[#66635B]">
                          {item.type === "quiz" ? "Quiz" : "Interview"} · {item.date}
                        </p>
                      </div>
                      <Tag
                        variant={
                          item.score >= 80 ? "success" : item.score >= 60 ? "warning" : "danger"
                        }
                        className="font-['JetBrains_Mono']"
                      >
                        {item.score}%
                      </Tag>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>

        {/* Connected Skill Readiness Panel */}
        <CandidateIntelligence
          competencyScores={candidateIntel.competencyScores}
          unresolvedMisconceptions={candidateIntel.unresolvedMisconceptions}
          loading={candidateIntel.loading}
          error={candidateIntel.error}
          onReviewMisconceptions={() => navigate("profile")}
          onPracticeTopic={(t) => onPracticeTopic(t)}
        />
      </div>
    </AppLayout>
  );
}
