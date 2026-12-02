// src/app/components/candidate/CandidateIntelligence.tsx
// Progress & Skill Readiness section: topic readiness overview,
// focus areas, and pending concepts to review.

import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import type { CompetencyScore, Misconception, MasteryLevel } from "./useCandidateIntelligence";
import { Panel, EmptyState, InlineAlert, Tag, ScoreBar } from "../design/Primitives";

const MASTERY_CONFIG: Record<
  MasteryLevel,
  {
    label: string;
    tagVariant: "success" | "accent" | "warning" | "danger" | "neutral";
    barTone: "success" | "accent" | "charcoal" | "warning" | "danger";
  }
> = {
  mastered: { label: "Consistent Mastery", tagVariant: "success", barTone: "success" },
  strong: { label: "Strong", tagVariant: "success", barTone: "success" },
  competent: { label: "Competent", tagVariant: "neutral", barTone: "charcoal" },
  developing: { label: "Developing", tagVariant: "warning", barTone: "warning" },
  weak: { label: "Needs Practice", tagVariant: "danger", barTone: "danger" },
};

const DOMAIN_LABEL: Record<string, string> = {
  technical: "Technical",
  hr: "Behavioral",
  project: "Project Defense",
  resume: "Resume",
};

interface CandidateIntelligenceProps {
  competencyScores: CompetencyScore[];
  unresolvedMisconceptions: Misconception[];
  loading: boolean;
  error: string | null;
  onReviewMisconceptions?: () => void;
  onPracticeTopic?: (topicName: string) => void;
}

function CompetencyRow({
  score,
  onPractice,
}: {
  score: CompetencyScore;
  onPractice?: (topic: string) => void;
}) {
  const cfg = MASTERY_CONFIG[score.mastery_level] || MASTERY_CONFIG.developing;
  // Never imply mastery from a single attempt
  const displayLabel =
    score.attempts < 2 && (score.mastery_level === "mastered" || score.mastery_level === "strong")
      ? "Early Data (1 attempt)"
      : cfg.label;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-4 bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-[#24231F] truncate">{score.competency}</p>
          <span className="text-[11px] text-[#66635B]">
            · {DOMAIN_LABEL[score.domain] ?? score.domain} · {score.attempts} attempt{score.attempts !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="mt-2 max-w-xs">
          <ScoreBar label="Recent score" value={score.last_score} tone={cfg.barTone} />
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Tag variant={score.attempts < 2 ? "neutral" : cfg.tagVariant}>{displayLabel}</Tag>
        {onPractice && (score.mastery_level === "weak" || score.mastery_level === "developing") && (
          <button
            onClick={() => onPractice(score.competency)}
            className="text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] cursor-pointer px-2.5 py-1 rounded-md hover:bg-[#FDF3EF] transition-colors"
          >
            Practice →
          </button>
        )}
      </div>
    </div>
  );
}

export function CandidateIntelligence({
  competencyScores,
  unresolvedMisconceptions,
  loading,
  error,
  onReviewMisconceptions,
  onPracticeTopic,
}: CandidateIntelligenceProps) {
  if (error) {
    return (
      <InlineAlert
        type="error"
        title="Unable to load skill progress"
        message="Please refresh the page to check your competency overview."
      />
    );
  }

  const MASTERY_ORDER: MasteryLevel[] = ["weak", "developing", "competent", "strong", "mastered"];
  const sortedScores = [...competencyScores].sort((a, b) => {
    return MASTERY_ORDER.indexOf(a.mastery_level) - MASTERY_ORDER.indexOf(b.mastery_level);
  });
  const displayScores = sortedScores.slice(0, 6);

  return (
    <Panel id-marker="competency-progress" className="p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E0D8]">
        <div>
          <h2 className="text-lg font-bold text-[#24231F]">Skill Readiness</h2>
          <p className="text-xs text-[#66635B] mt-0.5">
            Requires multiple evaluated attempts for confirmed mastery — updated after mock interviews
          </p>
        </div>
        {!loading && competencyScores.length > 0 && (
          <div className="text-xs font-['JetBrains_Mono'] text-[#66635B]">
            {competencyScores.length} skill area{competencyScores.length === 1 ? "" : "s"} tracked
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg bg-[#EFECE6]" />
          ))}
        </div>
      ) : competencyScores.length === 0 ? (
        <EmptyState
          title="No skill evaluations recorded yet"
          description="Complete at least two mock interview questions in a domain to start tracking concept mastery and readiness."
        />
      ) : (
        <>
          <div className="space-y-2.5">
            {displayScores.map((score) => (
              <CompetencyRow
                key={`${score.domain}-${score.competency}`}
                score={score}
                onPractice={onPracticeTopic}
              />
            ))}
            {competencyScores.length > 6 && (
              <p className="text-xs text-[#66635B] pt-1">
                Showing lowest 6 of {competencyScores.length} evaluated skill areas.
              </p>
            )}
          </div>

          {unresolvedMisconceptions.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-[#FDF6EA] border border-[#EAD6B0] rounded-lg">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#24231F]">
                    {unresolvedMisconceptions.length} Misconception{unresolvedMisconceptions.length === 1 ? "" : "s"} to Review
                  </p>
                  <p className="text-xs text-[#66635B] mt-0.5">
                    Review explanations and practice related questions to strengthen these concepts.
                  </p>
                </div>
              </div>
              {onReviewMisconceptions && (
                <button
                  id="review-misconceptions-btn"
                  onClick={onReviewMisconceptions}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#24231F] bg-white border border-[#D8D2C8] hover:border-[#D96B42] rounded-lg px-3.5 py-2 transition-colors cursor-pointer shrink-0"
                >
                  Review now <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {unresolvedMisconceptions.length === 0 && (
            <div className="flex items-center gap-2 text-xs text-[#1E6B43]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>No unreviewed misconceptions flagged right now.</span>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
