import React, { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  Clock,
  Mic2,
  FileText,
  Send,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { Panel, Btn, InlineAlert, Tag, ScoreBar } from "../design/Primitives";

export interface ProjectPitchPracticeContext {
  pitch: string;
  projectSummary: string;
  projectStack: string[];
  projectName?: string;
}

export function ProjectPitchPracticeScreen({
  context,
  onBack,
}: {
  context: ProjectPitchPracticeContext;
  onBack: () => void;
}) {
  const [duration, setDuration] = useState<"30s" | "60s" | "2min">("2min");
  const [showScript, setShowScript] = useState(false);
  const [candidateAnswer, setCandidateAnswer] = useState("");
  const [recording, setRecording] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<"ready" | "denied" | "unsupported">("ready");
  const [timer, setTimer] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<{
    overallScore: number;
    dimensions: {
      structure: number;
      clarity: number;
      simplicity: number;
      technicalCorrectness: number;
      ownership: number;
    };
    whatWasGood: string[];
    whatWasUnclear: string[];
    whatWasTooComplex: string[];
    whatWasMissing: string[];
    unsupportedClaims: string[];
    improvedAnswer: string;
    dynamicFollowUps: string[];
  } | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setVoiceStatus("unsupported");
      return;
    }

    const r = new SpeechRecognitionCtor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";

    r.onresult = (event: any) => {
      let str = "";
      for (let i = 0; i < event.results.length; i++) {
        str += event.results[i][0].transcript + " ";
      }
      if (str.trim()) {
        setCandidateAnswer(str.trim());
      }
    };

    r.onend = () => setRecording(false);
    r.onerror = (event: any) => {
      setRecording(false);
      if (event?.error === "not-allowed") {
        setVoiceStatus("denied");
        setError("Microphone access denied. Enable mic permission in your browser settings or type your pitch below.");
      }
    };

    recognitionRef.current = r;
    return () => {
      try {
        r.abort();
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (recording) {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recording]);

  const toggleRecording = () => {
    if (!recognitionRef.current || voiceStatus === "unsupported") return;
    if (recording) {
      recognitionRef.current.stop();
      setRecording(false);
    } else {
      setError(null);
      try {
        recognitionRef.current.start();
        setRecording(true);
        setTimer(0);
      } catch {
        setError("Could not access microphone. You can type or paste your spoken pitch below.");
      }
    }
  };

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const handleEvaluate = async () => {
    const answer = candidateAnswer.trim();
    if (!answer) {
      setError("Please enter or record your explanation before submitting.");
      return;
    }
    if (recording && recognitionRef.current) {
      recognitionRef.current.stop();
      setRecording(false);
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<any>("/api/project/evaluate-pitch", {
        method: "POST",
        body: JSON.stringify({
          pitchDuration: duration,
          pitchScript: context.pitch,
          candidateAnswer: answer,
          projectSummary: context.projectSummary,
          projectStack: context.projectStack,
        }),
      });
      setEvaluation(res);
    } catch (err: any) {
      setError(err.message || "Failed to evaluate pitch. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setCandidateAnswer("");
    setTimer(0);
    setEvaluation(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 text-[#24231F] space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D8]">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[#66635B] hover:text-[#24231F] text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#D8D2C8] bg-white cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Analysis
        </button>
        <Tag variant="accent">Pitch Coaching</Tag>
      </div>

      {/* Prompt & Target Duration */}
      <Panel className="p-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#24231F]">Practice Your Project Explanation</h1>
          <p className="text-sm text-[#66635B] mt-1">
            Prompt: <span className="font-semibold text-[#24231F]">"Walk me through this project and what you personally built."</span>
          </p>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#4A473F] uppercase tracking-wider block mb-2.5">
            Target Duration
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: "30s", label: "30 Seconds", desc: "Elevator hook: Problem + Stack" },
              { id: "60s", label: "60 Seconds", desc: "Standard screen: Architecture + Your Role" },
              { id: "2min", label: "2 Minutes", desc: "Deep dive: Trade-offs + Results" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setDuration(opt.id as any)}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                  duration === opt.id
                    ? "bg-[#FDF3EF] border-[#D96B42] text-[#24231F]"
                    : "bg-[#FAF8F5] border-[#E5E0D8] text-[#66635B] hover:border-[#C0BAAF]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#24231F]">{opt.label}</span>
                  <Clock className="w-3.5 h-3.5 text-[#8C887E]" />
                </div>
                <p className="text-[11px] text-[#66635B]">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E0D8]">
          <button
            onClick={() => setShowScript(!showScript)}
            className="flex items-center justify-between w-full text-xs text-[#66635B] hover:text-[#24231F] transition-colors cursor-pointer font-semibold"
          >
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#D96B42]" />
              {showScript ? "Hide Reference Outline" : "View Suggested Reference Script"}
            </span>
            {showScript ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showScript && (
            <div className="mt-3 p-4 bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg text-sm text-[#4A473F] leading-relaxed whitespace-pre-wrap">
              {context.pitch}
            </div>
          )}
        </div>
      </Panel>

      {/* Response Recorder & Editor */}
      <Panel className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <label htmlFor="pitch-textarea" className="text-xs font-bold text-[#24231F] uppercase tracking-wider">
              Your Explanation
            </label>
            {recording && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#B3261E] font-['JetBrains_Mono'] bg-[#FCEEEE] px-2.5 py-0.5 rounded border border-[#F0C6C4]">
                <span className="w-2 h-2 rounded-full bg-[#B3261E] animate-pulse" />
                {formatTimer(timer)}
              </span>
            )}
          </div>
          {voiceStatus !== "unsupported" && (
            <button
              onClick={toggleRecording}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition-colors ${
                recording
                  ? "bg-[#FCEEEE] text-[#B3261E] border-[#F0C6C4]"
                  : "bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#24231F] border-[#D8D2C8]"
              }`}
            >
              <Mic2 className="w-3.5 h-3.5" />
              {recording ? "Stop Recording" : "Speak Answer"}
            </button>
          )}
        </div>

        <textarea
          id="pitch-textarea"
          value={candidateAnswer}
          onChange={(e) => setCandidateAnswer(e.target.value)}
          placeholder='Example: "I built this project to solve..." Explain clearly in first person and specify what you owned.'
          rows={6}
          disabled={submitting}
          className="w-full bg-white border border-[#D8D2C8] rounded-lg p-3.5 text-sm text-[#24231F] placeholder:text-[#8C887E] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15 leading-relaxed"
        />

        {error && <InlineAlert type="error" message={error} />}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#66635B]">
            Focus on plain technical language, concrete trade-offs, and your personal role.
          </p>
          <div className="flex items-center gap-2">
            {evaluation && (
              <Btn variant="secondary" size="sm" onClick={handleRetry}>
                <RefreshCw className="w-3.5 h-3.5" /> Reset
              </Btn>
            )}
            <Btn variant="primary" onClick={handleEvaluate} disabled={submitting || !candidateAnswer.trim()}>
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? "Evaluating Pitch..." : "Evaluate Pitch"}
            </Btn>
          </div>
        </div>
      </Panel>

      {/* Evaluation Breakdown */}
      {evaluation && (
        <Panel className="p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E0D8]">
            <div>
              <h2 className="text-lg font-bold text-[#24231F]">Pitch Feedback</h2>
              <p className="text-xs text-[#66635B]">Scored across structure, clarity, accuracy, and personal ownership</p>
            </div>
            <span className="text-2xl font-bold font-['JetBrains_Mono'] text-[#24231F]">
              {evaluation.overallScore}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <ScoreBar label="Structure" value={evaluation.dimensions.structure} tone="charcoal" />
            <ScoreBar label="Clarity" value={evaluation.dimensions.clarity} tone="charcoal" />
            <ScoreBar label="Simplicity" value={evaluation.dimensions.simplicity} tone="accent" />
            <ScoreBar label="Tech Accuracy" value={evaluation.dimensions.technicalCorrectness} tone="success" />
            <ScoreBar label="Ownership" value={evaluation.dimensions.ownership} tone="accent" />
          </div>

          {evaluation.unsupportedClaims?.length > 0 && (
            <InlineAlert
              type="warning"
              title="Claims not verified against repo code"
              message={evaluation.unsupportedClaims.join(" • ")}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evaluation.whatWasGood.length > 0 && (
              <div className="bg-[#EEF6F1] border border-[#C5DEC9] p-4 rounded-lg space-y-1.5 text-xs">
                <p className="font-bold text-[#185636]">What Worked Well</p>
                {evaluation.whatWasGood.map((item, idx) => (
                  <p key={idx} className="text-[#24231F]">• {item}</p>
                ))}
              </div>
            )}
            {evaluation.whatWasMissing.length > 0 && (
              <div className="bg-[#FDF6EA] border border-[#EAD6B0] p-4 rounded-lg space-y-1.5 text-xs">
                <p className="font-bold text-[#7D490D]">What to Add</p>
                {evaluation.whatWasMissing.map((item, idx) => (
                  <p key={idx} className="text-[#24231F]">• {item}</p>
                ))}
              </div>
            )}
          </div>

          {evaluation.improvedAnswer && (
            <div className="bg-[#FAF8F5] border border-[#E5E0D8] p-4 rounded-lg space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D96B42]">Suggested Spoken Revision</p>
              <p className="text-sm text-[#24231F] leading-relaxed whitespace-pre-wrap">
                {evaluation.improvedAnswer}
              </p>
            </div>
          )}

          {evaluation.dynamicFollowUps?.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#E5E0D8]">
              <p className="text-xs font-bold text-[#24231F] uppercase tracking-wider">
                Likely Follow-Up Questions
              </p>
              <div className="space-y-2">
                {evaluation.dynamicFollowUps.map((q, idx) => (
                  <div key={idx} className="p-3 bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg text-sm text-[#24231F]">
                    {q}
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
