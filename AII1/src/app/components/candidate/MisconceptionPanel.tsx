// src/app/components/candidate/MisconceptionPanel.tsx
// User-friendly "Misconceptions to Review" panel showing what was missed,
// the accurate explanation, date, review state, and a quick Practice action.

import { useState, useCallback } from "react";
import { Check, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import type { Misconception } from "./useCandidateIntelligence";
import { Tag, InlineAlert, EmptyState } from "../design/Primitives";

const DOMAIN_LABEL: Record<string, string> = {
  technical: "Technical",
  hr: "Behavioral",
  project: "Project Defense",
  resume: "Resume",
};

interface MisconceptionCardProps {
  mc: Misconception;
  onResolved: (id: string) => void;
  onPracticeTopic?: (topic: string) => void;
}

function MisconceptionCard({ mc, onResolved, onPracticeTopic }: MisconceptionCardProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleResolve = useCallback(async () => {
    if (status === "loading" || status === "success") return;
    setStatus("loading");
    setErrorMsg(null);

    try {
      await apiFetch<{ success: boolean; id: string; resolved: boolean }>(
        `/api/interview/misconception/${mc.id}/resolve`,
        { method: "POST" }
      );
      setStatus("success");
      setTimeout(() => onResolved(mc.id), 700);
    } catch (err) {
      const msg = (err as Error).message ?? "Failed to mark as reviewed. Please try again.";
      if (msg.includes("already resolved")) {
        setStatus("success");
        setTimeout(() => onResolved(mc.id), 400);
      } else {
        setStatus("error");
        setErrorMsg(msg);
      }
    }
  }, [mc.id, status, onResolved]);

  const detectedDate = new Date(mc.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      id={`misconception-card-${mc.id}`}
      className={`p-5 rounded-xl border transition-colors ${
        status === "success"
          ? "border-[#C5DEC9] bg-[#EEF6F1]"
          : "border-[#E5E0D8] bg-[#FAF8F5]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 pb-3 border-b border-[#E5E0D8]">
        <div className="flex flex-wrap items-center gap-2">
          <Tag variant="accent">{DOMAIN_LABEL[mc.domain] ?? mc.domain}</Tag>
          <Tag variant="neutral">{mc.competency}</Tag>
        </div>
        <span className="text-xs font-['JetBrains_Mono'] text-[#66635B]">{detectedDate}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="p-3.5 rounded-lg bg-[#FCEEEE]/60 border border-[#F0C6C4]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1C16] mb-1">
            What needed clarification
          </p>
          <p className="text-sm text-[#24231F] leading-relaxed">{mc.incorrect_belief}</p>
        </div>

        <div className="p-3.5 rounded-lg bg-[#EEF6F1]/70 border border-[#C5DEC9]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#185636] mb-1">
            Accurate explanation
          </p>
          <p className="text-sm text-[#24231F] leading-relaxed">{mc.correction}</p>
        </div>
      </div>

      {status === "error" && errorMsg && (
        <div className="mb-3">
          <InlineAlert type="error" message={errorMsg} />
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <button
          id={`resolve-misconception-${mc.id}`}
          onClick={handleResolve}
          disabled={status === "loading" || status === "success"}
          className={`flex-1 py-2 px-4 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
            status === "success"
              ? "border-[#C5DEC9] bg-[#EEF6F1] text-[#1E6B43] cursor-default"
              : "border-[#D8D2C8] bg-white text-[#24231F] hover:border-[#24231F]"
          }`}
        >
          {status === "success" ? (
            <>
              <Check className="w-3.5 h-3.5" /> Marked as Reviewed
            </>
          ) : status === "loading" ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E6B43]" /> Mark as Reviewed
            </>
          )}
        </button>

        {onPracticeTopic && (
          <button
            onClick={() => onPracticeTopic(mc.competency)}
            className="py-2 px-4 rounded-lg text-xs font-semibold bg-[#D96B42] hover:bg-[#C2572F] text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            Practice this concept <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

interface MisconceptionPanelProps {
  misconceptions: Misconception[];
  loading: boolean;
  error: string | null;
  onResolved: (id: string) => void;
  onPracticeTopic?: (topic: string) => void;
}

export function MisconceptionPanel({
  misconceptions,
  loading,
  error,
  onResolved,
  onPracticeTopic,
}: MisconceptionPanelProps) {
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());

  const handleResolved = useCallback(
    (id: string) => {
      setResolvedIds((prev) => new Set([...prev, id]));
      onResolved(id);
    },
    [onResolved]
  );

  const visibleItems = misconceptions.filter((mc) => !resolvedIds.has(mc.id));

  return (
    <div id="misconception-panel" className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#E5E0D8]">
        <div>
          <h3 className="text-base font-bold text-[#24231F]">Misconceptions to Review</h3>
          <p className="text-xs text-[#66635B] mt-0.5">
            {loading
              ? "Loading concepts..."
              : visibleItems.length === 0
              ? "Nothing pending review"
              : `${visibleItems.length} concept${visibleItems.length === 1 ? "" : "s"} identified during interview practice`}
          </p>
        </div>
        {!loading && visibleItems.length > 0 && (
          <Tag variant="warning">{visibleItems.length} to review</Tag>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-[#EFECE6]" />
          ))}
        </div>
      ) : error ? (
        <InlineAlert type="error" message="Unable to load concepts to review." />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          title="You have no pending misconceptions to review"
          description={
            misconceptions.length > 0
              ? "All previously flagged concepts have been reviewed."
              : "As you practice mock interviews, any subtle misunderstandings will appear here with explanations and follow-up drills."
          }
        />
      ) : (
        <div className="space-y-3">
          {visibleItems.map((mc) => (
            <MisconceptionCard
              key={mc.id}
              mc={mc}
              onResolved={handleResolved}
              onPracticeTopic={onPracticeTopic}
            />
          ))}
        </div>
      )}
    </div>
  );
}
