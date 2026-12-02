import { useState, useEffect, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { analytics } from "../lib/analytics";
import { applyRouteSeoMeta, getSeoMetaByPath, getSeoMetaByScreen } from "../lib/seoRoutes";
import type { ResumeFormData } from "../types/resume";

import type {
  Screen,
  QuizQuestion,
  EvaluationResult,
  TranscriptEntry,
  ProjectAnalysis,
} from "./components/screens/types";
import { AppLayout } from "./components/screens/LayoutShell";
import { LandingScreen, AuthScreen } from "./components/screens/LandingAndAuth";
import { DashboardScreen } from "./components/screens/DashboardScreen";
import {
  QuizSelectScreen,
  QuizProgressScreen,
  QuizResultsScreen,
} from "./components/screens/QuizScreens";
import {
  InterviewSetupScreen,
  InterviewLiveScreen,
  InterviewFeedbackScreen,
  InterviewSummaryScreen,
} from "./components/screens/InterviewScreens";
import {
  ProjectUploadScreen,
  ProjectResultsScreen,
} from "./components/screens/ProjectScreens";
import { HistoryScreen } from "./components/screens/HistoryScreen";
import { ProfileScreen } from "./components/screens/ProfileAndSettingsScreen";
import {
  ProjectQuestionPracticeScreen,
  ProjectQuestionPracticeContext,
} from "./components/project/ProjectQuestionPracticeScreen";
import {
  ProjectPitchPracticeScreen,
  ProjectPitchPracticeContext,
} from "./components/project/ProjectPitchPracticeScreen";
import { ResumeHomeScreen, type SavedResumeRecord } from "./components/resume/ResumeHomeScreen";
import { ResumeReferenceUploadScreen } from "./components/resume/ResumeReferenceUploadScreen";
import { ResumeTemplateGalleryScreen } from "./components/resume/ResumeTemplateGalleryScreen";
import { ResumeEditorScreen } from "./components/resume/ResumeEditorScreen";
import { HelpScreen } from "./components/help/HelpScreen";
import { ResetPasswordScreen } from "./components/auth/ResetPasswordScreen";
import { OnboardingModal } from "./components/onboarding/OnboardingModal";
import { PrivacyPolicyModal } from "./components/legal/PrivacyPolicyModal";
import { TermsOfServiceModal } from "./components/legal/TermsOfServiceModal";
import { ContactModal } from "./components/legal/ContactModal";
import { ApiKeyRequiredModal } from "./components/settings/ApiKeyRequiredModal";
import {
  AiMockInterviewLanding,
  ResumeAnalyzerLanding,
  TechnicalPracticeLanding,
  ProjectDefenseLanding,
} from "./components/seo/SeoLandingScreens";
import { EmptyState, Btn } from "./components/design/Primitives";

const PROTECTED_SCREENS: Screen[] = [
  "dashboard",
  "quiz-select",
  "quiz-progress",
  "quiz-results",
  "interview-setup",
  "interview-live",
  "interview-feedback",
  "interview-summary",
  "project-upload",
  "project-results",
  "project-question-practice",
  "project-pitch-practice",
  "history",
  "profile",
  "settings",
  "resume-home",
  "resume-upload",
  "resume-gallery",
  "resume-editor",
];

function getInitialScreen(): Screen {
  if (typeof window === "undefined") return "landing";
  const hash = window.location.hash || "";
  const query = window.location.search || "";
  if (hash.includes("type=recovery") || query.includes("type=recovery")) {
    return "reset-password";
  }
  const seoMatch = getSeoMetaByPath(window.location.pathname);
  return seoMatch ? seoMatch.screen : "landing";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(getInitialScreen);
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authBannerMsg, setAuthBannerMsg] = useState<string | null>(null);

  // ── Shared quiz state ───────────────────────────────────────────────────────
  const [quizSession, setQuizSession] = useState<{
    topic: string;
    difficulty: string;
    questions: QuizQuestion[];
    userAnswers: Array<{ selectedIndex: number | null; textAnswer: string }>;
  } | null>(null);

  // ── Shared interview state ──────────────────────────────────────────────────
  const [interviewConfig, setInterviewConfig] = useState<{
    mode: "technical" | "hr" | "project" | "resume";
    topic: string;
    resumeText?: string;
    inputMode: "voice" | "text";
  }>({ mode: "technical", topic: "Java", inputMode: "voice" });

  const [interviewHistory, setInterviewHistory] = useState<
    Array<{ question: string; answer: string }>
  >([]);
  const [interviewTranscript, setInterviewTranscript] = useState<TranscriptEntry[]>([]);
  const [currentEvaluation, setCurrentEvaluation] = useState<EvaluationResult | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");

  // ── Shared project state ────────────────────────────────────────────────────
  const [projectResults, setProjectResults] = useState<ProjectAnalysis | null>(null);
  const [selectedProjectQuestion, setSelectedProjectQuestion] =
    useState<ProjectQuestionPracticeContext | null>(null);
  const [selectedProjectPitch, setSelectedProjectPitch] =
    useState<ProjectPitchPracticeContext | null>(null);

  // ── Cross-screen prefill state ──────────────────────────────────────────────
  const [prefilledQuizTopic, setPrefilledQuizTopic] = useState<string | null>(null);
  const [prefilledQuizDifficulty, setPrefilledQuizDifficulty] = useState<string | null>(null);
  const [prefilledInterviewMode, setPrefilledInterviewMode] = useState<
    "technical" | "hr" | "project" | "resume" | null
  >(null);
  const [prefilledInterviewTopic, setPrefilledInterviewTopic] = useState<string | null>(null);

  // ── Resume state ────────────────────────────────────────────────────────────
  const [selectedResume, setSelectedResume] = useState<SavedResumeRecord | null>(null);
  const [resumePrefillData, setResumePrefillData] = useState<ResumeFormData | null>(null);
  const [resumeToneNote, setResumeToneNote] = useState<string | null>(null);
  const [resumeTemplateId, setResumeTemplateId] = useState<"classic" | "modern" | "compact">(
    "modern"
  );
  const [resumeSourceMode, setResumeSourceMode] = useState<"reference_upload" | "from_scratch">(
    "from_scratch"
  );

  // ── Modal state ─────────────────────────────────────────────────────────────
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyRequiredMsg, setApiKeyRequiredMsg] = useState<string | null>(null);

  // Global API event listeners (session expired & strict BYOK enforcement)
  useEffect(() => {
    const handleSessionExpired = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: string }>).detail;
      supabase.auth.signOut().catch(() => {});
      setUser(null);
      setAuthBannerMsg(detail?.message ?? "Your session has expired. Please sign in again.");
      setScreen("auth");
    };

    const handleKeyRequired = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: string }>).detail;
      setApiKeyRequiredMsg(detail?.message ?? null);
      setShowApiKeyModal(true);
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);
    window.addEventListener("ai:key-required", handleKeyRequired);

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired);
      window.removeEventListener("ai:key-required", handleKeyRequired);
    };
  }, []);

  // Deep-link URL routing, password recovery, and Supabase session sync
  useEffect(() => {
    const path = window.location.pathname.toLowerCase().replace(/\/$/, "");
    if (path === "/ai-mock-interview") {
      setScreen("seo-mock-interview");
    } else if (path === "/resume-analyzer") {
      setScreen("seo-resume-analyzer");
    } else if (path === "/technical-interview-practice") {
      setScreen("seo-technical-practice");
    } else if (path === "/project-interview-preparation") {
      setScreen("seo-project-defense");
    } else if (path === "/privacy") {
      setShowPrivacyModal(true);
    } else if (path === "/terms") {
      setShowTermsModal(true);
    } else if (path === "/contact") {
      setShowContactModal(true);
    } else {
      analytics.track("landing_page_view");
    }

    const hash = window.location.hash || "";
    const query = window.location.search || "";
    if (hash.includes("type=recovery") || query.includes("type=recovery")) {
      setScreen("reset-password");
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setAuthChecked(true);

      if (currentUser) {
        const completed = localStorage.getItem(
          `interviewprep_onboarding_completed_${currentUser.id}`
        );
        if (!completed) {
          setShowOnboarding(true);
        }
        setScreen((prev) => (prev === "landing" || prev === "auth" ? "dashboard" : prev));
        if (window.location.hash || window.location.search) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const newUser = session?.user ?? null;
      setUser(newUser);
      if (!newUser) {
        setScreen((prev) => (PROTECTED_SCREENS.includes(prev) ? "landing" : prev));
      } else if (event === "PASSWORD_RECOVERY") {
        setScreen("reset-password");
      } else if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        setAuthBannerMsg(null);
        setScreen((prev) => (prev === "landing" || prev === "auth" ? "dashboard" : prev));
        const completed = localStorage.getItem(
          `interviewprep_onboarding_completed_${newUser.id}`
        );
        if (!completed) {
          setShowOnboarding(true);
        }
        if (window.location.hash || window.location.search) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    applyRouteSeoMeta(screen);
  }, [screen]);

  useEffect(() => {
    const handlePopState = () => {
      const seoMatch = getSeoMetaByPath(window.location.pathname);
      if (seoMatch) {
        setScreen(seoMatch.screen);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (s: Screen) => {
    if (PROTECTED_SCREENS.includes(s) && !user) {
      setScreen("auth");
      return;
    }
    if (s !== "auth") setAuthBannerMsg(null);
    const seoTarget = getSeoMetaByScreen(s);
    if (seoTarget && window.location.pathname !== seoTarget.path) {
      window.history.pushState({}, "", seoTarget.path);
    } else if (!seoTarget && window.location.pathname !== "/") {
      window.history.replaceState({}, document.title, "/");
    }
    setScreen(s);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-[#D96B42] animate-spin" />
      </div>
    );
  }

  // ── Quiz handlers ───────────────────────────────────────────────────────────
  const handleQuestionsReady = (
    questions: QuizQuestion[],
    topic: string,
    difficulty: string
  ) => {
    setQuizSession({
      topic,
      difficulty,
      questions,
      userAnswers: questions.map(() => ({ selectedIndex: null, textAnswer: "" })),
    });
    analytics.track("quiz_started", { topic, difficulty, count: questions.length });
  };

  const handleQuizAnswer = (
    index: number,
    selectedIndex: number | null,
    textAnswer: string
  ) => {
    setQuizSession((prev) => {
      if (!prev) return prev;
      const updated = [...prev.userAnswers];
      updated[index] = { selectedIndex, textAnswer };
      return { ...prev, userAnswers: updated };
    });
  };

  // ── Interview handlers ──────────────────────────────────────────────────────
  const handleInterviewStart = (
    mode: "technical" | "hr" | "project" | "resume",
    topic: string,
    resumeText?: string,
    inputMode: "voice" | "text" = "voice"
  ) => {
    setInterviewConfig({ mode, topic, resumeText, inputMode });
    setInterviewHistory([]);
    setInterviewTranscript([]);
    setCurrentEvaluation(null);
    setCurrentQuestion("");
    analytics.track("interview_started", { mode, topic, inputMode });
  };

  const handleAnswerSubmitted = (
    question: string,
    answer: string,
    evaluation: EvaluationResult
  ) => {
    setCurrentQuestion(question);
    setCurrentEvaluation(evaluation);
    setInterviewHistory((prev) => [...prev, { question, answer }]);
    setInterviewTranscript((prev) => [...prev, { question, answer, ...evaluation }]);
  };

  // ── Wrapped workspace helper ────────────────────────────────────────────────
  const withWorkspace = (activeScreen: Screen, content: ReactNode) => (
    <AppLayout screen={activeScreen} navigate={navigate} user={user}>
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8">{content}</div>
    </AppLayout>
  );

  const screens: Record<Screen, ReactNode> = {
    landing: (
      <LandingScreen
        navigate={navigate}
        onOpenPrivacy={() => setShowPrivacyModal(true)}
        onOpenTerms={() => setShowTermsModal(true)}
        onOpenContact={() => setShowContactModal(true)}
      />
    ),
    auth: <AuthScreen navigate={navigate} initialMessage={authBannerMsg} />,
    dashboard: (
      <DashboardScreen
        navigate={navigate}
        user={user}
        hasLastProject={Boolean(projectResults)}
        onPracticeTopic={(topic) => {
          setPrefilledQuizTopic(topic);
          setPrefilledQuizDifficulty(null);
          navigate("quiz-select");
        }}
      />
    ),
    "quiz-select": (
      <QuizSelectScreen
        navigate={navigate}
        user={user}
        initialTopic={prefilledQuizTopic}
        initialDifficulty={prefilledQuizDifficulty}
        onQuestionsReady={handleQuestionsReady}
      />
    ),
    "quiz-progress": (
      <QuizProgressScreen
        navigate={navigate}
        user={user}
        questions={quizSession?.questions ?? []}
        userAnswers={quizSession?.userAnswers ?? []}
        onAnswer={handleQuizAnswer}
      />
    ),
    "quiz-results": (
      <QuizResultsScreen
        navigate={navigate}
        user={user}
        questions={quizSession?.questions ?? []}
        userAnswers={quizSession?.userAnswers ?? []}
        topic={quizSession?.topic ?? "General"}
        difficulty={quizSession?.difficulty ?? "medium"}
        onPracticeInterview={(topic) => {
          setPrefilledInterviewMode("technical");
          setPrefilledInterviewTopic(topic);
          navigate("interview-setup");
        }}
      />
    ),
    "interview-setup": (
      <InterviewSetupScreen
        navigate={navigate}
        user={user}
        initialMode={prefilledInterviewMode ?? undefined}
        initialTopic={prefilledInterviewTopic ?? undefined}
        projectResults={projectResults}
        onStart={handleInterviewStart}
      />
    ),
    "interview-live": (
      <InterviewLiveScreen
        navigate={navigate}
        user={user}
        mode={interviewConfig.mode}
        topic={interviewConfig.topic}
        history={interviewHistory}
        resumeText={interviewConfig.resumeText}
        initialInputMode={interviewConfig.inputMode}
        onAnswerSubmitted={handleAnswerSubmitted}
      />
    ),
    "interview-feedback": (
      <InterviewFeedbackScreen
        navigate={navigate}
        user={user}
        question={currentQuestion}
        evaluation={currentEvaluation}
        questionNumber={interviewTranscript.length}
        onNextQuestion={() => navigate("interview-live")}
      />
    ),
    "interview-summary": (
      <InterviewSummaryScreen
        navigate={navigate}
        user={user}
        mode={interviewConfig.mode}
        topic={interviewConfig.topic}
        transcript={interviewTranscript}
      />
    ),
    "project-upload": withWorkspace(
      "project-upload",
      <ProjectUploadScreen
        navigate={navigate}
        user={user ? { id: user.id, email: user.email || "" } : undefined}
        onResults={(res) => setProjectResults(res)}
      />
    ),
    "project-results": withWorkspace(
      "project-results",
      <ProjectResultsScreen
        navigate={navigate}
        user={user ? { id: user.id, email: user.email || "" } : undefined}
        results={projectResults}
        onPracticeQuestion={(ctx) => {
          setSelectedProjectQuestion(ctx);
          navigate("project-question-practice");
        }}
        onPracticePitch={(ctx) => {
          setSelectedProjectPitch(ctx);
          navigate("project-pitch-practice");
        }}
        onStartProjectInterview={(proj) => {
          setProjectResults(proj);
          setPrefilledInterviewMode("project");
          setPrefilledInterviewTopic(proj.repoName || proj.sourceLabel || "Project Defense");
          navigate("interview-setup");
        }}
      />
    ),
    "project-question-practice": withWorkspace(
      "project-question-practice",
      selectedProjectQuestion ? (
        <ProjectQuestionPracticeScreen
          context={selectedProjectQuestion}
          onBack={() => navigate("project-results")}
        />
      ) : (
        <EmptyState
          title="No question selected"
          description="Select any verified question from a project analysis briefing to practice answering with code evidence."
          action={
            <Btn variant="primary" onClick={() => navigate("project-results")}>
              Return to Project Briefing
            </Btn>
          }
        />
      )
    ),
    "project-pitch-practice": withWorkspace(
      "project-pitch-practice",
      selectedProjectPitch ? (
        <ProjectPitchPracticeScreen
          context={selectedProjectPitch}
          onBack={() => navigate("project-results")}
        />
      ) : (
        <EmptyState
          title="No pitch context loaded"
          description="Open an analyzed project briefing to rehearse your timed 30s, 60s, or 2-minute elevator pitch."
          action={
            <Btn variant="primary" onClick={() => navigate("project-results")}>
              Return to Project Briefing
            </Btn>
          }
        />
      )
    ),
    history: withWorkspace(
      "history",
      <HistoryScreen
        navigate={navigate}
        user={user}
        onPracticeAgain={(topic, difficulty) => {
          setPrefilledQuizTopic(topic);
          setPrefilledQuizDifficulty(difficulty);
          navigate("quiz-select");
        }}
        onOpenResume={(resume) => {
          setSelectedResume(resume);
          setResumePrefillData(null);
          setResumeToneNote(null);
          setResumeTemplateId(
            (resume.template_id as "classic" | "modern" | "compact") || "modern"
          );
          setResumeSourceMode(
            (resume.source_mode as "reference_upload" | "from_scratch") || "from_scratch"
          );
          navigate("resume-editor");
        }}
        onOpenProject={(proj) => {
          setProjectResults(proj);
          navigate("project-results");
        }}
        onStartQuiz={() => navigate("quiz-select")}
        onStartInterview={() => navigate("interview-setup")}
      />
    ),
    profile: withWorkspace(
      "profile",
      <ProfileScreen
        navigate={navigate}
        user={user}
        initialTab="personal"
        onUserUpdated={(updated) => setUser(updated)}
        onPracticeTopic={(topic) => {
          setPrefilledQuizTopic(topic);
          setPrefilledQuizDifficulty(null);
          navigate("quiz-select");
        }}
        onOpenPrivacy={() => setShowPrivacyModal(true)}
        onOpenTerms={() => setShowTermsModal(true)}
      />
    ),
    settings: withWorkspace(
      "settings",
      <ProfileScreen
        navigate={navigate}
        user={user}
        initialTab="ai-provider"
        onUserUpdated={(updated) => setUser(updated)}
        onPracticeTopic={(topic) => {
          setPrefilledQuizTopic(topic);
          setPrefilledQuizDifficulty(null);
          navigate("quiz-select");
        }}
        onOpenPrivacy={() => setShowPrivacyModal(true)}
        onOpenTerms={() => setShowTermsModal(true)}
      />
    ),
    "resume-home": withWorkspace(
      "resume-home",
      <ResumeHomeScreen
        navigate={(s) => navigate(s as Screen)}
        onSelectResume={(resume) => {
          setSelectedResume(resume);
          setResumePrefillData(null);
          setResumeToneNote(null);
          setResumeTemplateId(
            (resume.template_id as "classic" | "modern" | "compact") || "modern"
          );
          setResumeSourceMode(
            (resume.source_mode as "reference_upload" | "from_scratch") || "from_scratch"
          );
          navigate("resume-editor");
        }}
        onStartScratch={() => {
          setSelectedResume(null);
          setResumePrefillData(null);
          setResumeToneNote(null);
          setResumeSourceMode("from_scratch");
          navigate("resume-gallery");
        }}
        onStartUpload={() => {
          setSelectedResume(null);
          setResumeSourceMode("reference_upload");
          navigate("resume-upload");
        }}
      />
    ),
    "resume-upload": withWorkspace(
      "resume-upload",
      <ResumeReferenceUploadScreen
        onProceed={({ prefillData, toneNote, templateId }) => {
          setSelectedResume(null);
          setResumePrefillData(prefillData);
          setResumeToneNote(toneNote);
          setResumeTemplateId(templateId);
          setResumeSourceMode("reference_upload");
          navigate("resume-editor");
        }}
        onChooseGallery={({ prefillData, toneNote }) => {
          setSelectedResume(null);
          setResumePrefillData(prefillData);
          setResumeToneNote(toneNote);
          setResumeSourceMode("reference_upload");
          navigate("resume-gallery");
        }}
        onCancel={() => navigate("resume-home")}
      />
    ),
    "resume-gallery": withWorkspace(
      "resume-gallery",
      <ResumeTemplateGalleryScreen
        onSelectTemplate={(tpl) => {
          setResumeTemplateId(tpl);
          navigate("resume-editor");
        }}
        onCancel={() => navigate(resumePrefillData ? "resume-upload" : "resume-home")}
      />
    ),
    "resume-editor": withWorkspace(
      "resume-editor",
      <ResumeEditorScreen
        initialResume={selectedResume ?? undefined}
        initialPrefillData={resumePrefillData ?? undefined}
        initialToneNote={resumeToneNote ?? undefined}
        initialTemplateId={resumeTemplateId}
        initialSourceMode={resumeSourceMode}
        onImportPdf={() => navigate("resume-upload")}
        onBack={() => navigate("resume-home")}
      />
    ),
    help: withWorkspace(
      "help",
      <HelpScreen
        onNavigate={(s) => navigate(s as Screen)}
        onOpenSettings={() => navigate("settings")}
      />
    ),
    "reset-password": (
      <ResetPasswordScreen
        onSuccess={() => navigate("dashboard")}
        onCancel={() => navigate("auth")}
      />
    ),
    "seo-mock-interview": (
      <AiMockInterviewLanding
        onStart={() => navigate(user ? "interview-setup" : "auth")}
        onHome={() => navigate("landing")}
        onNavigateScreen={(s) => navigate(s as Screen)}
      />
    ),
    "seo-resume-analyzer": (
      <ResumeAnalyzerLanding
        onStart={() => navigate(user ? "resume-home" : "auth")}
        onHome={() => navigate("landing")}
        onNavigateScreen={(s) => navigate(s as Screen)}
      />
    ),
    "seo-technical-practice": (
      <TechnicalPracticeLanding
        onStart={() => navigate(user ? "quiz-select" : "auth")}
        onHome={() => navigate("landing")}
        onNavigateScreen={(s) => navigate(s as Screen)}
      />
    ),
    "seo-project-defense": (
      <ProjectDefenseLanding
        onStart={() => navigate(user ? "project-upload" : "auth")}
        onHome={() => navigate("landing")}
        onNavigateScreen={(s) => navigate(s as Screen)}
      />
    ),
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#24231F]">
      {screens[screen]}

      {user && (
        <OnboardingModal
          isOpen={showOnboarding}
          onClose={() => {
            localStorage.setItem(`interviewprep_onboarding_completed_${user.id}`, "true");
            setShowOnboarding(false);
          }}
          onNavigate={(s) => {
            localStorage.setItem(`interviewprep_onboarding_completed_${user.id}`, "true");
            setShowOnboarding(false);
            navigate(s as Screen);
          }}
          onOpenSettings={() => {
            localStorage.setItem(`interviewprep_onboarding_completed_${user.id}`, "true");
            setShowOnboarding(false);
            navigate("settings");
          }}
        />
      )}

      <PrivacyPolicyModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
      <TermsOfServiceModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />
      <ContactModal
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        onOpenHelp={() => {
          setShowContactModal(false);
          navigate("help");
        }}
      />
      <ApiKeyRequiredModal
        isOpen={showApiKeyModal}
        message={apiKeyRequiredMsg}
        onClose={() => setShowApiKeyModal(false)}
        onOpenSettings={() => {
          setShowApiKeyModal(false);
          navigate("settings");
        }}
      />
    </div>
  );
}
