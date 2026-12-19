import { defaultVoice, interviewerPrompt, type InterviewerVoice } from "../../interviewerVoice";
import { useState, useEffect, useRef } from "react";
import type { User } from "@supabase/supabase-js";
import {
  Mic2,
  FileText,
  Code2,
  MessageSquare,
  Brain,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  Clock,
  Send,
  Loader2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Search,
  Play,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { TOPIC_REGISTRY } from "../../../lib/topicRegistry";
import type { SavedResumeRecord } from "../resume/ResumeHomeScreen";
import { AppLayout } from "./LayoutShell";
import type {
  Screen,
  EvaluationResult,
  TranscriptEntry,
  ProjectAnalysis,
  TechnicalFeedbackObject,
} from "./types";
import {
  SectionHeader,
  Panel,
  Btn,
  Tag,
  ScoreBar,
  InlineAlert,
  FIELD_CLASS,
} from "../design/Primitives";

function formatProjectContextText(proj: ProjectAnalysis): string {
  const parts = [`Project: ${proj.repoName || proj.sourceLabel || "Uploaded Repository"}`];
  parts.push(`Summary: ${proj.summary}`);
  if (proj.stack?.length) parts.push(`Stack: ${proj.stack.join(", ")}`);
  if (proj.knowledgeModel?.primaryPattern) parts.push(`Pattern: ${proj.knowledgeModel.primaryPattern}`);
  if (proj.importantFiles?.length) {
    parts.push(`Key Files: ${proj.importantFiles.map((f) => `${f.file} (${f.role})`).join("; ")}`);
  }
  if (proj.mainDataFlow?.length) {
    parts.push(`Data Flow: ${proj.mainDataFlow.join(" -> ")}`);
  }
  return parts.join("\n");
}

export function InterviewSetupScreen({
  navigate,
  user,
  onStart,
  initialMode,
  initialTopic,
  projectResults,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  onStart: (
    mode: "technical" | "hr" | "project" | "resume",
    topic: string,
    contextText: string | undefined,
    inputMode: "voice" | "text",
    voice: InterviewerVoice
  ) => void;
  initialMode?: "technical" | "hr" | "project" | "resume";
  initialTopic?: string;
  projectResults?: ProjectAnalysis | null;
}) {
  const defaultInputMode =
    user?.user_metadata?.preferred_response_mode === "text" ? "text" : "voice";

  const [mode, setMode] = useState<"technical" | "hr" | "project" | "resume">(
    initialMode || "technical"
  );
  const [topic, setTopic] = useState<string>(initialTopic || "Java");
  const [inputMode, setInputMode] = useState<"voice" | "text">(defaultInputMode);
  const [voice, setVoice] = useState(defaultVoice);
  const [previewMessage, setPreviewMessage] = useState("");
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => window.speechSynthesis?.cancel();
  }, [inputMode, voice.locale, voice.rate]);

  const previewVoice = () => {
    const sample = interviewerPrompt("Tell me about a project you worked on. How did you test your API?", voice);
    if (!sample) {
      setPreviewMessage("Voice playback is unavailable in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    setPreviewMessage(sample.voice?.name ?? "Using your device's available voice.");
    sample.onerror = e => {
      if (e.error !== "canceled" && e.error !== "interrupted") setPreviewMessage("Could not play this voice. Try another option.");
    };
    window.speechSynthesis.speak(sample);
  };
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedResumes, setSavedResumes] = useState<SavedResumeRecord[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [customResumeText, setCustomResumeText] = useState("");
  const [resumeSource, setResumeSource] = useState<"saved" | "paste">("saved");

  useEffect(() => {
    if (initialTopic) setTopic(initialTopic);
    if (initialMode) setMode(initialMode);
  }, [initialTopic, initialMode]);

  useEffect(() => {
    setLoadingResumes(true);
    apiFetch<{ resumes: SavedResumeRecord[] }>("/api/resume/list")
      .then((res) => {
        if (res.resumes && res.resumes.length > 0) {
          setSavedResumes(res.resumes);
          setSelectedResumeId(res.resumes[0].id);
        } else {
          setResumeSource("paste");
        }
      })
      .catch(() => {})
      .finally(() => setLoadingResumes(false));
  }, []);

  const categories = [
    "All",
    "Programming",
    "Web Development",
    "Backend / Java",
    "Databases",
    "CS Fundamentals",
    "DevOps",
    "Security",
  ];

  const filteredTopics = TOPIC_REGISTRY.filter((t) => {
    const matchesCategory = selectedCategory === "All" || t.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    return (
      matchesCategory &&
      (!q || t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
    );
  });

  const getResolvedResumeText = (): string => {
    if (resumeSource === "paste") return customResumeText.trim();
    const sel = savedResumes.find((r) => r.id === selectedResumeId);
    const p = sel?.form_data || sel?.generated_content;
    if (!p) return customResumeText.trim();
    const parts: string[] = [];
    if (p.contactInfo?.fullName) parts.push(`Candidate: ${p.contactInfo.fullName}`);
    if (p.summary) parts.push(`Summary: ${p.summary}`);
    if (p.experience?.length) {
      parts.push(
        "Experience:\n" +
          p.experience
            .map(
              (e) =>
                `- ${e.title} at ${e.company} (${e.startDate} - ${e.endDate}): ${
                  Array.isArray(e.bullets) ? e.bullets.join("; ") : e.bullets
                }`
            )
            .join("\n")
      );
    }
    if (p.projects?.length) {
      parts.push(
        "Projects:\n" +
          p.projects
            .map(
              (pr) =>
                `- ${pr.name} [${pr.techStack}]: ${
                  Array.isArray(pr.bullets) ? pr.bullets.join("; ") : pr.bullets
                }`
            )
            .join("\n")
      );
    }
    if (p.skills?.length) parts.push(`Skills: ${p.skills.join(", ")}`);
    return parts.join("\n\n");
  };

  const canStartResume =
    mode !== "resume" ||
    (resumeSource === "paste" ? Boolean(customResumeText.trim()) : Boolean(selectedResumeId && getResolvedResumeText()));

  const canStartProject = mode !== "project" || Boolean(projectResults);

  const handleStart = () => {
    const settings = { ...voice, autoListen: voice.autoListen && inputMode === "voice" };
    if (mode === "resume") {
      const text = getResolvedResumeText();
      const sel = savedResumes.find((r) => r.id === selectedResumeId);
      const label =
        (sel?.form_data?.contactInfo?.fullName || sel?.generated_content?.contactInfo?.fullName)
          ? `${sel?.form_data?.contactInfo?.fullName || sel?.generated_content?.contactInfo?.fullName}'s Resume`
          : "Resume Deep-Dive";
      onStart("resume", label, text, inputMode, settings);
    } else if (mode === "project" && projectResults) {
      onStart(
        "project",
        projectResults.repoName || "Analyzed Repository",
        formatProjectContextText(projectResults),
        inputMode, settings
      );
    } else if (mode === "hr") {
      onStart("hr", "Behavioral & STAR", undefined, inputMode, settings);
    } else {
      onStart("technical", topic, undefined, inputMode, settings);
    }
    navigate("interview-live");
  };

  return (
    <AppLayout screen="interview-setup" navigate={navigate} user={user}>
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <SectionHeader
          eyebrow="Mock Interview Room"
          title="Configure Your Interview Round"
          description="Select an interview format, target focus, and response mode (voice dictation or clean text conversation)."
        />

        {/* Step 1: 4 Modes */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#66635B]">
            1. Interview Format
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                id: "technical" as const,
                icon: Brain,
                label: "Technical",
                desc: "CS concepts, language internals, architecture & trade-offs.",
              },
              {
                id: "hr" as const,
                icon: MessageSquare,
                label: "HR & Behavioral",
                desc: "STAR structure, ownership framing & collaboration stories.",
              },
              {
                id: "resume" as const,
                icon: FileText,
                label: "Resume Deep-Dive",
                desc: "Challenging questions grounded in your saved or pasted resume.",
              },
              {
                id: "project" as const,
                icon: Code2,
                label: "Project-Based",
                desc: "Live walkthrough defending architecture from your analyzed repo.",
              },
            ].map(({ id, icon: Icon, label, desc }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  onClick={() => setMode(id)}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                    active
                      ? "border-[#D96B42] bg-white ring-1 ring-[#D96B42]"
                      : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#C0BAAF]"
                  }`}
                >
                  <div>
                    <Icon className={`w-4 h-4 mb-2 ${active ? "text-[#D96B42]" : "text-[#66635B]"}`} />
                    <p className="font-bold text-sm text-[#24231F]">{label}</p>
                  </div>
                  <p className="text-xs text-[#66635B] leading-relaxed">{desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Mode-Specific Focus */}
        {mode === "technical" && (
          <Panel className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label htmlFor="interview-topic-filter" className="text-sm font-bold text-[#24231F]">
                2. Select Subject ({TOPIC_REGISTRY.length} available)
              </label>
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#8C887E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="interview-topic-filter"
                  type="text"
                  placeholder="Search subjects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`${FIELD_CLASS} pl-8 py-1.5 text-xs`}
                />
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? "bg-[#24231F] text-[#F4F1EA]"
                      : "bg-[#EFECE6] text-[#4A473F] hover:bg-[#E5E0D8]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#EFECE6] max-h-64 overflow-y-auto pr-1">
              {filteredTopics.map((t) => {
                const isSelected = topic === t.name;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTopic(t.name)}
                    className={`w-full py-2.5 px-3 text-left flex items-center justify-between gap-3 rounded-lg transition-colors cursor-pointer ${
                      isSelected ? "bg-[#FDF3EF]" : "hover:bg-[#FAF8F5]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className={`text-sm font-semibold ${isSelected ? "text-[#B84E28]" : "text-[#24231F]"}`}>
                        {t.name}
                      </span>
                      <span className="text-xs text-[#66635B] ml-2">{t.category}</span>
                      <p className="text-xs text-[#66635B] truncate">{t.description}</p>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-[#D96B42] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </Panel>
        )}

        {mode === "hr" && (
          <InlineAlert
            type="info"
            title="HR & Behavioral Evaluation"
            message="Questions focus on conflict resolution, team communication, ownership, and failure recovery. Your response is evaluated on STAR structure (Situation, Task, Action, Result), concrete ownership ('I' vs 'we'), specificity, and spoken filler words."
          />
        )}

        {mode === "resume" && (
          <Panel className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#24231F]">2. Resume Context</h2>
                <p className="text-xs text-[#66635B]">
                  Questions will verify technologies and achievements listed on your resume.
                </p>
              </div>
              <div className="flex bg-[#EFECE6] p-1 rounded-lg border border-[#E5E0D8] text-xs">
                <button
                  onClick={() => setResumeSource("saved")}
                  className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                    resumeSource === "saved" ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B]"
                  }`}
                >
                  Saved ({savedResumes.length})
                </button>
                <button
                  onClick={() => setResumeSource("paste")}
                  className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                    resumeSource === "paste" ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B]"
                  }`}
                >
                  Paste Resume Text
                </button>
              </div>
            </div>

            {resumeSource === "saved" ? (
              loadingResumes ? (
                <p className="text-xs text-[#66635B] py-4">Loading saved resumes...</p>
              ) : savedResumes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedResumes.map((r) => {
                    const data = r.form_data || r.generated_content;
                    const isSelected = selectedResumeId === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => setSelectedResumeId(r.id)}
                        className={`p-4 rounded-lg border text-left cursor-pointer transition-colors ${
                          isSelected
                            ? "border-[#D96B42] bg-[#FDF3EF]"
                            : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#C0BAAF]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-sm text-[#24231F]">
                            {data?.contactInfo?.fullName || `Resume (${r.template_id})`}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#D96B42]" />}
                        </div>
                        <p className="text-xs text-[#66635B] line-clamp-1">
                          {data?.summary || data?.projects?.[0]?.name || "Saved engineering resume"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 text-center rounded-lg border border-dashed border-[#D8D2C8] bg-[#FAF8F5] space-y-3">
                  <p className="text-xs text-[#66635B]">No saved resumes found yet.</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Btn variant="secondary" size="sm" onClick={() => setResumeSource("paste")}>
                      Paste Text Instead
                    </Btn>
                    <Btn variant="primary" size="sm" onClick={() => navigate("resume-home")}>
                      Open Resume Studio
                    </Btn>
                  </div>
                </div>
              )
            ) : (
              <textarea
                rows={5}
                value={customResumeText}
                onChange={(e) => setCustomResumeText(e.target.value)}
                placeholder="Paste your experience bullets, project details, and tech stack..."
                className={FIELD_CLASS}
              />
            )}
          </Panel>
        )}

        {mode === "project" && (
          projectResults ? (
            <Panel className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Tag variant="success">Repository Ready</Tag>
                  <h2 className="text-base font-bold text-[#24231F] mt-1">
                    {projectResults.repoName || projectResults.sourceLabel || "Analyzed Project"}
                  </h2>
                </div>
                <Btn variant="secondary" size="sm" onClick={() => navigate("project-upload")}>
                  Analyze Different Repo
                </Btn>
              </div>
              <p className="text-xs text-[#66635B] leading-relaxed">{projectResults.summary}</p>
              <div className="flex flex-wrap gap-1.5">
                {projectResults.stack.map((s) => (
                  <Tag key={s} variant="neutral">{s}</Tag>
                ))}
              </div>
            </Panel>
          ) : (
            <Panel tone="linen" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#24231F]">Analyze a repository first</p>
                <p className="text-xs text-[#66635B] mt-1">
                  Project interviews require an analyzed ZIP archive or public GitHub repository so every question reflects your actual code.
                </p>
              </div>
              <Btn variant="primary" size="sm" onClick={() => navigate("project-upload")}>
                Open Project Analyzer
              </Btn>
            </Panel>
          )
        )}

        {/* Step 3: Voice vs Text Mode */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#66635B]">
            3. Response Mode
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                id: "voice" as const,
                icon: Mic2,
                label: "Voice Mode",
                desc: "Speaks questions aloud via browser audio and captures your spoken microphone answer (editable transcript included).",
              },
              {
                id: "text" as const,
                icon: FileText,
                label: "Text Mode",
                desc: "Clean written interview conversation without microphone or audio prompts. Ideal for quiet environments.",
              },
            ].map(({ id, icon: Icon, label, desc }) => {
              const active = inputMode === id;
              return (
                <button
                  key={id}
                  onClick={() => setInputMode(id)}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                    active
                      ? "border-[#D96B42] bg-white ring-1 ring-[#D96B42]"
                      : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#C0BAAF]"
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? "text-[#D96B42]" : "text-[#66635B]"}`} />
                  <div>
                    <p className="text-sm font-bold text-[#24231F]">{label}</p>
                    <p className="text-xs text-[#66635B] mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {inputMode === "voice" && (
          <div className="space-y-4 rounded-xl border border-[#E5E0D8] bg-white p-4">
            <div className="flex flex-wrap gap-4 items-end text-sm">
              <label className="flex flex-col gap-1 font-semibold">Interviewer voice
                <select className={FIELD_CLASS} value={voice.locale} onChange={e => {
                  setPreviewMessage("");
                  setVoice({ ...voice, locale: e.target.value as InterviewerVoice["locale"] });
                }}>
                  <option value="en-IN">Indian English</option>
                  <option value="en-US">US English</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 font-semibold">Speaking pace
                <select className={FIELD_CLASS} value={voice.rate} onChange={e => setVoice({ ...voice, rate: Number(e.target.value) })}>
                  <option value={0.75}>Slow</option>
                  <option value={0.85}>Relaxed</option>
                  <option value={1}>Normal</option>
                </select>
              </label>
              <button type="button" onClick={previewVoice} className="px-4 py-2 rounded-lg bg-[#24231F] text-white font-semibold">Preview voice</button>
            </div>
            <p role="status" className="text-xs text-[#66635B]">{previewMessage || "Voice availability depends on your device."}</p>
          <label className="flex items-start gap-3 text-sm text-[#24231F] cursor-pointer">
            <input type="checkbox" checked={voice.autoListen} className="mt-1 accent-[#D96B42]"
              onChange={e => setVoice({ ...voice, autoListen: e.target.checked })} />
            <span>Start listening automatically after each spoken question.
              <span className="block text-xs text-[#66635B] mt-1">
                Your browser may request microphone access and process speech online.
                Stop the mic and review your transcript before submitting.
              </span>
            </span>
          </label>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Btn
            variant="primary"
            size="lg"
            onClick={handleStart}
            disabled={!canStartResume || !canStartProject}
          >
            <Play className="w-4 h-4" /> Start {inputMode === "voice" ? "Voice" : "Text"} Interview
          </Btn>
        </div>
      </div>
    </AppLayout>
  );
}

export function InterviewLiveScreen({
  navigate,
  user,
  mode,
  topic,
  history,
  resumeText,
  initialInputMode = "voice",
  voice = defaultVoice,
  onAnswerSubmitted,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  mode: string;
  topic: string;
  history: Array<{ question: string; answer: string }>;
  resumeText?: string;
  voice?: InterviewerVoice;
  initialInputMode?: "voice" | "text";
  onAnswerSubmitted: (question: string, answer: string, evaluation: EvaluationResult) => void;
}) {
  const [activeInputMode, setActiveInputMode] = useState<"voice" | "text">(initialInputMode);
  const [micState, setMicState] = useState<"ready" | "finishing" | "listening" | "denied" | "unsupported">("ready");
  const [timer, setTimer] = useState(0);
  const [muted, setMuted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(null);
  const [questionLoading, setQuestionLoading] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [interimText, setInterimText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalAnswerRef = useRef("");
  const mutedRef = useRef(false);
  const listeningRef = useRef(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const interimRef = useRef("");
  const busyMic = micState === "listening" || micState === "finishing";

  const cancelSpeech = () => {
    utteranceRef.current = null;
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const speakQuestion = (text: string, listenAfter = false) => {
    if (!text || mutedRef.current || activeInputMode !== "voice" || busyMic || submitting) return;
    const synth = window.speechSynthesis;
    const utter = interviewerPrompt(text, voice);
    if (!utter) {
      setError("Audio playback is unavailable. Read the question below and speak or type your answer.");
      return;
    }
    cancelSpeech();
    utteranceRef.current = utter;
    utter.onstart = () => {
      if (utteranceRef.current === utter) setIsSpeaking(true);
    };
    utter.onend = () => {
      if (utteranceRef.current !== utter) return;
      utteranceRef.current = null;
      setIsSpeaking(false);
      if (listenAfter && !document.hidden && !finalAnswerRef.current.trim()) toggleRecording();
    };
    utter.onerror = () => {
      if (utteranceRef.current !== utter) return;
      utteranceRef.current = null;
      setIsSpeaking(false);
      setError("Could not play the question. Tap Replay or read it below.");
    };
    synth.speak(utter);
  };

  useEffect(() => {
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setMicState("unsupported");
      return;
    }

    const r: SpeechRecognition = new SpeechRecognitionCtor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";

    r.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalAnswerRef.current += (finalAnswerRef.current ? " " : "") + t.trim();
          setUserAnswer(finalAnswerRef.current);
          setInterimText("");
        } else {
          interim += t;
        }
      }
      interimRef.current = interim;
      setInterimText(interim);
    };

    const finish = () => {
      listeningRef.current = false;
      const tail = interimRef.current.trim();
      if (tail) {
        finalAnswerRef.current = (finalAnswerRef.current + " " + tail).trim();
        setUserAnswer(finalAnswerRef.current);
      }
      interimRef.current = "";
      setInterimText("");
      setMicState(state => state === "denied" ? state : "ready");
    };
    r.onerror = event => {
      finish();
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicState("denied");
        setError("Microphone permission was denied. Allow access or switch to Text Mode.");
      } else if (event.error !== "aborted") {
        setError("Speech recognition paused (" + event.error + "). Check your transcript or type below.");
      }
    };
    r.onend = finish;
    recognitionRef.current = r;
    return () => {
      listeningRef.current = false;
      recognitionRef.current = null;
      r.onresult = r.onerror = r.onend = null;
      r.abort();
    };
  }, []);

  useEffect(() => {
    if (currentQuestion && !questionLoading && activeInputMode === "voice") {
      speakQuestion(currentQuestion, voice.autoListen);
    }
    return () => {
      utteranceRef.current = null;
      window.speechSynthesis?.cancel();
    };
  }, [currentQuestion, questionLoading, activeInputMode]);

  const fetchQuestion = () => {
    setQuestionLoading(true);
    setError(null);
    apiFetch<{ question: string; questionId?: string }>("/api/interview/question", {
      method: "POST",
      body: JSON.stringify({ mode, topic, history, resumeText }),
    })
      .then((data) => {
        setCurrentQuestion(data.question);
        if (data.questionId) setCurrentQuestionId(data.questionId);
      })
      .catch((err) => setError(err.message ?? "Failed to load interview question."))
      .finally(() => setQuestionLoading(false));
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  useEffect(() => {
    if (micState === "listening") {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [micState]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const toggleRecording = () => {
    const r = recognitionRef.current;
    if (!r || micState === "unsupported" || micState === "denied" || micState === "finishing") return;

    if (micState === "listening") {
      listeningRef.current = false;
      setMicState("finishing");
      r.stop();
    } else {
      setError(null);
      cancelSpeech();
      try {
        listeningRef.current = true;
        r.start();
        setMicState("listening");
        setTimer(0);
      } catch {
        listeningRef.current = false;
        setMicState("denied");
        setError("Could not start microphone. Check permissions or switch to Text Mode.");
      }
    }
  };

  const switchToTextMode = () => {
    if (listeningRef.current) toggleRecording();
    cancelSpeech();
    setActiveInputMode("text");
    setError(null);
  };

  const handleSubmitAnswer = async () => {
    const answer = userAnswer.trim();
    if (!answer || busyMic || submitting) return;
    cancelSpeech();
    setSubmitting(true);
    setError(null);
    try {
      const evaluation = await apiFetch<EvaluationResult>("/api/interview/evaluate", {
        method: "POST",
        body: JSON.stringify({
          question: currentQuestion,
          userAnswer: answer,
          mode,
          questionId: currentQuestionId,
        }),
      });
      onAnswerSubmitted(currentQuestion, answer, evaluation);
      navigate("interview-feedback");
    } catch (err: unknown) {
      setError((err as Error).message ?? "Failed to evaluate answer. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout screen="interview-setup" navigate={navigate} user={user}>
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* Session Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E0D8]">
          <div className="flex items-center gap-2.5">
            <Tag variant="accent">
              {mode.charAt(0).toUpperCase() + mode.slice(1)} · {topic}
            </Tag>
            <span className="text-xs font-['JetBrains_Mono'] text-[#66635B]">
              Turn {history.length + 1}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-[#EFECE6] p-0.5 rounded-lg border border-[#E5E0D8] text-xs">
              <button
                disabled={busyMic || submitting}
                onClick={() => setActiveInputMode("voice")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  activeInputMode === "voice" ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B]"
                }`}
              >
                Voice
              </button>
              <button
                onClick={switchToTextMode}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  activeInputMode === "text" ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B]"
                }`}
              >
                Text
              </button>
            </div>

            {activeInputMode === "voice" && (
              <button
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  mutedRef.current = next;
                  if (next) {
                    cancelSpeech();
                  } else if (currentQuestion) {
                    speakQuestion(currentQuestion);
                  }
                }}
                aria-label={muted ? "Unmute audio prompt" : "Mute audio prompt"}
                className="p-2 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#FAF8F5] text-[#24231F] cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4 text-[#B3261E]" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}

            <Btn variant="danger" size="sm" onClick={() => navigate("interview-summary")}>
              End Session
            </Btn>
          </div>
        </div>

        {error && (
          <InlineAlert
            type="error"
            message={error}
            action={
              !currentQuestion ? (
                <Btn variant="secondary" size="sm" onClick={fetchQuestion}>
                  Retry
                </Btn>
              ) : activeInputMode === "voice" && (micState === "denied" || micState === "unsupported") ? (
                <Btn variant="secondary" size="sm" onClick={switchToTextMode}>
                  Use Text Mode
                </Btn>
              ) : undefined
            }
          />
        )}

        {/* Previous Turns Accordion */}
        {history.length > 0 && (
          <div>
            <button
              onClick={() => setShowPast(!showPast)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#66635B] hover:text-[#24231F] cursor-pointer"
            >
              {showPast ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              Previous turns ({history.length})
            </button>
            {showPast && (
              <Panel tone="linen" className="mt-2 divide-y divide-[#E5E0D8]">
                {history.map((h, i) => (
                  <div key={i} className="p-4 text-xs space-y-1.5">
                    <p className="font-semibold text-[#24231F]">Q{i + 1}: {h.question}</p>
                    <p className="text-[#66635B]">You: {h.answer}</p>
                  </div>
                ))}
              </Panel>
            )}
          </div>
        )}

        {/* Main Active Session Layout */}
        {activeInputMode === "text" ? (
          /* Clean Text Conversation Interface */
          <div className="space-y-5">
            <Panel tone="linen" className="p-6 space-y-2">
              <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
                Interviewer Question
              </p>
              {questionLoading ? (
                <div className="flex items-center gap-2 text-sm text-[#66635B] py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#D96B42]" /> Preparing question...
                </div>
              ) : (
                <p className="text-base sm:text-lg font-semibold text-[#24231F] leading-relaxed">
                  {currentQuestion}
                </p>
              )}
            </Panel>

            <Panel className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <label htmlFor="interview-text-answer" className="text-xs font-bold uppercase tracking-wider text-[#4A473F]">
                  Your Written Response
                </label>
                <span className="text-[11px] font-['JetBrains_Mono'] text-[#8C887E]">
                  {userAnswer.length} / 3000 chars
                </span>
              </div>
              <textarea
                id="interview-text-answer"
                rows={7}
                maxLength={3000}
                readOnly={micState === "finishing" || submitting}
                  value={userAnswer}
                onChange={(e) => {
                  setUserAnswer(e.target.value);
                  finalAnswerRef.current = e.target.value;
                }}
                placeholder="Structure your answer clearly: state core concepts, implementation reasoning, and real trade-offs..."
                className={`${FIELD_CLASS} leading-relaxed`}
              />
              <div className="flex justify-end">
                <Btn
                  variant="primary"
                  size="lg"
                  onClick={handleSubmitAnswer}
                  disabled={busyMic || !userAnswer.trim() || submitting || questionLoading || !currentQuestion}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Evaluating...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Submit Answer
                    </>
                  )}
                </Btn>
              </div>
            </Panel>
          </div>
        ) : (
          /* Voice Mode Workspace */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Panel className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#24231F]">Interviewer</p>
                    <p className="text-xs text-[#66635B]">
                      {questionLoading
                        ? "Preparing question..."
                        : isSpeaking
                        ? "Speaking question..."
                        : muted
                        ? "Audio muted"
                        : "Ready for your response"}
                    </p>
                  </div>
                  <Tag variant={isSpeaking ? "accent" : "neutral"}>
                    {isSpeaking ? "Speaking" : questionLoading ? "Loading" : "Prompt"}
                  </Tag>
                </div>

                <div className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8]">
                  {questionLoading ? (
                    <div className="flex items-center gap-2 text-sm text-[#66635B]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#D96B42]" /> Generating question...
                    </div>
                  ) : (
                    <p className="text-sm sm:text-base font-medium text-[#24231F] leading-relaxed">
                      {currentQuestion}
                    </p>
                  )}
                </div>
              </div>

              {!muted && !busyMic && !submitting && currentQuestion && !questionLoading && (
                <button
                  onClick={() => speakQuestion(currentQuestion)}
                  className="self-start text-xs font-semibold text-[#D96B42] hover:underline cursor-pointer"
                >
                  Replay voice prompt
                </button>
              )}
            </Panel>

            <Panel className="p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#24231F]">Your Answer</p>
                    <p className="text-xs text-[#66635B]">
                      {micState === "finishing" ? "Finishing transcript..." : micState === "listening"
                        ? "Listening — speak clearly"
                        : micState === "denied"
                        ? "Microphone blocked"
                        : micState === "unsupported"
                        ? "Voice input unavailable in this browser"
                        : "Tap microphone to dictate or type below"}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-['JetBrains_Mono'] text-[#24231F]">
                    <Clock className="w-3.5 h-3.5 text-[#D96B42]" /> {formatTime(timer)}
                  </span>
                </div>

                {/* Accessible Mic Control */}
                {micState !== "unsupported" && micState !== "denied" && (
                  <div className="flex flex-col items-center py-2 gap-2">
                    <button
                      onClick={toggleRecording}
                      disabled={submitting || micState === "finishing" || questionLoading || !currentQuestion}
                      aria-label={micState === "listening" ? "Stop recording" : "Start recording"}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-45 ${
                        micState === "listening"
                          ? "bg-[#B3261E] text-white"
                          : "bg-[#24231F] hover:bg-[#3A3832] text-white"
                      }`}
                    >
                      <Mic2 className="w-7 h-7" />
                    </button>
                    <span className="text-xs font-medium text-[#66635B]">
                      {micState === "listening" ? "Tap to stop and review" : micState === "finishing" ? "Finishing..." : "Tap to speak"}
                    </span>
                  </div>
                )}

                {interimText && (
                  <div className="px-3 py-2 rounded-lg bg-[#FDF3EF] border border-[#F3CFC0] text-xs text-[#4A473F] italic">
                    {interimText}
                  </div>
                )}

                <div>
                  <label htmlFor="voice-transcript-box" className="block text-[11px] font-semibold text-[#66635B] mb-1">
                    Editable Transcript
                  </label>
                  <textarea
                    id="voice-transcript-box"
                    rows={4}
                    readOnly={micState === "finishing" || submitting}
                  value={userAnswer}
                    onChange={(e) => {
                      setUserAnswer(e.target.value);
                      finalAnswerRef.current = e.target.value;
                    }}
                    placeholder="Spoken words appear here; you can also edit or type directly..."
                    className={`${FIELD_CLASS} resize-none`}
                  />
                </div>
              </div>

              <Btn
                variant="primary"
                className="w-full"
                onClick={handleSubmitAnswer}
                disabled={busyMic || !userAnswer.trim() || submitting || questionLoading || !currentQuestion}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Evaluating Answer...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Submit Response
                  </>
                )}
              </Btn>
            </Panel>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export function InterviewFeedbackScreen({
  navigate,
  user,
  question,
  evaluation,
  mode,
  questionNumber,
  onNextQuestion,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  question: string;
  evaluation: EvaluationResult | null;
  mode: string;
  questionNumber: number;
  onNextQuestion: () => void;
}) {
  if (!evaluation) {
    return (
      <AppLayout screen="interview-setup" navigate={navigate} user={user}>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
          <p className="text-sm text-[#66635B]">No answer evaluation available yet.</p>
          <Btn variant="primary" onClick={() => navigate("interview-live")}>
            Return to Interview Room
          </Btn>
        </div>
      </AppLayout>
    );
  }

  // Normalize BOTH array feedback (HR) and structured object feedback (Technical/Project) safely
  const isObjFeedback = evaluation.feedback && !Array.isArray(evaluation.feedback);
  const techFeedback = isObjFeedback ? (evaluation.feedback as TechnicalFeedbackObject) : null;
  const isHr = mode === "hr";
  const dimensions = evaluation.dimensions ?? {};
  const categories = isHr ? {
    starCompleteness: "STAR structure", ownershipDemonstrated: "Personal contribution",
    specificity: "Specific examples", competencyRelevance: "Relevance",
    professionalism: "Professional wording", communication: "Communication"
  } : {
    correctness: "Technical accuracy", completeness: "Coverage", conceptualDepth: "Conceptual depth",
    reasoning: "Reasoning", practicalUnderstanding: "Practical application",
    clarity: "Clarity", communication: "Communication"
  };
  const arrayFeedback = Array.isArray(evaluation.feedback) ? evaluation.feedback : [];

  return (
    <AppLayout screen="interview-setup" navigate={navigate} user={user}>
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="pb-4 border-b border-[#E5E0D8]">
          <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
            Evaluation · Question {questionNumber}
          </p>
          <h1 className="text-lg sm:text-xl font-bold text-[#24231F] mt-1 leading-snug">
            {question}
          </h1>
        </div>

        {/* Scores */}
        <Panel className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#24231F]">Your answer</h2>
            {evaluation.overallScore != null && <strong className="text-lg">Overall {evaluation.overallScore}/100</strong>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!isHr && <ScoreBar label="Technical knowledge" value={evaluation.technicalScore} tone="accent" />}
            <ScoreBar label={isHr ? "Professional communication" : "Communication & clarity"} value={evaluation.communicationScore} tone="success" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#E5E0D8] pt-4">
            {Object.entries(categories).map(([key, label]) => Number.isFinite(dimensions[key]) && (
              <ScoreBar key={key} label={label} value={dimensions[key]} tone="charcoal" />
            ))}
          </div>
          <p className="text-xs leading-relaxed text-[#66635B]">
            The overall score weights each skill separately. Communication reflects the wording and structure of your submitted answer. Accent and pronunciation are excluded.
          </p>
        </Panel>

        {/* Technical Covered vs Missing Concepts */}
        {((evaluation.coveredConcepts?.length ?? 0) > 0 || (evaluation.missingConcepts?.length ?? 0) > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evaluation.coveredConcepts && evaluation.coveredConcepts.length > 0 && (
              <Panel className="p-5 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1E6B43]">Concepts Covered</p>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.coveredConcepts.map((c, idx) => (
                    <Tag key={idx} variant="success">{c}</Tag>
                  ))}
                </div>
              </Panel>
            )}
            {evaluation.missingConcepts && evaluation.missingConcepts.length > 0 && (
              <Panel className="p-5 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9A5B13]">Concepts Missed</p>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.missingConcepts.map((c, idx) => (
                    <Tag key={idx} variant="warning">{c}</Tag>
                  ))}
                </div>
              </Panel>
            )}
          </div>
        )}

        {/* HR STAR Structure Check */}
        {evaluation.starStructure && (
          <Panel className="p-5 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#66635B]">STAR Method Check</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(["situation", "task", "action", "result"] as const).map((k) => {
                const present = evaluation.starStructure?.[k];
                return (
                  <div
                    key={k}
                    className={`p-2.5 rounded-lg border text-xs font-semibold capitalize flex items-center justify-between ${
                      present
                        ? "bg-[#EEF6F1] border-[#C5DEC9] text-[#185636]"
                        : "bg-[#FAF8F5] border-[#E5E0D8] text-[#66635B]"
                    }`}
                  >
                    <span>{k}</span>
                    <span>{present ? "✓" : "Missing"}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {/* Misconceptions Detected */}
        {evaluation.misconceptions && evaluation.misconceptions.length > 0 && (
          <InlineAlert
            type="warning"
            title="Conceptual Clarification"
            message={evaluation.misconceptions.map((m) => `${m.belief} -> ${m.correction}`).join(" | ")}
          />
        )}

        {/* Actionable Feedback (handles both Structured Object & String Array safely) */}
        <Panel className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#24231F]">Detailed Feedback</h2>
          {techFeedback ? (
            <div className="space-y-3 text-sm">
              {techFeedback.strengths && techFeedback.strengths.length > 0 && (
                <div className="p-3.5 rounded-lg bg-[#EEF6F1] border border-[#C5DEC9] space-y-1">
                  <p className="text-xs font-bold text-[#185636]">Strengths</p>
                  {techFeedback.strengths.map((s, i) => (
                    <p key={i} className="text-xs text-[#24231F]">• {s}</p>
                  ))}
                </div>
              )}
              {techFeedback.missing && techFeedback.missing.length > 0 && (
                <div className="p-3.5 rounded-lg bg-[#FDF6EA] border border-[#EAD6B0] space-y-1">
                  <p className="text-xs font-bold text-[#7D490D]">What to Add</p>
                  {techFeedback.missing.map((s, i) => (
                    <p key={i} className="text-xs text-[#24231F]">• {s}</p>
                  ))}
                </div>
              )}
              {techFeedback.incorrect && techFeedback.incorrect.length > 0 && (
                <div className="p-3.5 rounded-lg bg-[#FCEEEE] border border-[#F0C6C4] space-y-1">
                  <p className="text-xs font-bold text-[#8E1C16]">Needs Correction</p>
                  {techFeedback.incorrect.map((s, i) => (
                    <p key={i} className="text-xs text-[#24231F]">• {s}</p>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <ul className="space-y-2 text-sm text-[#4A473F]">
              {arrayFeedback.map((fb, idx) => (
                <li key={idx} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8]">
                  {fb}
                </li>
              ))}
            </ul>
          )}

          {(evaluation.strongInterviewAnswer || evaluation.improvedAnswerOutline) && (
            <div className="pt-3 border-t border-[#E5E0D8] space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D96B42]">
                Reference Answer Outline
              </p>
              <p className="text-sm text-[#24231F] leading-relaxed whitespace-pre-wrap">
                {evaluation.strongInterviewAnswer || evaluation.improvedAnswerOutline}
              </p>
            </div>
          )}
        </Panel>

        {/* Filler words */}
        {evaluation.fillerWords && evaluation.fillerWords.length > 0 && (
          <Panel tone="linen" className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#4A473F]">
              <strong className="text-[#24231F] block text-sm mb-0.5">Filler Words Detected</strong>
              {evaluation.fillerWords.map((fw, i) => (
                <span key={i}>
                  <span className="font-semibold text-[#D96B42]">"{fw.word}" {fw.count}×</span>
                  {i < evaluation.fillerWords!.length - 1 ? " · " : ""}
                </span>
              ))}
            </div>
            <span className="text-xl font-bold font-['JetBrains_Mono'] text-[#24231F]">
              {evaluation.fillerWords.reduce((sum, fw) => sum + fw.count, 0)} total
            </span>
          </Panel>
        )}

        <div className="flex flex-wrap gap-3">
          <Btn variant="primary" onClick={onNextQuestion}>
            Next Question <ChevronRight className="w-4 h-4" />
          </Btn>
          <Btn variant="secondary" onClick={() => navigate("interview-summary")}>
            Finish &amp; View Summary
          </Btn>
        </div>
      </div>
    </AppLayout>
  );
}

export function InterviewSummaryScreen({
  navigate,
  user,
  mode,
  topic,
  transcript,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  mode: string;
  topic: string;
  transcript: TranscriptEntry[];
}) {
  const [openQ, setOpenQ] = useState<number | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "error">("saving");
  const [saveError, setSaveError] = useState<string | null>(null);

  const techScore =
    transcript.length > 0
      ? Math.round(transcript.reduce((s, e) => s + (e.technicalScore ?? 0), 0) / transcript.length)
      : 0;
  const commScore =
    transcript.length > 0
      ? Math.round(transcript.reduce((s, e) => s + (e.communicationScore ?? 0), 0) / transcript.length)
      : 0;

  const handleSave = async () => {
    if (transcript.length === 0) {
      setSaveStatus("saved");
      return;
    }
    setSaveStatus("saving");
    setSaveError(null);
    try {
      await apiFetch("/api/interview/save", {
        method: "POST",
        body: JSON.stringify({
          mode,
          topic,
          technicalScore: techScore,
          communicationScore: commScore,
          transcript,
        }),
      });
      setSaveStatus("saved");
    } catch (err: any) {
      setSaveStatus("error");
      setSaveError(err.message || "Could not persist session.");
    }
  };

  useEffect(() => {
    handleSave();
  }, []);

  return (
    <AppLayout screen="interview-setup" navigate={navigate} user={user}>
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5E0D8]">
          <div>
            <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
              {mode.charAt(0).toUpperCase() + mode.slice(1)} Interview Summary
            </p>
            <h1 className="text-2xl font-bold text-[#24231F] mt-0.5">{topic}</h1>
          </div>

          <div className="flex items-center gap-2.5">
            {saveStatus === "saving" && <Tag variant="neutral">Saving...</Tag>}
            {saveStatus === "saved" && <Tag variant="success">Saved to History</Tag>}
            {saveStatus === "error" && (
              <Btn variant="danger" size="sm" onClick={handleSave}>
                Retry Save
              </Btn>
            )}
            <Btn variant="secondary" size="sm" onClick={() => navigate("interview-setup")}>
              <RefreshCw className="w-3.5 h-3.5" /> New Session
            </Btn>
          </div>
        </div>

        {saveError && <InlineAlert type="error" message={saveError} />}

        {transcript.length === 0 ? (
          <Panel className="p-10 text-center space-y-3">
            <p className="text-sm text-[#66635B]">No answers were submitted before ending this session.</p>
            <Btn variant="primary" onClick={() => navigate("interview-setup")}>
              Configure New Session
            </Btn>
          </Panel>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Panel className="p-6 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#66635B]">{mode === "hr" ? "Behavioral Score" : "Technical Score"}</p>
                <div className="font-['JetBrains_Mono'] text-4xl font-bold text-[#24231F]">
                  {techScore}
                  <span className="text-lg text-[#8C887E]">/100</span>
                </div>
                <ScoreBar label={mode === "hr" ? "Behavioral response" : "Content Accuracy"} value={techScore} tone="accent" />
              </Panel>

              <Panel className="p-6 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#66635B]">Communication Score</p>
                <div className="font-['JetBrains_Mono'] text-4xl font-bold text-[#24231F]">
                  {commScore}
                  <span className="text-lg text-[#8C887E]">/100</span>
                </div>
                <ScoreBar label="Structure & Clarity" value={commScore} tone="success" />
              </Panel>
            </div>

            <Panel className="p-6 space-y-4">
              <h2 className="text-base font-bold text-[#24231F]">Session Transcript ({transcript.length})</h2>
              <div className="space-y-2.5">
                {transcript.map((entry, i) => (
                  <div key={i} className="border border-[#E5E0D8] rounded-lg overflow-hidden bg-white">
                    <button
                      onClick={() => setOpenQ(openQ === i ? null : i)}
                      className="w-full flex items-center gap-3 px-4 py-3.5 text-left cursor-pointer hover:bg-[#FAF8F5]"
                    >
                      <span className="text-xs font-['JetBrains_Mono'] text-[#66635B] shrink-0">
                        Q{i + 1}
                      </span>
                      <span className="flex-1 text-sm font-medium text-[#24231F]">{entry.question}</span>
                      {openQ === i ? (
                        <ChevronUp className="w-4 h-4 text-[#66635B] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#66635B] shrink-0" />
                      )}
                    </button>
                    {openQ === i && (
                      <div className="px-4 pb-4 pt-3 border-t border-[#E5E0D8] bg-[#FAF8F5] space-y-2 text-xs">
                        <p className="font-semibold text-[#66635B]">Your Answer</p>
                        <p className="text-[#24231F] leading-relaxed">{entry.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}
      </div>
    </AppLayout>
  );
}
