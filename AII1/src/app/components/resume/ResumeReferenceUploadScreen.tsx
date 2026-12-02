import React, { useState, useRef } from "react";
import { apiFetch } from "../../../lib/api";
import {
  FileText,
  Loader2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  LayoutGrid,
  Check,
} from "lucide-react";
import type { ResumeFormData, ResumeSectionOrder } from "../../../types/resume";
import { SectionHeader, InlineAlert, Panel, Tag, Btn } from "../design/Primitives";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export function ResumeReferenceUploadScreen({
  onProceed,
  onChooseGallery,
  onCancel,
}: {
  onProceed: (data: {
    prefillData: ResumeFormData;
    toneNote: string;
    templateId: "classic" | "modern" | "compact";
  }) => void;
  onChooseGallery?: (data: { prefillData: ResumeFormData; toneNote: string }) => void;
  onCancel: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<"classic" | "modern" | "compact">("modern");
  const [sectionOrder, setSectionOrder] = useState<ResumeSectionOrder>("experienced");
  const [result, setResult] = useState<{
    detectedSections: string[];
    toneNote: string;
    prefillData: ResumeFormData;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (f: File) => {
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a text-based PDF file (.pdf).");
      return;
    }
    if (f.size === 0) {
      setError("The selected PDF is empty (0 bytes).");
      return;
    }
    if (f.size > MAX_PDF_BYTES) {
      setError("PDF exceeds the 10 MB limit. Please upload a smaller resume PDF.");
      return;
    }
    setFile(f);
    setError(null);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append("pdf", file);

      const data = await apiFetch<{
        detectedSections: string[];
        toneNote: string;
        prefillData: ResumeFormData;
      }>("/api/resume/extract-reference", {
        method: "POST",
        body: fd,
      });

      setResult(data);
      if (data.prefillData?.sectionOrder === "academic") {
        setSectionOrder("academic");
      } else {
        setSectionOrder("experienced");
      }
    } catch (err: unknown) {
      setError(
        (err as Error).message ||
          "Could not extract resume structure. Ensure the PDF contains selectable text (not a scanned image) and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const layoutChoices: Array<{
    id: "modern" | "classic" | "compact";
    label: string;
    sub: string;
  }> = [
    {
      id: "modern",
      label: "Modern Technical",
      sub: "Clean sans-serif (Workday / Greenhouse friendly)",
    },
    {
      id: "classic",
      label: "Harvard Classic Serif",
      sub: "Centered serif header & crisp black dividers",
    },
    {
      id: "compact",
      label: "Compact 1-Page",
      sub: "0.5in tight margins engineered to fit rich histories on 1 page",
    },
  ];

  const prefill = result?.prefillData;
  const contactStatus = prefill
    ? [
        { label: "Name", ok: Boolean(prefill.contactInfo?.fullName) },
        { label: "Email", ok: Boolean(prefill.contactInfo?.email) },
        { label: "Phone", ok: Boolean(prefill.contactInfo?.phone) },
        { label: "Location", ok: Boolean(prefill.contactInfo?.location) },
        { label: "LinkedIn", ok: Boolean(prefill.contactInfo?.linkedin) },
        { label: "Portfolio / GitHub", ok: Boolean(prefill.contactInfo?.portfolio) },
      ]
    : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 text-[#24231F] space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#66635B] hover:text-[#24231F] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Resume Studio
        </button>
      </div>

      <SectionHeader
        eyebrow="Upload to Edit"
        title="Convert Your Resume to Single-Column ATS Format"
        description="Upload any existing resume PDF (Canva, Word, Google Docs, Overleaf, or multi-column layouts). We extract all structured sections cleanly so you can edit inline and export parser-ready PDFs."
      />

      {error && (
        <InlineAlert
          type="error"
          message={error}
          action={
            file && !loading ? (
              <Btn variant="secondary" size="sm" onClick={handleAnalyze}>
                Retry Extraction
              </Btn>
            ) : undefined
          }
        />
      )}

      {!result && (
        <>
          <InlineAlert
            type="info"
            title="What gets preserved during import"
            message="We strip out multi-column tables, decorative bars, and icons while keeping your real contact links, role dates, locations, achievement metrics, projects, and technical skills intact for direct editing."
          />

          <div
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onClick={() => !file && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-10 sm:p-12 text-center transition-colors bg-white ${
              dragging ? "border-[#D96B42] bg-[#FDF3EF]" : "border-[#D8D2C8]"
            } ${!file ? "cursor-pointer hover:border-[#D96B42]/70" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files[0];
              if (f) handleFileSelect(f);
            }}
          >
            <div className="w-12 h-12 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-[#D96B42]" />
            </div>
            {file ? (
              <>
                <p className="text-[#24231F] font-semibold mb-1">{file.name}</p>
                <p className="text-[#66635B] text-xs font-['JetBrains_Mono'] mb-5">
                  {(file.size / 1024).toFixed(0)} KB · PDF ready
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Btn variant="primary" onClick={handleAnalyze} disabled={loading}>
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    {loading ? "Extracting Sections..." : "Extract & Prepare Editor"}
                  </Btn>
                  <Btn
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                  >
                    Replace PDF
                  </Btn>
                </div>
              </>
            ) : (
              <>
                <p className="text-[#24231F] font-semibold mb-1">
                  Drop your resume PDF here, or click to browse
                </p>
                <p className="text-[#66635B] text-xs mb-5">
                  Text-based PDF up to 10 MB · Requires your saved Gemini API key
                </p>
                <Btn variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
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
                if (f) handleFileSelect(f);
              }}
            />
          </div>
        </>
      )}

      {result && prefill && (
        <Panel className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#1E6B43]" />
              <div>
                <h2 className="text-lg font-bold text-[#24231F]">
                  Extracted: {prefill.contactInfo?.fullName || file?.name || "Resume"}
                </h2>
                <p className="text-xs text-[#66635B]">
                  Review detected details below and open in the side-by-side editor to refine formatting.
                </p>
              </div>
            </div>
            <Btn
              variant="ghost"
              size="sm"
              onClick={() => {
                setResult(null);
                setFile(null);
              }}
            >
              Upload Different PDF
            </Btn>
          </div>

          {/* Extracted Contact & Inventory Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66635B]">
                Contact Details Parsed
              </p>
              <div className="flex flex-wrap gap-1.5">
                {contactStatus.map((item) => (
                  <Tag key={item.label} variant={item.ok ? "success" : "warning"}>
                    {item.ok ? "Found:" : "Missing:"} {item.label}
                  </Tag>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66635B]">
                Structured Sections Ready to Edit
              </p>
              <div className="grid grid-cols-2 gap-y-1 text-xs text-[#24231F]">
                <span>Work Experience: <strong>{prefill.experience.length}</strong></span>
                <span>Education: <strong>{prefill.education.length}</strong></span>
                <span>Key Projects: <strong>{prefill.projects.length}</strong></span>
                <span>Skills: <strong>{prefill.skills.length}</strong></span>
                <span>Certifications: <strong>{prefill.certifications.length}</strong></span>
                <span>Summary: <strong>{prefill.summary ? "Included" : "Empty"}</strong></span>
              </div>
            </div>
          </div>

          {/* Detected Tone Note */}
          {result.toneNote && (
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm text-[#24231F] leading-relaxed">
              <span className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#8C887E] block mb-1">
                ATS Assessment Note
              </span>
              {result.toneNote}
            </div>
          )}

          {/* Quick Preview of Parsed Roles / Education */}
          {(prefill.experience.length > 0 || prefill.education.length > 0) && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66635B]">
                Detected History Preview
              </p>
              <div className="divide-y divide-[#E5E0D8] rounded-xl border border-[#E5E0D8] bg-white px-4">
                {prefill.experience.slice(0, 3).map((exp, idx) => (
                  <div key={exp.id || idx} className="py-2.5 flex justify-between gap-3 text-xs">
                    <span className="font-medium text-[#24231F]">
                      {exp.title || "Role"} — <span className="text-[#66635B]">{exp.company}</span>
                    </span>
                    <span className="text-[#66635B] shrink-0 font-['JetBrains_Mono']">
                      {exp.bullets.length} bullets
                    </span>
                  </div>
                ))}
                {prefill.education.slice(0, 2).map((edu, idx) => (
                  <div key={edu.id || idx} className="py-2.5 flex justify-between gap-3 text-xs">
                    <span className="font-medium text-[#24231F]">
                      {edu.degree || "Degree"} — <span className="text-[#66635B]">{edu.institution}</span>
                    </span>
                    <span className="text-[#66635B] shrink-0 font-['JetBrains_Mono']">
                      {[edu.startDate, edu.endDate].filter(Boolean).join("–") || "Education"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inline Template & Ordering Choice */}
          <div className="space-y-4 pt-2 border-t border-[#E5E0D8]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {layoutChoices.map((tpl) => {
                const active = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? "border-[#D96B42] bg-[#FDF3EF]"
                        : "border-[#E5E0D8] bg-white hover:border-[#C0BAAF]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-bold text-[#24231F]">{tpl.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#D96B42]" />}
                    </div>
                    <p className="text-[11px] text-[#66635B] leading-snug">{tpl.sub}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5] px-4 py-3 rounded-xl border border-[#E5E0D8]">
              <div>
                <p className="text-xs font-semibold text-[#24231F]">Recommended Section Order</p>
                <p className="text-[11px] text-[#66635B]">
                  Choose whether Work Experience or Education leads your resume.
                </p>
              </div>
              <div className="flex bg-white p-0.5 rounded-lg border border-[#D8D2C8] text-xs">
                <button
                  type="button"
                  onClick={() => setSectionOrder("experienced")}
                  className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                    sectionOrder === "experienced"
                      ? "bg-[#24231F] text-white"
                      : "text-[#66635B]"
                  }`}
                >
                  Experienced (Work first)
                </button>
                <button
                  type="button"
                  onClick={() => setSectionOrder("academic")}
                  className={`px-3 py-1 rounded-md font-semibold cursor-pointer ${
                    sectionOrder === "academic"
                      ? "bg-[#24231F] text-white"
                      : "text-[#66635B]"
                  }`}
                >
                  Student / New Grad
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap justify-between items-center gap-3">
            {onChooseGallery ? (
              <Btn
                variant="secondary"
                size="sm"
                onClick={() =>
                  onChooseGallery({
                    prefillData: { ...prefill, sectionOrder },
                    toneNote: result.toneNote,
                  })
                }
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Compare Visual Previews
              </Btn>
            ) : (
              <Btn variant="secondary" size="sm" onClick={onCancel}>
                Cancel
              </Btn>
            )}

            <Btn
              variant="primary"
              size="lg"
              onClick={() =>
                onProceed({
                  prefillData: { ...prefill, sectionOrder },
                  toneNote: result.toneNote,
                  templateId: selectedTemplate,
                })
              }
            >
              Open &amp; Edit Resume <ArrowRight className="w-4 h-4" />
            </Btn>
          </div>
        </Panel>
      )}
    </div>
  );
}
