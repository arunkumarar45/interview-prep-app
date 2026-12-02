import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  FileCode,
  RefreshCw,
  Send,
  Mic2,
  Loader2,
  Eye,
  EyeOff,
  ChevronRight,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { Panel, Btn, InlineAlert, Tag, ScoreBar } from "../design/Primitives";

export interface ProjectQuestionPracticeContext {
  question: string;
  difficulty: "easy" | "medium" | "hard";
  competency: string;
  expectedAnswer: string[];
  sourceEvidence: Array<{
    file: string;
    snippet: string;
  }>;
  projectName?: string;
  projectSummary?: string;
  projectStack?: string[];
}

export function ProjectQuestionPracticeScreen({
  context,
  onBack,
}: {
  context: ProjectQuestionPracticeContext;
  onBack: () => void;
}) {
  const [activeQuestion, setActiveQuestion] = useState(context.question);
  const [userAnswer, setUserAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [evaluation, setEvaluation] = useState<{
    overallScore: number;
    dimensions: { correctness: number; completeness: number; depth: number; clarity: number };
    coveredPoints: string[];
    missingPoints: string[];
    unsupportedClaims: string[];
    feedback: string[];
    modelAnswer: string;
    followUpQuestion: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setVoiceSupported(false);
      return;
    }
    const r = new SpeechRecognitionCtor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";

    r.onresult = (event: any) => {
      let finalStr = "";
      for (let i = 0; i < event.results.length; i++) {
        finalStr += event.results[i][0].transcript + " ";
      }
      if (finalStr.trim()) {
        setUserAnswer(finalStr.trim());
      }
    };

    r.onerror = (event: any) => {
      setRecording(false);
      if (event?.error === "not-allowed") {
        setVoiceSupported(false);
        setError("Microphone access denied. You can type your answer below instead.");
      }
    };

    r.onend = () => {
      setRecording(false);
    };

    recognitionRef.current = r;
    return () => {
      try {
        r.abort();
      } catch {}
    };
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (recording) {
      recognitionRef.current.stop();
      setRecording(false);
    } else {
      setError(null);
      try {
        recognitionRef.current.start();
        setRecording(true);
      } catch {
        setError("Could not start microphone. Type your response below.");
      }
    }
  };

  const handleEvaluate = async () => {
    const answer = userAnswer.trim();
    if (!answer) {
      setError("Please write or speak an answer before submitting.");
      return;
    }
    if (recording && recognitionRef.current) {
      recognitionRef.current.stop();
      setRecording(false);
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<any>("/api/project/evaluate-question", {
        method: "POST",
        body: JSON.stringify({
          question: activeQuestion,
          userAnswer: answer,
          expectedAnswer: context.expectedAnswer,
          sourceEvidence: context.sourceEvidence,
          competency: context.competency,
          difficulty: context.difficulty,
          projectSummary: context.projectSummary || "",
          projectStack: context.projectStack || [],
        }),
      });
      setEvaluation(res);
    } catch (err: any) {
      setError(err.message || "Failed to evaluate answer. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setUserAnswer("");
    setEvaluation(null);
    setError(null);
  };

  const handlePracticeFollowUp = (followUp: string) => {
    setActiveQuestion(followUp);
    setUserAnswer("");
    setEvaluation(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 text-[#24231F] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E0D8]">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[#66635B] hover:text-[#24231F] text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D8D2C8] bg-white cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Analysis
        </button>
        <div className="flex items-center gap-2">
          <Tag variant="neutral">{context.competency}</Tag>
          <Tag variant={context.difficulty === "hard" ? "danger" : context.difficulty === "medium" ? "warning" : "success"}>
            {context.difficulty}
          </Tag>
        </div>
      </div>

      {/* Question & Ground Truth Snippet */}
      <Panel className="p-6 space-y-4">
        <h1 className="text-xl font-bold text-[#24231F] leading-snug">{activeQuestion}</h1>

        {context.sourceEvidence && context.sourceEvidence.length > 0 && (
          <div className="pt-4 border-t border-[#E5E0D8] space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#66635B]">
              <FileCode className="w-4 h-4 text-[#D96B42]" />
              <span>Code Anchor from Repository</span>
            </div>
            <div className="space-y-2">
              {context.sourceEvidence.map((ev, idx) => (
                <div key={idx} className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg p-3 text-xs font-['JetBrains_Mono']">
                  <p className="text-[#D96B42] font-semibold mb-1">{ev.file}</p>
                  <pre className="text-[#24231F] whitespace-pre-wrap break-all bg-white p-2.5 rounded border border-[#EFECE6]">
                    {ev.snippet}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {context.expectedAnswer && context.expectedAnswer.length > 0 && (
          <div className="pt-2">
            <button
              onClick={() => setShowModelAnswer(!showModelAnswer)}
              className="text-xs text-[#66635B] hover:text-[#24231F] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showModelAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showModelAnswer ? "Hide expected points" : "Show what a strong answer covers"}</span>
            </button>
            {showModelAnswer && (
              <div className="mt-2.5 p-3.5 bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg text-xs space-y-1 text-[#4A473F]">
                {context.expectedAnswer.map((point, idx) => (
                  <p key={idx}>• {point}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </Panel>

      {/* Answer Form */}
      <Panel className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <label htmlFor="project-q-answer" className="text-xs font-bold text-[#24231F] uppercase tracking-wider">
            Your Explanation
          </label>
          {voiceSupported && (
            <button
              onClick={toggleRecording}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
                recording
                  ? "bg-[#FCEEEE] text-[#B3261E] border-[#F0C6C4]"
                  : "bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#24231F] border-[#D8D2C8]"
              }`}
            >
              <Mic2 className="w-3.5 h-3.5" /> {recording ? "Listening (Stop)" : "Speak Answer"}
            </button>
          )}
        </div>

        <textarea
          id="project-q-answer"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          placeholder="Explain the implementation, architectural trade-offs, and your personal role..."
          rows={5}
          disabled={submitting}
          className="w-full bg-white border border-[#D8D2C8] rounded-lg p-3.5 text-sm text-[#24231F] placeholder:text-[#8C887E] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15 leading-relaxed"
        />

        {error && <InlineAlert type="error" message={error} />}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#66635B]">
            Stay factual to what is implemented in your codebase.
          </p>
          <div className="flex items-center gap-2">
            {evaluation && (
              <Btn variant="secondary" size="sm" onClick={handleRetry}>
                <RefreshCw className="w-3.5 h-3.5" /> Try Again
              </Btn>
            )}
            <Btn variant="primary" onClick={handleEvaluate} disabled={submitting || !userAnswer.trim()}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? "Evaluating..." : "Evaluate Answer"}
            </Btn>
          </div>
        </div>
      </Panel>

      {/* Evaluation Report */}
      {evaluation && (
        <Panel className="p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D8]">
            <div>
              <h2 className="text-lg font-bold text-[#24231F]">Evaluation Report</h2>
              <p className="text-xs text-[#66635B]">Grounded against your uploaded repository evidence</p>
            </div>
            <span className="text-2xl font-bold font-['JetBrains_Mono'] text-[#24231F]">
              {evaluation.overallScore}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ScoreBar label="Correctness" value={evaluation.dimensions.correctness} tone="success" />
            <ScoreBar label="Completeness" value={evaluation.dimensions.completeness} tone="charcoal" />
            <ScoreBar label="Technical Depth" value={evaluation.dimensions.depth} tone="accent" />
            <ScoreBar label="Clarity" value={evaluation.dimensions.clarity} tone="charcoal" />
          </div>

          {evaluation.unsupportedClaims?.length > 0 && (
            <InlineAlert
              type="warning"
              title="Claims not verified in repository code"
              message={evaluation.unsupportedClaims.join(" • ")}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evaluation.coveredPoints.length > 0 && (
              <div className="bg-[#EEF6F1] border border-[#C5DEC9] p-4 rounded-lg space-y-1.5 text-xs">
                <p className="font-bold text-[#185636]">Covered Well</p>
                {evaluation.coveredPoints.map((pt, idx) => (
                  <p key={idx} className="text-[#24231F]">• {pt}</p>
                ))}
              </div>
            )}
            {evaluation.missingPoints.length > 0 && (
              <div className="bg-[#FDF6EA] border border-[#EAD6B0] p-4 rounded-lg space-y-1.5 text-xs">
                <p className="font-bold text-[#7D490D]">Missing Details</p>
                {evaluation.missingPoints.map((pt, idx) => (
                  <p key={idx} className="text-[#24231F]">• {pt}</p>
                ))}
              </div>
            )}
          </div>

          {evaluation.feedback?.length > 0 && (
            <div className="bg-[#FAF8F5] border border-[#E5E0D8] p-4 rounded-lg space-y-1.5 text-xs text-[#4A473F]">
              <p className="font-bold text-[#24231F]">Feedback</p>
              {evaluation.feedback.map((fb, idx) => (
                <p key={idx}>• {fb}</p>
              ))}
            </div>
          )}

          {evaluation.modelAnswer && (
            <div className="bg-[#FAF8F5] border border-[#E5E0D8] p-4 rounded-lg space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D96B42]">Grounded Model Answer</p>
              <p className="text-sm text-[#24231F] leading-relaxed">{evaluation.modelAnswer}</p>
            </div>
          )}

          {evaluation.followUpQuestion && (
            <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E5E0D8]">
              <div>
                <p className="text-[11px] font-['JetBrains_Mono'] text-[#66635B] uppercase font-bold">
                  Suggested Follow-Up
                </p>
                <p className="text-sm text-[#24231F] font-medium mt-0.5">{evaluation.followUpQuestion}</p>
              </div>
              <Btn variant="secondary" size="sm" onClick={() => handlePracticeFollowUp(evaluation.followUpQuestion)}>
                Practice Follow-Up <ChevronRight className="w-3.5 h-3.5" />
              </Btn>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
