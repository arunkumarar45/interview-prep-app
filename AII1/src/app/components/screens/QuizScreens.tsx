import { useState, useEffect, useRef } from "react";
import type { User } from "@supabase/supabase-js";
import {
  BookOpen,
  Upload,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Mic2,
  Loader2,
  Search,
  FileText,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { TOPIC_REGISTRY, TopicDefinition } from "../../../lib/topicRegistry";
import { AppLayout } from "./LayoutShell";
import type { Screen, QuizQuestion } from "./types";
import {
  SectionHeader,
  Panel,
  Btn,
  Tag,
  ScoreRing,
  ScoreBar,
  InlineAlert,
  FIELD_CLASS,
} from "../design/Primitives";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export function QuizSelectScreen({
  navigate,
  user,
  onQuestionsReady,
  initialTopic,
  initialDifficulty,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  onQuestionsReady: (questions: QuizQuestion[], topic: string, difficulty: string) => void;
  initialTopic?: string | null;
  initialDifficulty?: string | null;
}) {
  const defaultDiff = (initialDifficulty?.toLowerCase() ||
    user?.user_metadata?.preferred_difficulty ||
    "medium") as "easy" | "medium" | "hard";

  const [mode, setMode] = useState<"topic" | "upload">("topic");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(initialTopic || "Java");
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>("All");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
    ["easy", "medium", "hard"].includes(defaultDiff) ? defaultDiff : "medium"
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadStage, setUploadStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialTopic) {
      setSelectedTopic(initialTopic);
      setSelectedSubtopic("All");
    }
  }, [initialTopic]);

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
    const matchesQuery =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.subtopics.some((s) => s.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  const activeTopicDef: TopicDefinition | undefined = TOPIC_REGISTRY.find(
    (t) => t.name === selectedTopic
  );

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === "upload" && selectedFile) {
        setUploadStage("Uploading and extracting text from PDF...");
        const fd = new FormData();
        fd.append("pdf", selectedFile);
        fd.append("difficulty", difficulty);
        fd.append("count", String(questionCount));
        const data = await apiFetch<{ questions: QuizQuestion[] }>("/api/quiz/pdf", {
          method: "POST",
          body: fd,
        });
        setUploadStage(null);
        onQuestionsReady(data.questions, selectedFile.name.replace(/\.pdf$/i, ""), difficulty);
        navigate("quiz-progress");
      } else if (mode === "topic" && selectedTopic) {
        const effectiveTopic =
          selectedSubtopic && selectedSubtopic !== "All"
            ? `${selectedTopic} (${selectedSubtopic})`
            : selectedTopic;
        const data = await apiFetch<{ questions: QuizQuestion[] }>("/api/quiz/generate", {
          method: "POST",
          body: JSON.stringify({ topic: effectiveTopic, difficulty, count: questionCount }),
        });
        onQuestionsReady(data.questions, selectedTopic, difficulty);
        navigate("quiz-progress");
      }
    } catch (err: unknown) {
      setError((err as Error).message ?? "Failed to generate quiz. Please retry or check your API key.");
    } finally {
      setLoading(false);
      setUploadStage(null);
    }
  };

  const handleFileDrop = (file: File) => {
    setError(null);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Unsupported file type. Only text-based .pdf documents are accepted.");
      return;
    }
    if (file.size === 0) {
      setError("This PDF file appears empty (0 bytes). Please choose another file.");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError("PDF exceeds the 10 MB size limit. Please upload a smaller study document.");
      return;
    }
    setSelectedFile(file);
  };

  return (
    <AppLayout screen="quiz-select" navigate={navigate} user={user}>
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <SectionHeader
          eyebrow="Practice Quizzes"
          title="Configure Your Quiz"
          description="Select a canonical CS subject with optional subtopic focus, or upload PDF lecture notes to test your comprehension."
        />

        {error && (
          <InlineAlert
            type="error"
            title="Could not generate quiz"
            message={error}
            action={
              <Btn variant="secondary" size="sm" onClick={handleGenerate} disabled={loading}>
                Retry
              </Btn>
            }
          />
        )}

        {/* Step 1: Source Mode Switch */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => {
              setMode("topic");
              setError(null);
            }}
            className={`p-5 rounded-xl border text-left transition-colors cursor-pointer ${
              mode === "topic"
                ? "border-[#D96B42] bg-white ring-1 ring-[#D96B42]"
                : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#C0BAAF]"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-[#24231F] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D96B42]" />
                Subject Curriculum ({TOPIC_REGISTRY.length})
              </span>
              {mode === "topic" && <Tag variant="accent">Selected</Tag>}
            </div>
            <p className="text-xs text-[#66635B] leading-relaxed">
              Browse structured CS subjects, pick a focused subtopic, and adjust difficulty.
            </p>
          </button>

          <button
            onClick={() => {
              setMode("upload");
              setError(null);
            }}
            className={`p-5 rounded-xl border text-left transition-colors cursor-pointer ${
              mode === "upload"
                ? "border-[#D96B42] bg-white ring-1 ring-[#D96B42]"
                : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#C0BAAF]"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-bold text-[#24231F] flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#D96B42]" />
                Upload PDF Study Notes
              </span>
              {mode === "upload" && <Tag variant="accent">Selected</Tag>}
            </div>
            <p className="text-xs text-[#66635B] leading-relaxed">
              Turn your own lecture slides, handouts, or textbook notes into custom MCQs.
            </p>
          </button>
        </div>

        {/* Step 2: Topic Selection OR PDF Upload */}
        {mode === "upload" ? (
          <div className="space-y-4">
            <InlineAlert
              type="info"
              title="What happens after upload"
              message="Your PDF is parsed in memory (up to 10 MB, max 24,000 characters analyzed). Scanned image-only PDFs are not supported—ensure text is selectable. Generated questions use only your personal Gemini key."
            />
            <div
              className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors bg-white cursor-pointer ${
                dragging ? "border-[#D96B42] bg-[#FDF3EF]" : "border-[#D8D2C8] hover:border-[#24231F]"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files[0];
                if (f) handleFileDrop(f);
              }}
            >
              <FileText className="w-8 h-8 text-[#D96B42] mx-auto mb-3" />
              {selectedFile ? (
                <>
                  <p className="font-semibold text-sm text-[#24231F]">{selectedFile.name}</p>
                  <p className="text-xs font-['JetBrains_Mono'] text-[#66635B] mt-1 mb-4">
                    {(selectedFile.size / 1024).toFixed(0)} KB · Ready to parse
                  </p>
                  <Btn
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Remove PDF
                  </Btn>
                </>
              ) : (
                <>
                  <p className="font-semibold text-sm text-[#24231F]">
                    Drop your study notes PDF here, or click to browse
                  </p>
                  <p className="text-xs text-[#66635B] mt-1 mb-4">Text-based .pdf files up to 10 MB</p>
                  <Btn variant="secondary" size="sm">
                    Choose PDF File
                  </Btn>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileDrop(f);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Compact Browsable Subject List */}
            <Panel className="lg:col-span-7 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label htmlFor="quiz-topic-search" className="text-sm font-bold text-[#24231F]">
                  1. Choose a Subject
                </label>
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#8C887E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="quiz-topic-search"
                    type="text"
                    placeholder="Filter topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`${FIELD_CLASS} pl-8 py-1.5 text-xs`}
                  />
                </div>
              </div>

              {/* Category Filter Strip */}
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

              {/* Clean Scrollable Rows instead of dense pill cards */}
              <div className="divide-y divide-[#EFECE6] max-h-80 overflow-y-auto pr-1">
                {filteredTopics.length === 0 ? (
                  <p className="text-center text-xs text-[#66635B] py-8">
                    No topics matched "{searchQuery}".
                  </p>
                ) : (
                  filteredTopics.map((t) => {
                    const isSelected = selectedTopic === t.name;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setSelectedTopic(t.name);
                          setSelectedSubtopic("All");
                        }}
                        className={`w-full py-3 px-3 text-left flex items-start justify-between gap-3 rounded-lg transition-colors cursor-pointer ${
                          isSelected ? "bg-[#FDF3EF]" : "hover:bg-[#FAF8F5]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-semibold ${isSelected ? "text-[#B84E28]" : "text-[#24231F]"}`}>
                              {t.name}
                            </span>
                            <span className="text-[11px] text-[#8C887E]">{t.category}</span>
                          </div>
                          <p className="text-xs text-[#66635B] mt-0.5 line-clamp-1">{t.description}</p>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-[#D96B42] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })
                )}
              </div>
            </Panel>

            {/* Right: Focused Subject Details + Subtopic Picker */}
            <Panel tone="linen" className="lg:col-span-5 p-5 space-y-4">
              <div>
                <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#66635B] font-semibold">
                  2. Topic Scope
                </p>
                <h2 className="text-lg font-bold text-[#24231F] mt-1">
                  {activeTopicDef?.name || selectedTopic || "Choose a topic"}
                </h2>
                {activeTopicDef && (
                  <p className="text-xs text-[#66635B] mt-1 leading-relaxed">
                    {activeTopicDef.description}
                  </p>
                )}
              </div>

              {activeTopicDef ? (
                <div className="space-y-2">
                  <label htmlFor="subtopic-select" className="block text-xs font-semibold text-[#4A473F]">
                    Subtopic Focus (Optional)
                  </label>
                  <select
                    id="subtopic-select"
                    value={selectedSubtopic}
                    onChange={(e) => setSelectedSubtopic(e.target.value)}
                    className={FIELD_CLASS}
                  >
                    <option value="All">All subtopics in {activeTopicDef.name}</option>
                    {activeTopicDef.subtopics.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p className="text-xs text-[#66635B]">
                  Select any subject on the left to inspect its subtopics.
                </p>
              )}
            </Panel>
          </div>
        )}

        {/* Step 3: Difficulty, Count & Start */}
        <Panel className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#66635B] mb-2.5">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`py-2 rounded-lg text-xs font-semibold border capitalize cursor-pointer transition-colors ${
                      difficulty === d
                        ? "bg-[#24231F] border-[#24231F] text-[#F4F1EA]"
                        : "bg-white border-[#D8D2C8] text-[#4A473F] hover:border-[#24231F]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#66635B] mb-2.5">
                Number of Questions
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 20].map((count) => (
                  <button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors font-['JetBrains_Mono'] ${
                      questionCount === count
                        ? "bg-[#D96B42] border-[#D96B42] text-white"
                        : "bg-white border-[#D8D2C8] text-[#4A473F] hover:border-[#D96B42]"
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E5E0D8]">
            <div className="text-xs text-[#66635B]">
              {uploadStage ? (
                <span className="text-[#D96B42] font-semibold">{uploadStage}</span>
              ) : mode === "upload" ? (
                selectedFile ? `Generating ${questionCount} ${difficulty} MCQs from ${selectedFile.name}` : "Upload a PDF notes file to continue"
              ) : (
                selectedTopic ? `Ready: ${questionCount} ${difficulty} MCQs on ${selectedTopic}${selectedSubtopic !== "All" ? ` — ${selectedSubtopic}` : ""}` : "Select a subject to continue"
              )}
            </div>

            <Btn
              variant="primary"
              size="lg"
              onClick={handleGenerate}
              disabled={loading || (mode === "topic" && !selectedTopic) || (mode === "upload" && !selectedFile)}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating Quiz...
                </>
              ) : (
                <>
                  Start {questionCount}-Question Quiz <ChevronRight className="w-4 h-4" />
                </>
              )}
            </Btn>
          </div>
        </Panel>
      </div>
    </AppLayout>
  );
}

export function QuizProgressScreen({
  navigate,
  user,
  questions,
  userAnswers,
  onAnswer,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  questions: QuizQuestion[];
  userAnswers: Array<{ selectedIndex: number | null; textAnswer: string }>;
  onAnswer: (index: number, selectedIndex: number | null, textAnswer: string) => void;
}) {
  const [qIndex, setQIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const total = questions.length;

  useEffect(() => {
    if (total === 0) return;
    const t = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [total]);

  if (total === 0) {
    return (
      <AppLayout screen="quiz-select" navigate={navigate} user={user}>
        <div className="max-w-2xl mx-auto px-4 sm:px-8 py-16 text-center space-y-4">
          <p className="text-sm text-[#66635B]">No active quiz session found.</p>
          <Btn variant="primary" onClick={() => navigate("quiz-select")}>
            Configure a Quiz
          </Btn>
        </div>
      </AppLayout>
    );
  }

  const q = questions[qIndex];
  const currentAnswer = userAnswers[qIndex] ?? { selectedIndex: null, textAnswer: "" };
  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const answeredCount = userAnswers.filter(
    (a) => a.selectedIndex !== null || a.textAnswer.trim().length > 0
  ).length;

  const canProceed =
    q.type === "mcq" ? currentAnswer.selectedIndex !== null : currentAnswer.textAnswer.trim().length >= 5;

  return (
    <AppLayout screen="quiz-select" navigate={navigate} user={user}>
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E0D8]">
          <div className="flex items-center gap-2.5">
            <Tag variant="accent">{q.topic}</Tag>
            <span className="text-xs font-['JetBrains_Mono'] text-[#66635B]">
              Question {qIndex + 1} of {total}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#66635B] font-['JetBrains_Mono']">
            <span>{answeredCount}/{total} answered</span>
            <span className="inline-flex items-center gap-1.5 text-[#24231F] font-semibold">
              <Clock className="w-3.5 h-3.5 text-[#D96B42]" /> {formatTime(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Question Step Strip */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {questions.map((_, i) => {
            const ans = userAnswers[i];
            const isAnswered = ans && (ans.selectedIndex !== null || ans.textAnswer.trim().length > 0);
            const isCurrent = i === qIndex;
            return (
              <button
                key={i}
                onClick={() => setQIndex(i)}
                aria-label={`Jump to question ${i + 1}`}
                className={`h-7 min-w-7 px-2 rounded-md text-xs font-['JetBrains_Mono'] font-semibold cursor-pointer transition-colors ${
                  isCurrent
                    ? "bg-[#24231F] text-white"
                    : isAnswered
                    ? "bg-[#EEF6F1] text-[#1E6B43] border border-[#C5DEC9]"
                    : "bg-[#EFECE6] text-[#66635B] hover:bg-[#E5E0D8]"
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        {/* Question Prompt */}
        <Panel className="p-6 sm:p-7">
          <p className="text-[#24231F] text-base sm:text-lg font-semibold leading-relaxed">
            {q.question}
          </p>
        </Panel>

        {/* Answer Area */}
        {q.type === "mcq" ? (
          <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
            {q.options!.map((opt, i) => {
              const selected = currentAnswer.selectedIndex === i;
              return (
                <button
                  key={i}
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onAnswer(qIndex, i, "")}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors cursor-pointer text-sm flex items-start gap-3 ${
                    selected
                      ? "border-[#D96B42] bg-[#FDF3EF] text-[#24231F] font-medium"
                      : "border-[#E5E0D8] bg-white text-[#24231F] hover:border-[#C0BAAF]"
                  }`}
                >
                  <span
                    className={`inline-flex w-6 h-6 rounded-md border text-xs items-center justify-center font-['JetBrains_Mono'] font-bold shrink-0 mt-0.5 ${
                      selected
                        ? "border-[#D96B42] bg-[#D96B42] text-white"
                        : "border-[#D8D2C8] bg-[#FAF8F5] text-[#66635B]"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            rows={5}
            value={currentAnswer.textAnswer}
            onChange={(e) => onAnswer(qIndex, null, e.target.value)}
            placeholder="Write your answer clearly..."
            className={`${FIELD_CLASS} resize-none`}
          />
        )}

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E0D8]">
          <button
            onClick={() => navigate("quiz-select")}
            className="text-xs font-semibold text-[#66635B] hover:text-[#B3261E] cursor-pointer"
          >
            Exit quiz
          </button>

          <div className="flex items-center gap-2.5">
            <Btn
              variant="secondary"
              disabled={qIndex === 0}
              onClick={() => setQIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Btn>

            <Btn
              variant="primary"
              disabled={!canProceed}
              onClick={() => {
                if (qIndex < total - 1) setQIndex((i) => i + 1);
                else navigate("quiz-results");
              }}
            >
              {qIndex < total - 1 ? "Next Question" : "Submit Quiz"}
              <ChevronRight className="w-4 h-4" />
            </Btn>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export function QuizResultsScreen({
  navigate,
  user,
  questions,
  userAnswers,
  topic,
  difficulty,
  onPracticeInterview,
}: {
  navigate: (s: Screen) => void;
  user: User | null;
  questions: QuizQuestion[];
  userAnswers: Array<{ selectedIndex: number | null; textAnswer: string }>;
  topic: string;
  difficulty: string;
  onPracticeInterview?: (topic: string) => void;
}) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const results = questions.map((q, i) => {
    const ans = userAnswers[i] ?? { selectedIndex: null, textAnswer: "" };
    const isCorrect = q.type === "mcq" ? ans.selectedIndex === q.correct : null;
    return {
      q: q.question,
      userAns:
        q.type === "mcq"
          ? q.options?.[ans.selectedIndex ?? -1] ?? "No answer"
          : ans.textAnswer || "No answer",
      correct: q.type === "mcq" ? q.options?.[q.correct] ?? "" : q.explanation,
      ok: isCorrect === true,
      ungraded: isCorrect === null,
      topic: q.topic,
      explanation: q.explanation,
    };
  });

  const mcqResults = results.filter((r) => !r.ungraded);
  const correct = mcqResults.filter((r) => r.ok).length;
  const mcqTotal = mcqResults.length || questions.length;
  const pct = mcqTotal > 0 ? Math.round((correct / mcqTotal) * 100) : 0;

  const doSave = async () => {
    if (questions.length === 0 || saved || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      await apiFetch("/api/quiz/save", {
        method: "POST",
        body: JSON.stringify({
          topic,
          difficulty,
          score: correct,
          total: mcqTotal,
          questions: questions.map((q, i) => ({
            ...q,
            userAnswer: userAnswers[i],
            ok: results[i]?.ok ?? false,
          })),
        }),
      });
      setSaved(true);
    } catch (err: unknown) {
      setSaveError((err as Error).message ?? "Could not save attempt to history.");
    } finally {
      setSaving(false);
    }
  };

  const doSaveRef = useRef(doSave);
  doSaveRef.current = doSave;
  useEffect(() => {
    doSaveRef.current();
  }, []);

  if (questions.length === 0) {
    return (
      <AppLayout screen="quiz-select" navigate={navigate} user={user}>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
          <p className="text-sm text-[#66635B]">No quiz answers to show.</p>
          <Btn variant="primary" onClick={() => navigate("quiz-select")}>
            Configure Quiz
          </Btn>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout screen="quiz-select" navigate={navigate} user={user}>
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E0D8]">
          <div>
            <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
              Quiz Completed · {difficulty}
            </p>
            <h1 className="text-2xl font-bold text-[#24231F] mt-0.5">{topic}</h1>
          </div>
          <div>
            {saving && <Tag variant="neutral">Saving attempt...</Tag>}
            {saved && !saving && <Tag variant="success">Saved to History</Tag>}
          </div>
        </div>

        {saveError && (
          <InlineAlert
            type="error"
            message={saveError}
            action={
              <Btn variant="secondary" size="sm" onClick={doSave} disabled={saving}>
                Retry Save
              </Btn>
            }
          />
        )}

        <Panel className="p-6 flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={correct} total={mcqTotal} />
          <div className="flex-1 w-full space-y-3 text-center sm:text-left">
            <h2 className="text-xl font-bold text-[#24231F]">
              {pct >= 80 ? "Strong Recall" : pct >= 60 ? "Solid Progress" : "Targeted Review Recommended"}
            </h2>
            <p className="text-sm text-[#66635B]">
              You answered {correct} out of {mcqTotal} MCQ items accurately.
              {pct < 70 && " Review the explanations below and try practicing these concepts aloud in the Interview Room."}
            </p>
            <ScoreBar
              label={topic}
              value={pct}
              tone={pct >= 80 ? "success" : pct >= 60 ? "accent" : "danger"}
            />
          </div>
        </Panel>

        <Panel className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#24231F]">Question Breakdown</h2>
          <div className="space-y-2.5">
            {results.map((r, i) => (
              <div
                key={i}
                className={`rounded-lg border overflow-hidden ${
                  r.ok ? "border-[#C5DEC9] bg-white" : "border-[#F0C6C4] bg-white"
                }`}
              >
                <button
                  onClick={() => setExpanded(expanded === i ? null : i)}
                  className="w-full flex items-center gap-3 p-4 text-left cursor-pointer hover:bg-[#FAF8F5] transition-colors"
                >
                  {r.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1E6B43] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#B3261E] shrink-0" />
                  )}
                  <span className="flex-1 text-sm font-medium text-[#24231F] leading-snug">
                    {r.q}
                  </span>
                  {expanded === i ? (
                    <ChevronUp className="w-4 h-4 text-[#66635B] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#66635B] shrink-0" />
                  )}
                </button>
                {expanded === i && (
                  <div className="px-4 pb-4 pt-3 border-t border-[#E5E0D8] bg-[#FAF8F5] space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-[#66635B]">Your answer: </span>
                      <span className={r.ok ? "text-[#1E6B43] font-medium" : "text-[#B3261E] font-medium"}>
                        {r.userAns}
                      </span>
                    </div>
                    {!r.ok && (
                      <div>
                        <span className="font-semibold text-[#66635B]">Correct option: </span>
                        <span className="text-[#1E6B43] font-semibold">{r.correct}</span>
                      </div>
                    )}
                    {r.explanation && (
                      <div className="pt-1 text-[#4A473F] leading-relaxed">
                        <span className="font-semibold text-[#24231F]">Explanation: </span>
                        {r.explanation}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>

        <div className="flex flex-wrap gap-3">
          <Btn
            variant="primary"
            onClick={() => (onPracticeInterview ? onPracticeInterview(topic) : navigate("interview-setup"))}
          >
            <Mic2 className="w-4 h-4" /> Explain {topic} in Interview Room
          </Btn>
          <Btn variant="secondary" onClick={() => navigate("quiz-select")}>
            <RefreshCw className="w-4 h-4" /> Take Another Quiz
          </Btn>
        </div>
      </div>
    </AppLayout>
  );
}
