import React, { useEffect } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  User,
  Mail,
  Phone,
  Linkedin,
  X,
} from "lucide-react";
import type { AtsAuditReport } from "../../../types/resume";
import { Tag, ScoreRing } from "../design/Primitives";

export function AtsAuditModal({
  report,
  loading,
  onClose,
  onExport,
}: {
  report: AtsAuditReport | null;
  loading: boolean;
  onClose: () => void;
  onExport: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ats-audit-title"
      className="fixed inset-0 z-50 bg-[#24231F]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E5E0D8] rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden text-[#24231F]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E0D8] bg-[#FAF8F5] shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1E6B43]" />
            <div>
              <h2 id="ats-audit-title" className="text-[#24231F] font-bold text-base">
                PDF Readability &amp; Structure Check
              </h2>
              <p className="text-xs text-[#66635B]">
                Inspects compiled PDF text streams for parser extractability
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close readability check dialog"
            className="w-8 h-8 rounded-lg hover:bg-[#EFECE6] text-[#66635B] hover:text-[#24231F] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-9 h-9 border-2 border-[#D96B42] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-[#24231F] font-semibold text-sm">
                Compiling PDF &amp; Checking Text Stream...
              </p>
              <p className="text-xs text-[#66635B]">
                Verifying selectable text, standard headers, contact lines, and page breaks.
              </p>
            </div>
          ) : !report ? (
            <div className="py-12 text-center text-[#66635B] text-sm">
              No readability report generated.
            </div>
          ) : (
            <>
              <div
                className={`p-5 rounded-xl border flex flex-col sm:flex-row items-center gap-5 ${
                  report.status === "PASS"
                    ? "bg-[#EEF6F1] border-[#C5DEC9]"
                    : report.status === "WARNING"
                    ? "bg-[#FDF6EA] border-[#EAD6B0]"
                    : "bg-[#FCEEEE] border-[#F0C6C4]"
                }`}
              >
                <ScoreRing score={report.overallScore} total={100} size="sm" />
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
                    <Tag
                      variant={
                        report.status === "PASS"
                          ? "success"
                          : report.status === "WARNING"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {report.status === "PASS"
                        ? "Strong Readability"
                        : report.status === "WARNING"
                        ? "Review Recommended"
                        : "Needs Revision"}
                    </Tag>
                    <span className="text-xs text-[#66635B] font-['JetBrains_Mono']">
                      {report.pageCount} page(s) · {report.extractedTextLength} chars extracted
                    </span>
                  </div>
                  <p className="text-sm text-[#24231F] leading-relaxed">{report.summary}</p>
                </div>
              </div>

              {report.interviewEvidence && (
                <section className="rounded-xl border border-[#E2DED4] bg-white p-5 space-y-3">
                  <h3 className="font-bold">Interview evidence {report.interviewEvidence.score !== null && (
                    <span>{report.interviewEvidence.score}/100</span>
                  )}</h3>
                  {report.interviewEvidence.count ? (
                    <>
                      <p className="text-sm text-[#66635B]">
                        This writing check looks for English phrases in distinct project and experience bullets.
                        Each category counts equally. It can miss context and cannot predict hiring decisions.
                      </p>
                      {report.interviewEvidence.checks.map(check => (
                        <div key={check.label} className="text-sm">
                          <strong>{check.label} ({check.matches}/{report.interviewEvidence!.count})</strong>
                          {check.matches < report.interviewEvidence!.count && <p>{check.tip}</p>}
                        </div>
                      ))}
                    </>
                  ) : <p>Add project or experience bullets to get feedback.</p>}
                </section>
              )}

              {/* Extracted Contact Fields */}
              <div className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#66635B] uppercase tracking-wider mb-3 font-['JetBrains_Mono']">
                  Extracted Contact Lines
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  {[
                    { icon: User, label: "Name", ok: report.detectedContact.name.found, val: report.detectedContact.name.value || "Missing" },
                    { icon: Mail, label: "Email", ok: report.detectedContact.email.found, val: report.detectedContact.email.value || "Missing" },
                    { icon: Phone, label: "Phone", ok: report.detectedContact.phone.found, val: report.detectedContact.phone.value || "Not set" },
                    { icon: Linkedin, label: "LinkedIn", ok: report.detectedContact.linkedin.found, val: report.detectedContact.linkedin.value ? "Detected" : "Optional" },
                  ].map(({ icon: Icon, label, ok, val }) => (
                    <div key={label} className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-[#E5E0D8]">
                      <Icon className="w-3.5 h-3.5 text-[#8C887E] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-[#8C887E]">{label}</p>
                        <p className={`truncate font-medium ${ok ? "text-[#24231F]" : "text-[#B3261E]"}`}>
                          {val}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Standard Section Headers */}
              <div className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-4">
                <h3 className="text-xs font-bold text-[#66635B] uppercase tracking-wider mb-3 font-['JetBrains_Mono']">
                  Detected Sections
                </h3>
                <div className="flex flex-wrap gap-2">
                  {report.detectedSections.map((sec, idx) => (
                    <Tag
                      key={idx}
                      variant={
                        sec.status === "found"
                          ? "success"
                          : sec.status === "missing"
                          ? "danger"
                          : "neutral"
                      }
                    >
                      {sec.status === "found" ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : sec.status === "missing" ? (
                        <XCircle className="w-3 h-3" />
                      ) : null}
                      {sec.name} {sec.status === "missing" && "(Missing)"}
                    </Tag>
                  ))}
                </div>
              </div>

              {/* Itemized Checks */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-[#66635B] uppercase tracking-wider font-['JetBrains_Mono']">
                  Parser Checks
                </h3>
                {report.checks.map((chk, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-lg border flex items-start gap-3 text-xs ${
                      chk.status === "PASS"
                        ? "bg-white border-[#E5E0D8]"
                        : chk.status === "WARNING"
                        ? "bg-[#FDF6EA] border-[#EAD6B0]"
                        : "bg-[#FCEEEE] border-[#F0C6C4]"
                    }`}
                  >
                    {chk.status === "PASS" ? (
                      <CheckCircle2 className="w-4 h-4 text-[#1E6B43] shrink-0 mt-0.5" />
                    ) : chk.status === "WARNING" ? (
                      <AlertTriangle className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#B3261E] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="font-semibold text-[#24231F]">{chk.title}</span>
                        <span className="text-[10px] text-[#8C887E] font-['JetBrains_Mono'] uppercase">
                          {chk.category}
                        </span>
                      </div>
                      <p className="text-[#4A473F] leading-relaxed">{chk.details}</p>
                      {chk.recommendation && (
                        <p className="mt-1 text-[#9A5B13] font-medium">
                          Tip: {chk.recommendation}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E5E0D8] bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#EFECE6] text-[#24231F] text-xs font-semibold cursor-pointer transition-colors"
          >
            Close Report
          </button>
          <button
            onClick={() => {
              onClose();
              onExport();
            }}
            className="px-5 py-2 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-4 h-4" /> Download Checked PDF
          </button>
        </div>
      </div>
    </div>
  );
}
