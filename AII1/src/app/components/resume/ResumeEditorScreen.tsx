import React, { useState, useEffect } from "react";
import { apiFetch, apiFetchBlob } from "../../../lib/api";
import { ClassicTemplate } from "./templates/ClassicTemplate";
import { ModernTemplate } from "./templates/ModernTemplate";
import { CompactTemplate } from "./templates/CompactTemplate";
import {
  Sparkles,
  Save,
  Download,
  Upload,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  FileCode,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import type { SavedResumeRecord } from "./ResumeHomeScreen";
import { AtsAuditModal } from "./AtsAuditModal";
import type {
  ResumeFormData,
  ResumeExperienceItem,
  ResumeEducationItem,
  ResumeProjectItem,
  ResumeCertificationItem,
  ResumeCustomContactField,
  ResumeCustomSection,
  ResumeSectionOrder,
  AtsAuditReport,
} from "../../../types/resume";
import { InlineAlert, Tag, Btn, Panel } from "../design/Primitives";

export interface BulletClassification {
  id: string;
  actionVerb: "strong" | "weak" | "passive";
  quantified: boolean;
  verifiable: "verified" | "unverifiable";
  issues: string[];
  suggestion: string;
}

const defaultFormData: ResumeFormData = {
  contactInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    portfolio: "",
    customFields: [],
  },
  summary: "",
  experience: [
    {
      id: "exp-1",
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      bullets: [""],
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "",
      institution: "",
      location: "",
      startDate: "",
      endDate: "",
      gpa: "",
    },
  ],
  skills: [],
  projects: [],
  certifications: [],
  customSections: [],
  sectionOrder: "experienced",
};

function formatSkillsForInput(skills: string[]): string {
  const clean = Array.isArray(skills) ? skills.map((s) => s.trim()).filter(Boolean) : [];
  if (clean.some((s) => /^[^:]{2,32}:\s+\S/.test(s))) {
    return clean.join("\n");
  }
  return clean.join(", ");
}

