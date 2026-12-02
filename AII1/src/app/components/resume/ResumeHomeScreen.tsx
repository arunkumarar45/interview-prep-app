import React, { useState, useEffect } from "react";
import { apiFetch, apiFetchBlob } from "../../../lib/api";
import {
  FileText,
  Plus,
  Upload,
  Download,
  Copy,
  Trash2,
  Edit3,
  Loader2,
  ArrowRight,
} from "lucide-react";
import type { ResumeFormData } from "../../../types/resume";
import { Panel, SectionHeader, Tag, EmptyState, LoadingState, InlineAlert } from "../design/Primitives";

export interface SavedResumeRecord {
  id: string;
  template_id: string;
  source_mode: string;
  form_data: ResumeFormData;
  generated_content: ResumeFormData;
  created_at: string;
  updated_at: string;
}

export function ResumeHomeScreen({
  navigate: _navigate,
  onSelectResume,
  onStartScratch,
  onStartUpload,
}: {
  navigate: (s: string) => void;
  onSelectResume: (resume: SavedResumeRecord) => void;
  onStartScratch: () => void;
  onStartUpload: () => void;
}) {
  const [resumes, setResumes] = useState<SavedResumeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const loadResumes = async () => {
    setActionError(null);
    try {
      const data = await apiFetch<{ resumes: SavedResumeRecord[] }>("/api/resume/list");
      setResumes(data.resumes ?? []);
    } catch (err) {
      setActionError((err as Error).message || "Unable to load saved resumes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this saved resume permanently?")) return;
    setActionError(null);
    try {
      await apiFetch(`/api/resume/${id}`, { method: "DELETE" });
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setActionError((err as Error).message || "Failed to delete resume.");
    }
  };

  const handleDownload = async (resume: SavedResumeRecord) => {
    setDownloadingId(resume.id);
    setActionError(null);
    try {
      const content = resume.generated_content || resume.form_data;
      const blob = await apiFetchBlob("/api/resume/export-pdf", {
        method: "POST",
        body: JSON.stringify({
          templateId: resume.template_id,
          generatedContent: content,
        }),
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${content?.contactInfo?.fullName || "Resume"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setActionError((err as Error).message || "Failed to export PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDuplicate = async (resume: SavedResumeRecord) => {
    setActionError(null);
    try {
      const data = await apiFetch<{ resume: SavedResumeRecord }>("/api/resume/save", {
        method: "POST",
        body: JSON.stringify({
          templateId: resume.template_id,
          sourceMode: resume.source_mode,
          formData: resume.form_data || resume.generated_content,
          generatedContent: resume.generated_content || resume.form_data,
        }),
      });
      setResumes((prev) => [data.resume, ...prev]);
    } catch (err) {
      setActionError((err as Error).message || "Failed to duplicate resume.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 text-[#24231F] space-y-8">
      <SectionHeader
        eyebrow="Resume Studio"
        title="Build an ATS-Friendly Resume"
        description="Single-column, selectable-text templates designed for clean parser extraction and recruiter readability."
        right={<Tag variant="success">ATS-friendly formatting</Tag>}
      />

      {actionError && <InlineAlert type="error" message={actionError} />}

      {/* Creation Paths */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={onStartUpload}
          className="p-6 rounded-xl border border-[#E5E0D8] bg-white hover:border-[#D96B42] transition-colors text-left cursor-pointer group flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] flex items-center justify-center">
              <Upload className="w-4 h-4 text-[#D96B42]" />
            </div>
            <h2 className="text-lg font-bold text-[#24231F]">Upload Existing Resume to Edit</h2>
            <p className="text-sm text-[#66635B] leading-relaxed">
              Upload any existing PDF (Canva, Word, Overleaf, or multi-column) to extract experience, skills, projects, and dates directly into an editable ATS-friendly layout.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#D96B42] inline-flex items-center gap-1.5">
            Upload PDF to Edit <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          onClick={onStartScratch}
          className="p-6 rounded-xl border border-[#E5E0D8] bg-white hover:border-[#24231F] transition-colors text-left cursor-pointer group flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] flex items-center justify-center">
              <Plus className="w-4 h-4 text-[#24231F]" />
            </div>
            <h2 className="text-lg font-bold text-[#24231F]">Start From Template</h2>
            <p className="text-sm text-[#66635B] leading-relaxed">
              Choose Classic Serif, Modern Clean, or Compact layout. Draft manually or import project details straight from a repository.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#24231F] inline-flex items-center gap-1.5">
            Choose Template <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>

      {/* Saved Resumes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#24231F]">Saved Resumes</h2>
          {!loading && resumes.length > 0 && (
            <span className="text-xs font-['JetBrains_Mono'] text-[#66635B]">
              {resumes.length} saved
            </span>
          )}
        </div>

        {loading ? (
          <LoadingState label="Loading saved resumes..." />
        ) : resumes.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-8 h-8" />}
            title="No saved resumes yet"
            description="Import an existing PDF draft or pick a clean template above to save your first resume."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumes.map((r) => {
              const content = r.generated_content || r.form_data;
              const name = content?.contactInfo?.fullName || "Untitled Resume";
              const updated = new Date(r.updated_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <Panel key={r.id} className="p-5 flex flex-col justify-between gap-4 hover:border-[#C0BAAF] transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Tag variant="neutral" className="uppercase font-['JetBrains_Mono'] text-[10px]">
                        {r.template_id}
                      </Tag>
                      <span className="text-[11px] text-[#66635B] font-['JetBrains_Mono']">{updated}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#24231F] truncate">{name}</h3>
                    <p className="text-xs text-[#66635B] mt-1 capitalize">
                      {r.source_mode.replace("_", " ")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#E5E0D8]">
                    <button
                      onClick={() => onSelectResume(r)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDownload(r)}
                      disabled={downloadingId === r.id}
                      className="p-2 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#FAF8F5] text-[#24231F] transition-colors cursor-pointer disabled:opacity-50"
                      title="Export PDF"
                      aria-label={`Export ${name} PDF`}
                    >
                      {downloadingId === r.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleDuplicate(r)}
                      className="p-2 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#FAF8F5] text-[#24231F] transition-colors cursor-pointer"
                      title="Duplicate"
                      aria-label={`Duplicate ${name}`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="p-2 rounded-lg border border-[#F0C6C4] bg-[#FCEEEE] hover:bg-[#F9DFDE] text-[#B3261E] transition-colors cursor-pointer"
                      title="Delete"
                      aria-label={`Delete ${name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Panel>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