function parseSkillsInput(raw: string): string[] {
  if (raw.includes("\n") || raw.includes(";")) {
    return raw
      .split(/[\n;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (/^[^:]{2,32}:\s+\S/.test(raw.trim())) {
    return raw.trim() ? [raw.trim()] : [];
  }
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const INPUT_CLS =
  "w-full bg-white border border-[#D8D2C8] rounded-lg px-3 py-2 text-xs text-[#24231F] placeholder:text-[#8C887E] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15";

function buildNormalizedForm(raw?: ResumeFormData | null): ResumeFormData {
  const src = raw || defaultFormData;
  return {
    contactInfo: {
      ...defaultFormData.contactInfo,
      ...src.contactInfo,
      customFields: Array.isArray(src.contactInfo?.customFields)
        ? src.contactInfo.customFields
        : [],
    },
    summary: src.summary ?? "",
    experience: Array.isArray(src.experience) ? src.experience : [],
    education: Array.isArray(src.education) ? src.education : [],
    skills: Array.isArray(src.skills) ? src.skills : [],
    projects: Array.isArray(src.projects) ? src.projects : [],
    certifications: Array.isArray(src.certifications) ? src.certifications : [],
    customSections: Array.isArray(src.customSections) ? src.customSections : [],
    sectionOrder: src.sectionOrder === "academic" ? "academic" : "experienced",
  };
}

export function ResumeEditorScreen({
  initialResume,
  initialPrefillData,
  initialToneNote,
  initialTemplateId = "modern",
  initialSourceMode = "from_scratch",
  onBack,
  onImportPdf,
}: {
  initialResume?: SavedResumeRecord | null;
  initialPrefillData?: ResumeFormData | null;
  initialToneNote?: string | null;
  initialTemplateId?: "classic" | "modern" | "compact";
  initialSourceMode?: "reference_upload" | "from_scratch";
  onBack: () => void;
  onImportPdf?: () => void;
}) {
  const initialData =
    initialResume?.form_data ||
    initialResume?.generated_content ||
    initialPrefillData ||
    defaultFormData;

  const normalizedInitial = buildNormalizedForm(initialData);

  const [resumeId, setResumeId] = useState<string | undefined>(initialResume?.id);
  const [templateId, setTemplateId] = useState<"classic" | "modern" | "compact">(
    (initialResume?.template_id as "classic" | "modern" | "compact") || initialTemplateId
  );
  const [sourceMode] = useState<string>(initialResume?.source_mode || initialSourceMode);

  const [formData, setFormData] = useState<ResumeFormData>(normalizedInitial);
  const [generatedContent, setGeneratedContent] = useState<ResumeFormData>(
    initialResume?.generated_content
      ? buildNormalizedForm(initialResume.generated_content)
      : normalizedInitial
  );

  useEffect(() => {
    const src =
      initialResume?.form_data ||
      initialResume?.generated_content ||
      initialPrefillData ||
      defaultFormData;
    const nextForm = buildNormalizedForm(src);
    const nextGen = initialResume?.generated_content
      ? buildNormalizedForm(initialResume.generated_content)
      : nextForm;
    setResumeId(initialResume?.id);
    setTemplateId(
      (initialResume?.template_id as "classic" | "modern" | "compact") || initialTemplateId
    );
    setFormData(nextForm);
    setGeneratedContent(nextGen);
    setSkillsText(formatSkillsForInput(nextForm.skills));
  }, [initialResume, initialPrefillData, initialTemplateId]);

  // Mobile View Mode Toggle (< lg)
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    contact: true,
    summary: true,
    experience: true,
    education: true,
    skills: true,
    projects: true,
    certifications: false,
    custom: false,
  });

  const toggleSection = (sec: string) => {
    setOpenSections((prev) => ({ ...prev, [sec]: !prev[sec] }));
  };

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [validatingClaims, setValidatingClaims] = useState(false);
  const [claimAuditResults, setClaimAuditResults] = useState<Record<string, BulletClassification>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Repo project import state
  const [repoMode, setRepoMode] = useState<"zip" | "github">("zip");
  const [repoFile, setRepoFile] = useState<File | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [extractingRepo, setExtractingRepo] = useState(false);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [showRepoImport, setShowRepoImport] = useState(false);

  // ATS Readability Check modal state
  const [atsReport, setAtsReport] = useState<AtsAuditReport | null>(null);
  const [runningAtsCheck, setRunningAtsCheck] = useState(false);
  const [showAtsModal, setShowAtsModal] = useState(false);

  // Sync helper
  const commitFormData = (updater: (prev: ResumeFormData) => ResumeFormData) => {
    setFormData((prev) => {
      const next = updater(prev);
      setGeneratedContent(next);
      return next;
    });
  };

  // Contact
  const updateContact = (
    key: "fullName" | "email" | "phone" | "location" | "linkedin" | "portfolio",
    value: string
  ) => {
    commitFormData((prev) => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, [key]: value },
    }));
  };

  const addCustomContactField = () => {
    const newField: ResumeCustomContactField = {
      id: `cf-${Date.now()}`,
      label: "",
      value: "",
    };
    commitFormData((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        customFields: [...(prev.contactInfo.customFields ?? []), newField],
      },
    }));
  };

  const updateCustomContactField = (
    id: string,
    field: "label" | "value",
    val: string
  ) => {
    commitFormData((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        customFields: (prev.contactInfo.customFields ?? []).map((cf) =>
          cf.id === id ? { ...cf, [field]: val } : cf
        ),
      },
    }));
  };

  const removeCustomContactField = (id: string) => {
    commitFormData((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        customFields: (prev.contactInfo.customFields ?? []).filter((cf) => cf.id !== id),
      },
    }));
  };

  const updateSummary = (val: string) => {
    commitFormData((prev) => ({ ...prev, summary: val }));
  };

  // Experience
  const addExperience = () => {
    const newItem: ResumeExperienceItem = {
      id: `exp-${Date.now()}`,
      title: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      bullets: [""],
    };
    commitFormData((prev) => ({ ...prev, experience: [...prev.experience, newItem] }));
  };

  const removeExperience = (id: string) => {
    commitFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
  };

  const updateExpField = (id: string, field: keyof ResumeExperienceItem, val: any) => {
    commitFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
    }));
  };

  const addExpBullet = (expId: string) => {
    commitFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((e) =>
        e.id === expId ? { ...e, bullets: [...e.bullets, ""] } : e
      ),
    }));
  };

  const updateExpBullet = (expId: string, bIdx: number, val: string) => {
    commitFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => {
        if (e.id !== expId) return e;
        const nextBullets = [...e.bullets];
        nextBullets[bIdx] = val;
        return { ...e, bullets: nextBullets };
      }),
    }));
  };

  const removeExpBullet = (expId: string, bIdx: number) => {
    commitFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((e) =>
        e.id === expId ? { ...e, bullets: e.bullets.filter((_, i) => i !== bIdx) } : e
      ),
    }));
  };

  // Education
  const addEducation = () => {
    const newItem: ResumeEducationItem = {
      id: `edu-${Date.now()}`,
      degree: "",
      institution: "",
      location: "",
      startDate: "",
      endDate: "",
      gpa: "",
    };
    commitFormData((prev) => ({ ...prev, education: [...prev.education, newItem] }));
  };

  const removeEducation = (id: string) => {
    commitFormData((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  const updateEduField = (id: string, field: keyof ResumeEducationItem, val: string) => {
    commitFormData((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
    }));
  };

  // Skills
  const [skillsText, setSkillsText] = useState(formatSkillsForInput(normalizedInitial.skills));
  const handleSkillsChange = (val: string) => {
    setSkillsText(val);
    const arr = parseSkillsInput(val);
    commitFormData((prev) => ({ ...prev, skills: arr }));
  };

  const handleSectionOrderChange = (order: ResumeSectionOrder) => {
    commitFormData((prev) => ({ ...prev, sectionOrder: order }));
  };

  // Projects
  const addManualProject = () => {
    const newItem: ResumeProjectItem = {
      id: `proj-${Date.now()}`,
      name: "",
      techStack: "",
      bullets: [""],
      source: "manual",
    };
    commitFormData((prev) => ({ ...prev, projects: [...prev.projects, newItem] }));
  };

  const removeProject = (id: string) => {
    commitFormData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const updateProjField = (id: string, field: keyof ResumeProjectItem, val: any) => {
    commitFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, [field]: val } : p)),
    }));
  };

  const addProjBullet = (projId: string) => {
    commitFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projId ? { ...p, bullets: [...p.bullets, ""] } : p
      ),
    }));
  };

  const updateProjBullet = (projId: string, bIdx: number, val: string) => {
    commitFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projId) return p;
        const nextBullets = [...p.bullets];
        nextBullets[bIdx] = val;
        return { ...p, bullets: nextBullets };
      }),
    }));
  };

  const removeProjBullet = (projId: string, bIdx: number) => {
    commitFormData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projId ? { ...p, bullets: p.bullets.filter((_, i) => i !== bIdx) } : p
      ),
    }));
  };

  // Certifications
  const addCertification = () => {
    const newItem: ResumeCertificationItem = {
      id: `cert-${Date.now()}`,
      name: "",
      issuer: "",
      date: "",
    };
    commitFormData((prev) => ({
      ...prev,
      certifications: [...prev.certifications, newItem],
    }));
  };

  const removeCertification = (id: string) => {
    commitFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((c) => c.id !== id),
    }));
  };

  const updateCertField = (id: string, field: keyof ResumeCertificationItem, val: string) => {
    commitFormData((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    }));
  };

  // Custom / Extra Sections
  const addCustomSection = (presetTitle = "") => {
    const newSec: ResumeCustomSection = {
      id: `sec-${Date.now()}`,
      title: presetTitle,
      items: [""],
    };
    setOpenSections((prev) => ({ ...prev, custom: true }));
    commitFormData((prev) => ({
      ...prev,
      customSections: [...(prev.customSections ?? []), newSec],
    }));
  };

  const removeCustomSection = (id: string) => {
    commitFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).filter((s) => s.id !== id),
    }));
  };

  const updateCustomSectionTitle = (id: string, title: string) => {
    commitFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).map((s) =>
        s.id === id ? { ...s, title } : s
      ),
    }));
  };

  const addCustomSectionItem = (secId: string) => {
    commitFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).map((s) =>
        s.id === secId ? { ...s, items: [...s.items, ""] } : s
      ),
    }));
  };

  const updateCustomSectionItem = (secId: string, itemIdx: number, val: string) => {
    commitFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).map((s) => {
        if (s.id !== secId) return s;
        const nextItems = [...s.items];
        nextItems[itemIdx] = val;
        return { ...s, items: nextItems };
      }),
    }));
  };

  const removeCustomSectionItem = (secId: string, itemIdx: number) => {
    commitFormData((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).map((s) =>
        s.id === secId ? { ...s, items: s.items.filter((_, i) => i !== itemIdx) } : s
      ),
    }));
  };

  // Repo extraction
  const handleExtractProjectFromRepo = async () => {
    setExtractingRepo(true);
    setRepoError(null);
    try {
      let body: any;
      if (repoMode === "zip") {
        if (!repoFile) throw new Error("Please select a ZIP file.");
        if (repoFile.size > 20 * 1024 * 1024) throw new Error("ZIP exceeds 20 MB limit.");
        const fd = new FormData();
        fd.append("zip", repoFile);
        body = fd;
      } else {
        if (!githubUrl.trim()) throw new Error("Please enter a GitHub repository URL.");
        body = JSON.stringify({ githubUrl: githubUrl.trim() });
      }

      const res = await apiFetch<{
        projectName: string;
        techStack: string;
        bullets: string[];
      }>("/api/resume/project-from-repo", {
        method: "POST",
        body,
      });

      const newRepoProject: ResumeProjectItem = {
        id: `proj-${Date.now()}`,
        name: res.projectName,
        techStack: res.techStack,
        bullets: res.bullets,
        source: "repo",
      };

      commitFormData((prev) => ({ ...prev, projects: [newRepoProject, ...prev.projects] }));
      setShowRepoImport(false);
      setRepoFile(null);
      setGithubUrl("");
    } catch (err: any) {
      setRepoError(err.message || "Failed to extract project details from repository.");
    } finally {
      setExtractingRepo(false);
    }
  };

  // AI Polish
  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await apiFetch<{ generatedContent: ResumeFormData }>("/api/resume/generate", {
        method: "POST",
        body: JSON.stringify({
          templateId,
          sourceMode,
          formData,
          referenceStructureNote: initialToneNote,
        }),
      });
      setGeneratedContent(buildNormalizedForm(res.generatedContent));
      setFormData(buildNormalizedForm(res.generatedContent));
      if (Array.isArray(res.generatedContent.skills)) {
        setSkillsText(formatSkillsForInput(res.generatedContent.skills));
      }
    } catch (err: any) {
      setError(err.message || "Failed to polish resume content.");
    } finally {
      setGenerating(false);
    }
  };

  // Claim audit
  const handleAuditClaims = async () => {
    setValidatingClaims(true);
    setError(null);
    try {
      const bulletsToValidate: Array<{ id: string; text: string }> = [];
      if (formData.summary?.trim().length > 10) {
        bulletsToValidate.push({ id: "summary", text: formData.summary.trim() });
      }
      formData.experience.forEach((exp) => {
        exp.bullets.forEach((b, idx) => {
          if (b.trim().length > 0) bulletsToValidate.push({ id: `${exp.id}-b-${idx}`, text: b.trim() });
        });
      });
      formData.projects.forEach((proj) => {
        proj.bullets.forEach((b, idx) => {
          if (b.trim().length > 0) bulletsToValidate.push({ id: `${proj.id}-b-${idx}`, text: b.trim() });
        });
      });

      if (bulletsToValidate.length === 0) {
        setError("Add at least one experience or project bullet point before running a bullet audit.");
        return;
      }

      const res = await apiFetch<{ results: BulletClassification[] }>("/api/resume/validate-claims", {
        method: "POST",
        body: JSON.stringify({ bullets: bulletsToValidate.slice(0, 50) }),
      });

      const map: Record<string, BulletClassification> = {};
      if (Array.isArray(res.results)) {
        for (const item of res.results) {
          map[item.id] = item;
        }
      }
      setClaimAuditResults(map);
    } catch (err: any) {
      setError(err.message || "Failed to audit bullet claims.");
    } finally {
      setValidatingClaims(false);
    }
  };

  // Save
  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaveSuccess(false);
    try {
      const res = await apiFetch<{ resume: SavedResumeRecord }>("/api/resume/save", {
        method: "POST",
        body: JSON.stringify({
          id: resumeId,
          templateId,
          sourceMode,
          formData,
          generatedContent,
        }),
      });
      setResumeId(res.resume.id);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save resume.");
    } finally {
      setSaving(false);
    }
  };

  // Export PDF
  const handleDownloadPdf = async () => {
    setDownloading(true);
    setError(null);
    try {
      const blob = await apiFetchBlob("/api/resume/export-pdf", {
        method: "POST",
        body: JSON.stringify({
          templateId,
          generatedContent,
        }),
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${generatedContent.contactInfo?.fullName || "Resume"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || "Failed to download PDF. Please check your entries and try again.");
    } finally {
      setDownloading(false);
    }
  };

  // Readability Audit
  const handleRunAtsCheck = async () => {
    setShowAtsModal(true);
    setRunningAtsCheck(true);
    setError(null);
    try {
      const report = await apiFetch<AtsAuditReport>("/api/resume/validate-ats", {
        method: "POST",
        body: JSON.stringify({
          templateId,
          generatedContent,
        }),
      });
      setAtsReport(report);
    } catch (err: any) {
      setError(err.message || "Failed to run PDF readability check.");
    } finally {
      setRunningAtsCheck(false);
    }
  };

  const TemplateComp =
    templateId === "classic"
      ? ClassicTemplate
      : templateId === "compact"
      ? CompactTemplate
      : ModernTemplate;

  const renderBulletAudit = (key: string) => {
    const audit = claimAuditResults[key];
    if (!audit) return null;
    return (
      <div className="ml-4 p-2.5 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] text-[11px] space-y-1.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Tag variant={audit.actionVerb === "strong" ? "success" : audit.actionVerb === "weak" ? "warning" : "neutral"}>
            {audit.actionVerb} verb
          </Tag>
          <Tag variant={audit.quantified ? "success" : "neutral"}>
            {audit.quantified ? "Quantified" : "Unquantified"}
          </Tag>
          <Tag variant={audit.verifiable === "verified" ? "success" : "warning"}>
            {audit.verifiable}
          </Tag>
        </div>
        {audit.issues.length > 0 && (
          <p className="text-[#9A5B13] flex items-start gap-1">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{audit.issues.join(" • ")}</span>
          </p>
        )}
        {audit.suggestion && (
          <p className="text-[#4A473F] flex items-start gap-1">
            <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D96B42]" />
            <span>{audit.suggestion}</span>
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 text-[#24231F] space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E5E0D8]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#FAF8F5] text-[#24231F] cursor-pointer transition-colors"
            title="Back to Resume Studio"
            aria-label="Back to Resume Studio"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-[#24231F]">Resume Editor</h1>
              <Tag variant="neutral" className="capitalize">
                {sourceMode.replace("_", " ")}
              </Tag>
            </div>
            <p className="text-xs text-[#66635B]">Edits update preview in real time</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {saveSuccess && (
            <Tag variant="success">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </Tag>
          )}
          {onImportPdf && (
            <Btn variant="secondary" size="sm" onClick={onImportPdf}>
              <Upload className="w-3.5 h-3.5 text-[#D96B42]" />
              Upload PDF
            </Btn>
          )}
          <Btn variant="secondary" size="sm" onClick={handleAuditClaims} disabled={validatingClaims}>
            {validatingClaims ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5 text-[#D96B42]" />}
            {validatingClaims ? "Auditing..." : "Audit Bullets"}
          </Btn>
          <Btn variant="secondary" size="sm" onClick={handleRunAtsCheck} disabled={runningAtsCheck}>
            {runningAtsCheck ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5 text-[#1E6B43]" />}
            {runningAtsCheck ? "Checking..." : "ATS Check"}
          </Btn>
          <Btn variant="secondary" size="sm" onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#D96B42]" />}
            {generating ? "Polishing..." : "Polish Writing"}
          </Btn>
          <Btn variant="charcoal" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            {saving ? "Saving..." : "Save"}
          </Btn>
          <Btn variant="primary" size="sm" onClick={handleDownloadPdf} disabled={downloading}>
            {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            {downloading ? "Exporting..." : "Export PDF"}
          </Btn>
        </div>
      </div>

      {/* Bullet Audit Summary */}
      {Object.keys(claimAuditResults).length > 0 && (
        <div className="p-3.5 bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#4A473F]">
            <strong className="text-[#24231F]">Bullet Audit Summary:</strong>
            <span>{Object.keys(claimAuditResults).length} items checked</span>
            <span>·</span>
            <span className="text-[#1E6B43] font-semibold">
              {Object.values(claimAuditResults).filter((r) => r.actionVerb === "strong").length} strong action verbs
            </span>
            <span>·</span>
            <span className="font-semibold text-[#24231F]">
              {Object.values(claimAuditResults).filter((r) => r.quantified).length} quantified
            </span>
            <span>·</span>
            <span className="text-[#9A5B13] font-semibold">
              {Object.values(claimAuditResults).filter((r) => r.issues.length > 0).length} suggestions
            </span>
          </div>
          <button
            onClick={() => setClaimAuditResults({})}
            className="text-xs font-semibold text-[#66635B] hover:text-[#24231F] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && <InlineAlert type="error" message={error} />}

      {/* Mobile Edit / Preview Switcher (< lg) */}
      <div className="lg:hidden flex p-1 rounded-lg bg-[#EFECE6] border border-[#E5E0D8]">
        <button
          onClick={() => setMobilePane("edit")}
          className={`flex-1 py-2 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
            mobilePane === "edit" ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B]"
          }`}
        >
          Edit Sections
        </button>
        <button
          onClick={() => setMobilePane("preview")}
          className={`flex-1 py-2 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
            mobilePane === "preview" ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B]"
          }`}
        >
          Live Document Preview
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Editor (shows first on mobile Edit tab, right or left cleanly on desktop — let's keep Form on left on desktop OR preview sticky on right cleanly!) */}
        <div className={`lg:col-span-6 space-y-4 ${mobilePane === "edit" ? "block" : "hidden lg:block"}`}>
          {/* Contact Information */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("contact")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Contact Information</span>
              {openSections.contact ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.contact && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(
                    [
                      { key: "fullName", label: "Full Name", ph: "Alex Morgan" },
                      { key: "email", label: "Email", ph: "alex@example.com" },
                      { key: "phone", label: "Phone", ph: "(555) 019-2834" },
                      { key: "location", label: "City, State", ph: "San Francisco, CA" },
                      { key: "linkedin", label: "LinkedIn", ph: "linkedin.com/in/alex" },
                      { key: "portfolio", label: "Portfolio / GitHub", ph: "github.com/alex" },
                    ] as const
                  ).map((f) => (
                    <div key={f.key}>
                      <label className="block text-[11px] font-semibold text-[#66635B] mb-1">
                        {f.label}
                      </label>
                      <input
                        type="text"
                        value={formData.contactInfo[f.key] || ""}
                        onChange={(e) => updateContact(f.key, e.target.value)}
                        placeholder={f.ph}
                        className={INPUT_CLS}
                      />
                    </div>
                  ))}
                </div>

                {/* Extra Contact Columns / Links */}
                {(formData.contactInfo.customFields ?? []).length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-[#E5E0D8]">
                    <p className="text-[11px] font-semibold text-[#66635B]">
                      Extra Contact Fields / Coding Profiles
                    </p>
                    {(formData.contactInfo.customFields ?? []).map((cf) => (
                      <div key={cf.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={cf.label}
                          onChange={(e) => updateCustomContactField(cf.id, "label", e.target.value)}
                          placeholder="Label (e.g. LeetCode)"
                          className={`${INPUT_CLS} sm:col-span-4`}
                        />
                        <input
                          type="text"
                          value={cf.value}
                          onChange={(e) => updateCustomContactField(cf.id, "value", e.target.value)}
                          placeholder="URL or handle (e.g. leetcode.com/u/alex)"
                          className={`${INPUT_CLS} sm:col-span-7`}
                        />
                        <button
                          type="button"
                          onClick={() => removeCustomContactField(cf.id)}
                          className="p-1.5 text-[#8C887E] hover:text-[#B3261E] cursor-pointer sm:col-span-1 justify-self-end"
                          aria-label="Remove extra contact field"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={addCustomContactField}
                  className="text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Extra Contact Field / Profile Link
                </button>
              </div>
            )}
          </Panel>

          {/* Professional Summary */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("summary")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Professional Summary</span>
              {openSections.summary ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.summary && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-2">
                <textarea
                  rows={3}
                  value={formData.summary}
                  onChange={(e) => updateSummary(e.target.value)}
                  placeholder="Write a 2–3 sentence overview highlighting core engineering skills and impact..."
                  className={`${INPUT_CLS} resize-none leading-relaxed`}
                />
                {renderBulletAudit("summary")}
              </div>
            )}
          </Panel>

          {/* Work Experience */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("experience")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Work Experience ({formData.experience.length})</span>
              {openSections.experience ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.experience && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-4">
                {formData.experience.map((exp) => (
                  <div key={exp.id} className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] relative space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#24231F]">
                        {exp.title || "Role Entry"}
                      </span>
                      <button
                        onClick={() => removeExperience(exp.id)}
                        className="text-[#66635B] hover:text-[#B3261E] p-1 cursor-pointer"
                        title="Remove role"
                        aria-label="Remove experience entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Job Title</label>
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) => updateExpField(exp.id, "title", e.target.value)}
                          placeholder="Software Engineer"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Company</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => updateExpField(exp.id, "company", e.target.value)}
                          placeholder="Acme Corp"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Location (Optional)</label>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) => updateExpField(exp.id, "location", e.target.value)}
                          placeholder="San Francisco, CA or Remote"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Start Date</label>
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={(e) => updateExpField(exp.id, "startDate", e.target.value)}
                          placeholder="Jan 2023"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">End Date</label>
                        <input
                          type="text"
                          value={exp.endDate}
                          onChange={(e) => updateExpField(exp.id, "endDate", e.target.value)}
                          placeholder="Present"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="block text-[11px] font-semibold text-[#66635B]">Achievement Bullets</label>
                      {exp.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[#8C887E] text-xs">•</span>
                            <input
                              type="text"
                              value={bullet}
                              onChange={(e) => updateExpBullet(exp.id, bIdx, e.target.value)}
                              placeholder="Built REST API service cutting checkout latency by 30%..."
                              className={INPUT_CLS}
                            />
                            <button
                              onClick={() => removeExpBullet(exp.id, bIdx)}
                              className="text-[#8C887E] hover:text-[#B3261E] px-1.5 py-1 cursor-pointer text-sm"
                              aria-label="Remove bullet"
                            >
                              ×
                            </button>
                          </div>
                          {renderBulletAudit(`${exp.id}-b-${bIdx}`)}
                        </div>
                      ))}
                      <button
                        onClick={() => addExpBullet(exp.id)}
                        className="text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] cursor-pointer pt-1"
                      >
                        + Add Bullet
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  onClick={addExperience}
                  className="w-full py-2.5 rounded-lg border border-dashed border-[#D8D2C8] hover:border-[#D96B42] text-xs font-semibold text-[#24231F] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Experience Role
                </button>
              </div>
            )}
          </Panel>

          {/* Projects (Manual + Code Import) */}
          <Panel className="overflow-hidden">
            <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F5] border-b border-[#E5E0D8]">
              <button
                onClick={() => toggleSection("projects")}
                className="font-bold text-[#24231F] text-sm flex items-center gap-2 cursor-pointer"
              >
                <span>Projects ({formData.projects.length})</span>
                {openSections.projects ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
              </button>
              <button
                onClick={() => {
                  setOpenSections((prev) => ({ ...prev, projects: true }));
                  setShowRepoImport((v) => !v);
                }}
                className="px-3 py-1 rounded-md border border-[#D8D2C8] bg-white hover:border-[#D96B42] text-xs font-semibold text-[#24231F] flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <FileCode className="w-3.5 h-3.5 text-[#D96B42]" /> Import from Repo
              </button>
            </div>

            {openSections.projects && (
              <div className="p-5 space-y-4">
                {showRepoImport && (
                  <div className="p-4 rounded-lg bg-[#FDF3EF] border border-[#F3CFC0] space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#24231F]">Extract Project Summary from Codebase</span>
                      <button onClick={() => setShowRepoImport(false)} className="text-[#66635B] hover:text-[#24231F] cursor-pointer">
                        Close
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setRepoMode("zip")}
                        className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                          repoMode === "zip" ? "bg-[#24231F] text-white" : "bg-white text-[#66635B] border border-[#D8D2C8]"
                        }`}
                      >
                        ZIP Archive
                      </button>
                      <button
                        onClick={() => setRepoMode("github")}
                        className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                          repoMode === "github" ? "bg-[#24231F] text-white" : "bg-white text-[#66635B] border border-[#D8D2C8]"
                        }`}
                      >
                        GitHub URL
                      </button>
                    </div>
                    {repoError && <InlineAlert type="error" message={repoError} />}
                    {repoMode === "zip" ? (
                      <input
                        type="file"
                        accept=".zip"
                        onChange={(e) => setRepoFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-[#24231F] bg-white border border-[#D8D2C8] rounded-lg p-2"
                      />
                    ) : (
                      <input
                        type="url"
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                        placeholder="https://github.com/username/repository"
                        className={INPUT_CLS}
                      />
                    )}
                    <Btn
                      variant="primary"
                      size="sm"
                      className="w-full"
                      onClick={handleExtractProjectFromRepo}
                      disabled={extractingRepo}
                    >
                      {extractingRepo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      {extractingRepo ? "Reading Repository..." : "Generate Grounded Project Bullets"}
                    </Btn>
                  </div>
                )}

                {formData.projects.map((proj) => (
                  <div key={proj.id} className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#24231F]">
                          {proj.name || "Project Entry"}
                        </span>
                        {proj.source === "repo" && <Tag variant="success">From Codebase</Tag>}
                      </div>
                      <button
                        onClick={() => removeProject(proj.id)}
                        className="text-[#66635B] hover:text-[#B3261E] p-1 cursor-pointer"
                        aria-label="Remove project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Project Name</label>
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) => updateProjField(proj.id, "name", e.target.value)}
                          placeholder="Distributed Task Queue"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Tech Stack</label>
                        <input
                          type="text"
                          value={proj.techStack}
                          onChange={(e) => updateProjField(proj.id, "techStack", e.target.value)}
                          placeholder="Go, Redis, PostgreSQL"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-[#66635B]">Bullets</label>
                      {proj.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[#8C887E] text-xs">•</span>
                            <input
                              type="text"
                              value={bullet}
                              onChange={(e) => updateProjBullet(proj.id, bIdx, e.target.value)}
                              placeholder="Implemented worker pool handling retries and dead-letter queue..."
                              className={INPUT_CLS}
                            />
                            <button
                              onClick={() => removeProjBullet(proj.id, bIdx)}
                              className="text-[#8C887E] hover:text-[#B3261E] px-1.5 py-1 cursor-pointer text-sm"
                              aria-label="Remove project bullet"
                            >
                              ×
                            </button>
                          </div>
                          {renderBulletAudit(`${proj.id}-b-${bIdx}`)}
                        </div>
                      ))}
                      <button
                        onClick={() => addProjBullet(proj.id)}
                        className="text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] cursor-pointer pt-1"
                      >
                        + Add Bullet
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  onClick={addManualProject}
                  className="w-full py-2.5 rounded-lg border border-dashed border-[#D8D2C8] hover:border-[#D96B42] text-xs font-semibold text-[#24231F] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project Entry
                </button>
              </div>
            )}
          </Panel>

          {/* Education */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("education")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Education ({formData.education.length})</span>
              {openSections.education ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.education && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-4">
                {formData.education.map((edu) => (
                  <div key={edu.id} className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] relative">
                    <button
                      onClick={() => removeEducation(edu.id)}
                      className="absolute top-3 right-3 text-[#66635B] hover:text-[#B3261E] p-1 cursor-pointer"
                      aria-label="Remove education"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-6">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Degree</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateEduField(edu.id, "degree", e.target.value)}
                          placeholder="B.Tech in Computer Science"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Institution</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateEduField(edu.id, "institution", e.target.value)}
                          placeholder="University Name"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Campus Location (Optional)</label>
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) => updateEduField(edu.id, "location", e.target.value)}
                          placeholder="Berkeley, CA"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">Start Year</label>
                        <input
                          type="text"
                          value={edu.startDate}
                          onChange={(e) => updateEduField(edu.id, "startDate", e.target.value)}
                          placeholder="2022"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">End Year</label>
                        <input
                          type="text"
                          value={edu.endDate}
                          onChange={(e) => updateEduField(edu.id, "endDate", e.target.value)}
                          placeholder="2026"
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#66635B] mb-1">GPA (Optional)</label>
                        <input
                          type="text"
                          value={edu.gpa || ""}
                          onChange={(e) => updateEduField(edu.id, "gpa", e.target.value)}
                          placeholder="8.8 / 10"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  onClick={addEducation}
                  className="w-full py-2.5 rounded-lg border border-dashed border-[#D8D2C8] hover:border-[#D96B42] text-xs font-semibold text-[#24231F] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Education
                </button>
              </div>
            )}
          </Panel>

          {/* Skills */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("skills")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Technical Skills</span>
              {openSections.skills ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.skills && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-2">
                <label className="block text-[11px] font-semibold text-[#66635B]">
                  Technical Skills (comma-separated, or one categorized row per line)
                </label>
                <textarea
                  rows={3}
                  value={skillsText}
                  onChange={(e) => handleSkillsChange(e.target.value)}
                  placeholder={"Languages: TypeScript, Python, Go, SQL\nFrameworks & Cloud: React, Node.js, PostgreSQL, Docker"}
                  className={`${INPUT_CLS} resize-y leading-relaxed`}
                />
                <p className="text-[11px] text-[#66635B]">
                  Tip: Use <code className="font-['JetBrains_Mono'] bg-[#FAF8F5] px-1 rounded">Category: skill1, skill2</code> on separate lines for clean recruiter-scannable grouping.
                </p>
              </div>
            )}
          </Panel>

          {/* Certifications */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("certifications")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Certifications ({formData.certifications.length})</span>
              {openSections.certifications ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.certifications && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-3">
                {formData.certifications.map((cert) => (
                  <div key={cert.id} className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end relative">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#66635B] mb-1">Certification</label>
                      <input
                        type="text"
                        value={cert.name}
                        onChange={(e) => updateCertField(cert.id, "name", e.target.value)}
                        placeholder="AWS Developer Associate"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#66635B] mb-1">Issuer</label>
                      <input
                        type="text"
                        value={cert.issuer}
                        onChange={(e) => updateCertField(cert.id, "issuer", e.target.value)}
                        placeholder="Amazon Web Services"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label className="block text-[10px] font-semibold text-[#66635B] mb-1">Year</label>
                        <input
                          type="text"
                          value={cert.date}
                          onChange={(e) => updateCertField(cert.id, "date", e.target.value)}
                          placeholder="2025"
                          className={INPUT_CLS}
                        />
                      </div>
                      <button
                        onClick={() => removeCertification(cert.id)}
                        className="p-2 text-[#66635B] hover:text-[#B3261E] cursor-pointer"
                        aria-label="Remove certification"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  onClick={addCertification}
                  className="w-full py-2.5 rounded-lg border border-dashed border-[#D8D2C8] hover:border-[#D96B42] text-xs font-semibold text-[#24231F] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Certification
                </button>
              </div>
            )}
          </Panel>

          {/* Extra / Custom Sections */}
          <Panel className="overflow-hidden">
            <button
              onClick={() => toggleSection("custom")}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left font-bold text-[#24231F] text-sm bg-[#FAF8F5] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              <span>Extra Sections ({(formData.customSections ?? []).length})</span>
              {openSections.custom ? <ChevronUp className="w-4 h-4 text-[#66635B]" /> : <ChevronDown className="w-4 h-4 text-[#66635B]" />}
            </button>
            {openSections.custom && (
              <div className="p-5 border-t border-[#E5E0D8] space-y-4">
                <p className="text-[11px] text-[#66635B]">
                  Add optional single-column resume sections such as Achievements, Coursework, Leadership, Languages, or Publications.
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Achievements & Awards",
                    "Relevant Coursework",
                    "Leadership & Volunteering",
                    "Languages",
                    "Publications",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => addCustomSection(preset)}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#FAF8F5] border border-[#D8D2C8] hover:border-[#D96B42] text-[#24231F] cursor-pointer transition-colors"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>

                {(formData.customSections ?? []).map((sec) => (
                  <div key={sec.id} className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => updateCustomSectionTitle(sec.id, e.target.value)}
                        placeholder="Section Heading (e.g. Achievements & Awards)"
                        className={`${INPUT_CLS} font-semibold`}
                      />
                      <button
                        type="button"
                        onClick={() => removeCustomSection(sec.id)}
                        className="p-1.5 text-[#66635B] hover:text-[#B3261E] cursor-pointer shrink-0"
                        aria-label="Remove custom section"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      {sec.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-[#8C887E] text-xs">•</span>
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateCustomSectionItem(sec.id, idx, e.target.value)}
                            placeholder="Won 1st Place in National Hackathon among 240 teams..."
                            className={INPUT_CLS}
                          />
                          <button
                            type="button"
                            onClick={() => removeCustomSectionItem(sec.id, idx)}
                            className="text-[#8C887E] hover:text-[#B3261E] px-1.5 py-1 cursor-pointer text-sm"
                            aria-label="Remove custom section item"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addCustomSectionItem(sec.id)}
                        className="text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] cursor-pointer pt-0.5"
                      >
                        + Add Bullet Item
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addCustomSection("")}
                  className="w-full py-2.5 rounded-lg border border-dashed border-[#D8D2C8] hover:border-[#D96B42] text-xs font-semibold text-[#24231F] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Custom Section
                </button>
              </div>
            )}
          </Panel>
        </div>

        {/* Sticky Live Paper Preview */}
        <div
          className={`lg:col-span-6 bg-[#EFECE6] border border-[#E5E0D8] rounded-xl p-4 sm:p-5 lg:sticky lg:top-6 ${
            mobilePane === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-[#D8D2C8]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4A473F] font-['JetBrains_Mono']">
                Document Preview
              </span>
              <Tag variant="success">1:1 Selectable PDF</Tag>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-white p-0.5 rounded-lg border border-[#D8D2C8] text-[11px]">
                <button
                  type="button"
                  onClick={() => handleSectionOrderChange("experienced")}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    (generatedContent.sectionOrder || "experienced") === "experienced"
                      ? "bg-[#24231F] text-[#F4F1EA]"
                      : "text-[#66635B] hover:text-[#24231F]"
                  }`}
                >
                  Work First
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionOrderChange("academic")}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    generatedContent.sectionOrder === "academic"
                      ? "bg-[#24231F] text-[#F4F1EA]"
                      : "text-[#66635B] hover:text-[#24231F]"
                  }`}
                >
                  Edu First
                </button>
              </div>
              <div className="flex bg-white p-1 rounded-lg border border-[#D8D2C8] text-xs">
                {(["modern", "classic", "compact"] as const).map((tId) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setTemplateId(tId)}
                    className={`px-3 py-1 rounded-md capitalize font-semibold transition-colors cursor-pointer ${
                      templateId === tId
                        ? "bg-[#24231F] text-[#F4F1EA]"
                        : "text-[#66635B] hover:text-[#24231F]"
                    }`}
                  >
                    {tId}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {(() => {
            const c = generatedContent.contactInfo;
            const contactCount = [c?.fullName, c?.email, c?.phone, c?.location, c?.linkedin || c?.portfolio].filter(
              (v) => Boolean(v?.trim())
            ).length;
            const bulletCount =
              generatedContent.experience.reduce((n, e) => n + e.bullets.filter((b) => b.trim()).length, 0) +
              generatedContent.projects.reduce((n, p) => n + p.bullets.filter((b) => b.trim()).length, 0);
            const wordCount = JSON.stringify(generatedContent).split(/\s+/).filter(Boolean).length;
            return (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A473F] bg-white/80 border border-[#D8D2C8] rounded-lg px-3 py-1.5 mb-3">
                <span>Contact completeness: <strong>{contactCount}/5</strong></span>
                <span>Achievement bullets: <strong>{bulletCount}</strong></span>
                <span>
                  Density: <strong>{wordCount > 560 && templateId !== "compact" ? "Consider Compact layout" : "Clean fit"}</strong>
                </span>
              </div>
            );
          })()}

          <div className="overflow-auto max-h-[750px] rounded-md shadow-sm border border-[#D8D2C8]">
            <TemplateComp data={generatedContent} />
          </div>
        </div>
      </div>

      {showAtsModal && (
        <AtsAuditModal
          report={atsReport}
          loading={runningAtsCheck}
          onClose={() => setShowAtsModal(false)}
          onExport={handleDownloadPdf}
        />
      )}
    </div>
  );
}
