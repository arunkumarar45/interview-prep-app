import React, { useState, useRef, useEffect } from "react";
import {
  FolderArchive,
  Github,
  Upload,
  FileCode2,
  ChevronDown,
  ChevronRight,
  Mic2,
  MessageSquare,
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  GitBranch,
  Database,
  Webhook,
  Code2,
  RefreshCw,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { analytics } from "../../../lib/analytics";
import {
  Btn,
  Panel,
  Tag,
  InlineAlert,
  EmptyState,
  SectionHeader,
  FIELD_CLASS,
} from "../design/Primitives";
import type { Screen, ProjectAnalysis } from "./types";
import type { ProjectQuestionPracticeContext } from "../project/ProjectQuestionPracticeScreen";
import type { ProjectPitchPracticeContext } from "../project/ProjectPitchPracticeScreen";

const MAX_ZIP_BYTES = 20 * 1024 * 1024;
const GITHUB_URL_RE = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/.*)?$/;

export interface StoredProjectRecord {
  id: string;
  created_at: string;
  sourceLabel: string;
  repoName: string;
  summary: string;
  stack: string[];
  analysis: ProjectAnalysis;
}

function getStorageKey(userId?: string): string {
  return `interviewprep_projects_${userId || "anon"}`;
}

export function getStoredProjects(userId?: string): StoredProjectRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredProject(
  userId: string | undefined,
  analysis: ProjectAnalysis
): StoredProjectRecord {
  const repoName = analysis.repoName || analysis.sourceLabel || "Analyzed Project";
  const record: StoredProjectRecord = {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
    sourceLabel: analysis.sourceLabel || repoName,
    repoName,
    summary: analysis.summary || "",
    stack: Array.isArray(analysis.stack) ? analysis.stack : [],
    analysis,
  };
  if (typeof window === "undefined") return record;
  try {
    const existing = getStoredProjects(userId);
    const updated = [record, ...existing].slice(0, 20);
    localStorage.setItem(getStorageKey(userId), JSON.stringify(updated));
  } catch {
    // ignore storage quota failures
  }
  return record;
}

// ─── Project Upload Screen ───────────────────────────────────────────────────

export function ProjectUploadScreen({
  navigate,
  user,
  onResults,
}: {
  navigate: (s: Screen) => void;
  user?: { id: string; email: string };
  onResults: (res: ProjectAnalysis) => void;
}) {
  const [sourceType, setSourceType] = useState<"zip" | "github">("zip");
  const [file, setFile] = useState<File | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recentProjects, setRecentProjects] = useState<StoredProjectRecord[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const phases = [
    "Unpacking source tree and filtering build directories",
    "Mapping stack, architecture, endpoints, and data flow",
    "Grounding defense questions in real code snippets",
  ];

  useEffect(() => {
    setRecentProjects(getStoredProjects(user?.id));
  }, [user?.id]);

  useEffect(() => {
    if (!loading) {
      setPhaseIdx(0);
      return;
    }
    const t1 = setTimeout(() => setPhaseIdx(1), 3500);
    const t2 = setTimeout(() => setPhaseIdx(2), 9000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  const validateAndSelectZip = (candidate: File | null) => {
    setError(null);
    if (!candidate) return;
    if (!candidate.name.toLowerCase().endsWith(".zip")) {
      setError("Only .zip archives are supported. Compress your project folder as a .zip file.");
      return;
    }
    if (candidate.size === 0) {
      setError("The selected ZIP file is empty (0 bytes).");
      return;
    }
    if (candidate.size > MAX_ZIP_BYTES) {
      const sizeMb = (candidate.size / (1024 * 1024)).toFixed(1);
      setError(
        `This ZIP archive is ${sizeMb} MB, exceeding the 20 MB limit. Remove node_modules, build artifacts, or large media and try again.`
      );
      return;
    }
    setFile(candidate);
  };

  const handleAnalyze = async () => {
    setError(null);

    if (sourceType === "zip") {
      if (!file) {
        setError("Select a .zip archive of your project first.");
        return;
      }
    } else {
      const trimmed = githubUrl.trim();
      if (!trimmed) {
        setError("Enter a public GitHub repository URL.");
        return;
      }
      if (!GITHUB_URL_RE.test(trimmed)) {
        setError(
          "Enter a valid public GitHub repository URL (e.g. https://github.com/owner/repository)."
        );
        return;
      }
    }

    setLoading(true);
    try {
      let data: ProjectAnalysis;
      if (sourceType === "zip" && file) {
        const formData = new FormData();
        formData.append("zip", file);
        data = await apiFetch<ProjectAnalysis>("/api/project/analyze", {
          method: "POST",
          body: formData,
        });
      } else {
        data = await apiFetch<ProjectAnalysis>("/api/project/analyze", {
          method: "POST",
          body: JSON.stringify({ githubUrl: githubUrl.trim() }),
        });
      }

      saveStoredProject(user?.id, data);
      setRecentProjects(getStoredProjects(user?.id));
      analytics.track("project_analyzed", { source: sourceType });
      onResults(data);
      navigate("project-results");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to analyze project.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Project Defense"
        title="Analyze Your Codebase"
        description="Upload a repository ZIP or link a public GitHub repo to extract real architecture details and practice grounded defense questions."
      />

      {error && (
        <InlineAlert
          type="error"
          title="Analysis could not be completed"
          message={error}
          action={
            <Btn variant="secondary" size="sm" onClick={handleAnalyze} disabled={loading}>
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </Btn>
          }
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload / URL workbench */}
        <div className="lg:col-span-7 space-y-5">
          <Panel className="p-6 space-y-6">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-[#8C887E] block mb-2.5">
                Repository Source
              </span>
              <div className="inline-flex p-1 bg-[#EFECE6] rounded-lg border border-[#E5E0D8]">
                <button
                  type="button"
                  onClick={() => {
                    setSourceType("zip");
                    setError(null);
                  }}
                  disabled={loading}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    sourceType === "zip"
                      ? "bg-[#FFFFFF] text-[#24231F] shadow-xs"
                      : "text-[#66635B] hover:text-[#24231F]"
                  }`}
                >
                  <FolderArchive className="w-4 h-4 text-[#D96B42]" />
                  ZIP Archive
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSourceType("github");
                    setError(null);
                  }}
                  disabled={loading}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    sourceType === "github"
                      ? "bg-[#FFFFFF] text-[#24231F] shadow-xs"
                      : "text-[#66635B] hover:text-[#24231F]"
                  }`}
                >
                  <Github className="w-4 h-4 text-[#24231F]" />
                  GitHub URL
                </button>
              </div>
            </div>

            {sourceType === "zip" ? (
              <div>
                <label className="text-sm font-medium text-[#24231F] block mb-2">
                  Project Archive (.zip)
                </label>
                <div
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const dropped = e.dataTransfer.files?.[0] ?? null;
                    validateAndSelectZip(dropped);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                    dragOver
                      ? "border-[#D96B42] bg-[#FDF3EF]"
                      : file
                        ? "border-[#1E6B43]/40 bg-[#FAF8F5]"
                        : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#D96B42]/60"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".zip,application/zip"
                    onChange={(e) => validateAndSelectZip(e.target.files?.[0] ?? null)}
                    className="hidden"
                  />
                  <div className="w-11 h-11 rounded-lg bg-[#FFFFFF] border border-[#E5E0D8] flex items-center justify-center mx-auto mb-3">
                    <Upload className="w-5 h-5 text-[#D96B42]" />
                  </div>
                  {file ? (
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#24231F]">{file.name}</p>
                      <p className="text-xs text-[#66635B]">
                        {(file.size / 1024).toFixed(0)} KB — Ready to inspect (click to replace)
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-[#24231F]">
                        Drop your project .zip here, or click to browse
                      </p>
                      <p className="text-xs text-[#66635B]">
                        Maximum archive size: 20 MB. Nested traversal paths are rejected automatically.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="github-repo-url" className="text-sm font-medium text-[#24231F] block mb-2">
                  Public GitHub Repository URL
                </label>
                <input
                  id="github-repo-url"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/project-name"
                  disabled={loading}
                  className={FIELD_CLASS}
                />
                <p className="text-xs text-[#66635B] mt-2">
                  Supports public repositories on GitHub (`main` / default branch). Private repos should be uploaded as a ZIP archive instead.
                </p>
              </div>
            )}

            {loading ? (
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] space-y-3">
                <div className="flex items-center justify-between text-xs text-[#66635B]">
                  <span className="font-medium text-[#24231F]">Inspecting repository...</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Typically 15–35s
                  </span>
                </div>
                <div className="space-y-2">
                  {phases.map((label, i) => {
                    const done = i < phaseIdx;
                    const active = i === phaseIdx;
                    return (
                      <div key={label} className="flex items-center gap-2.5 text-sm">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            done
                              ? "bg-[#1E6B43]"
                              : active
                                ? "bg-[#D96B42] animate-pulse"
                                : "bg-[#E5E0D8]"
                          }`}
                        />
                        <span className={active || done ? "text-[#24231F]" : "text-[#8C887E]"}>
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E0D8]">
                <p className="text-xs text-[#66635B]">
                  Uses your saved Gemini API key from Settings.
                </p>
                <Btn
                  variant="primary"
                  size="lg"
                  onClick={handleAnalyze}
                  disabled={sourceType === "zip" ? !file : !githubUrl.trim()}
                >
                  Analyze Project
                  <ArrowRight className="w-4 h-4" />
                </Btn>
              </div>
            )}
          </Panel>

          {recentProjects.length > 0 && (
            <Panel className="p-5 space-y-3" tone="linen">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#24231F]">
                  Previously Analyzed in This Browser
                </h3>
                <button
                  type="button"
                  onClick={() => navigate("history")}
                  className="text-xs font-medium text-[#D96B42] hover:underline"
                >
                  View all in History
                </button>
              </div>
              <div className="divide-y divide-[#E5E0D8]">
                {recentProjects.slice(0, 3).map((proj) => (
                  <div
                    key={proj.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#24231F] truncate">
                        {proj.repoName}
                      </p>
                      <p className="text-xs text-[#66635B] truncate">
                        {new Date(proj.created_at).toLocaleDateString()} ·{" "}
                        {proj.stack.slice(0, 4).join(", ") || "Analyzed codebase"}
                      </p>
                    </div>
                    <Btn
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        onResults(proj.analysis);
                        navigate("project-results");
                      }}
                    >
                      Open Briefing
                    </Btn>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        {/* Right: Clear Scope & Expectations */}
        <div className="lg:col-span-5 space-y-4">
          <Panel className="p-6 space-y-5" tone="linen">
            <div>
              <h2 className="text-base font-semibold text-[#24231F]">What Gets Analyzed</h2>
              <p className="text-xs text-[#66635B] mt-1">
                Every observation and interview prompt is anchored directly in files extracted from your submission.
              </p>
            </div>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#1E6B43] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#24231F]">Architecture & Important Files</p>
                  <p className="text-xs text-[#66635B]">
                    Identifies real frameworks, API endpoints, database models, request flows, and key modules.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#1E6B43] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#24231F]">Security & Edge-Case Review</p>
                  <p className="text-xs text-[#66635B]">
                    Highlights auth patterns, validation gaps, or scaling bottlenecks visible in your code.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#1E6B43] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#24231F]">Code-Verified Interview Questions</p>
                  <p className="text-xs text-[#66635B]">
                    Questions without verbatim file snippets from your repo are filtered out automatically.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E0D8] space-y-2 text-xs text-[#66635B]">
              <p className="font-semibold text-[#24231F] uppercase tracking-wider">
                Automatic Exclusions & Limits
              </p>
              <ul className="space-y-1 list-disc list-inside">
                <li>Max 20 MB ZIP upload; large repos sample highest-signal source files first.</li>
                <li>Skips `node_modules`, `.git`, build folders, lockfiles, images, and binaries.</li>
                <li>`.env` files and local credential blobs are ignored and never sent to AI.</li>
                <li>Processing takes roughly 15–35 seconds depending on repo size.</li>
              </ul>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

// ─── Project Results Screen ──────────────────────────────────────────────────

export function ProjectResultsScreen({
  navigate,
  results,
  onPracticeQuestion,
  onPracticePitch,
  onStartProjectInterview,
}: {
  navigate: (s: Screen) => void;
  user?: { id: string; email: string };
  results: ProjectAnalysis | null;
  onPracticeQuestion: (ctx: ProjectQuestionPracticeContext) => void;
  onPracticePitch: (ctx: ProjectPitchPracticeContext) => void;
  onStartProjectInterview: (results: ProjectAnalysis) => void;
}) {
  const [showFiles, setShowFiles] = useState(false);

  if (!results) {
    return (
      <EmptyState
        title="No analyzed project open"
        description="Upload a repository ZIP or enter a public GitHub URL to generate an architecture briefing and defense practice."
        action={
          <Btn variant="primary" onClick={() => navigate("project-upload")}>
            Analyze a Project
          </Btn>
        }
      />
    );
  }

  const projectName = results.repoName || results.sourceLabel || "Analyzed Repository";
  const km = results.knowledgeModel;
  const verifiedQuestions = results.questionsWithEvidence ?? [];
  const legacyQuestions = results.interviewQuestions ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-[#D96B42]">
              Project Architecture Briefing
            </span>
            {results._meta?.analyzedFileCount != null && (
              <Tag variant="neutral">{results._meta.analyzedFileCount} files inspected</Tag>
            )}
            {verifiedQuestions.length > 0 && (
              <Tag variant="success">{verifiedQuestions.length} code-verified questions</Tag>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#24231F] font-mono break-all">
            {projectName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Btn variant="secondary" size="md" onClick={() => navigate("project-upload")}>
            Analyze Another
          </Btn>
          <Btn
            variant="charcoal"
            size="md"
            onClick={() =>
              onPracticePitch({
                pitch: results.pitch,
                projectSummary: results.summary,
                projectStack: results.stack,
                projectName,
              })
            }
          >
            <Mic2 className="w-4 h-4" />
            Practice Pitch
          </Btn>
          <Btn variant="primary" size="md" onClick={() => onStartProjectInterview(results)}>
            <MessageSquare className="w-4 h-4" />
            Run Project Mock Interview
          </Btn>
        </div>
      </div>

      {results._meta?.isTruncated && results._meta.truncationWarning && (
        <InlineAlert
          type="warning"
          title="Partial repository scope"
          message={results._meta.truncationWarning}
        />
      )}

      {/* Summary + Detected Stack / Architecture Model */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Panel className="lg:col-span-7 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#24231F]">Project Summary</h2>
          <p className="text-sm text-[#24231F] leading-relaxed whitespace-pre-line">
            {results.summary}
          </p>

          <div>
            <span className="text-xs font-medium uppercase tracking-wider text-[#8C887E] block mb-2">
              Detected Technology Stack
            </span>
            <div className="flex flex-wrap gap-1.5">
              {results.stack.map((tech) => (
                <Tag key={tech} variant="neutral">
                  {tech}
                </Tag>
              ))}
            </div>
          </div>
        </Panel>

        <Panel className="lg:col-span-5 p-6 space-y-4" tone="linen">
          <h2 className="text-base font-semibold text-[#24231F]">Architecture Signals</h2>
          {km ? (
            <div className="space-y-3 text-xs">
              {km.primaryPattern && km.primaryPattern !== "unknown" && (
                <div>
                  <span className="text-[#8C887E] uppercase tracking-wider block">
                    Primary Pattern
                  </span>
                  <span className="text-sm font-medium text-[#24231F]">{km.primaryPattern}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                <Tag variant={km.hasTests ? "success" : "neutral"}>
                  Tests: {km.hasTests ? "Detected" : "None seen"}
                </Tag>
                <Tag variant={km.hasDocker ? "success" : "neutral"}>
                  Docker: {km.hasDocker ? "Yes" : "No"}
                </Tag>
                <Tag variant={km.hasCICD ? "success" : "neutral"}>
                  CI/CD: {km.hasCICD ? "Yes" : "No"}
                </Tag>
              </div>

              {km.apiEndpoints && km.apiEndpoints.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[#66635B] font-medium mb-1">
                    <Webhook className="w-3.5 h-3.5 text-[#D96B42]" />
                    Detected Endpoints
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {km.apiEndpoints.slice(0, 8).map((ep) => (
                      <code
                        key={ep}
                        className="px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#E5E0D8] text-[11px] font-mono text-[#24231F]"
                      >
                        {ep}
                      </code>
                    ))}
                  </div>
                </div>
              )}

              {km.databaseTables && km.databaseTables.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[#66635B] font-medium mb-1">
                    <Database className="w-3.5 h-3.5 text-[#D96B42]" />
                    Tables / Models
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {km.databaseTables.slice(0, 8).map((tbl) => (
                      <code
                        key={tbl}
                        className="px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#E5E0D8] text-[11px] font-mono text-[#24231F]"
                      >
                        {tbl}
                      </code>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#66635B]">
              Stack details extracted from repository manifests and modules.
            </p>
          )}
        </Panel>
      </div>

      {/* Main Data Flow + Important Files */}
      {(results.importantFiles?.length || results.mainDataFlow?.length) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {results.importantFiles && results.importantFiles.length > 0 && (
            <Panel className="lg:col-span-6 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-[#D96B42]" />
                <h2 className="text-base font-semibold text-[#24231F]">Important Files</h2>
              </div>
              <div className="divide-y divide-[#E5E0D8]">
                {results.importantFiles.map((item) => (
                  <div key={item.file} className="py-2.5">
                    <code className="text-xs font-mono font-semibold text-[#24231F] break-all">
                      {item.file}
                    </code>
                    <p className="text-xs text-[#66635B] mt-0.5">{item.role}</p>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {results.mainDataFlow && results.mainDataFlow.length > 0 && (
            <Panel className="lg:col-span-6 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-[#D96B42]" />
                <h2 className="text-base font-semibold text-[#24231F]">Main Request & Data Flow</h2>
              </div>
              <ol className="space-y-2.5 text-sm text-[#24231F]">
                {results.mainDataFlow.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EFECE6] text-[#24231F] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>
      )}

      {/* Security Observations + Potential Issues */}
      {(results.securityObservations?.length || results.potentialIssues?.length) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.securityObservations && results.securityObservations.length > 0 && (
            <Panel className="p-6 space-y-3" tone="linen">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#D96B42]" />
                <h2 className="text-base font-semibold text-[#24231F]">Security Observations</h2>
              </div>
              <ul className="space-y-2 text-sm text-[#24231F]">
                {results.securityObservations.map((obs, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#D96B42] font-bold">·</span>
                    <span className="leading-relaxed">{obs}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {results.potentialIssues && results.potentialIssues.length > 0 && (
            <Panel className="p-6 space-y-3" tone="linen">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#9A5B13]" />
                <h2 className="text-base font-semibold text-[#24231F]">
                  Trade-Offs & Potential Issues
                </h2>
              </div>
              <ul className="space-y-2 text-sm text-[#24231F]">
                {results.potentialIssues.map((issue, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#9A5B13] font-bold">·</span>
                    <span className="leading-relaxed">{issue}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}

      {/* Analyzed File Structure (collapsible) */}
      {results.fileStructure && results.fileStructure.length > 0 && (
        <Panel className="overflow-hidden">
          <button
            type="button"
            onClick={() => setShowFiles((v) => !v)}
            className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#FAF8F5] transition-colors"
          >
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#66635B]" />
              <span className="text-sm font-semibold text-[#24231F]">
                Analyzed File Structure ({results.fileStructure.length} files shown)
              </span>
            </div>
            {showFiles ? (
              <ChevronDown className="w-4 h-4 text-[#66635B]" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#66635B]" />
            )}
          </button>
          {showFiles && (
            <div className="px-6 pb-5 pt-2 border-t border-[#E5E0D8] bg-[#FAF8F5] max-h-72 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 font-mono text-xs text-[#4A473F]">
                {results.fileStructure.map((path) => (
                  <span key={path} className="truncate py-0.5" title={path}>
                    {path}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Panel>
      )}

      {/* 2-Minute Elevator Pitch */}
      {results.pitch && (
        <Panel className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#24231F]">
                Reference Two-Minute Project Pitch
              </h2>
              <p className="text-xs text-[#66635B]">
                Use this outline to explain the problem, stack, architecture, and impact cleanly.
              </p>
            </div>
            <Btn
              variant="secondary"
              size="sm"
              onClick={() =>
                onPracticePitch({
                  pitch: results.pitch,
                  projectSummary: results.summary,
                  projectStack: results.stack,
                  projectName,
                })
              }
            >
              <Mic2 className="w-3.5 h-3.5 text-[#D96B42]" />
              Practice Timed Pitch
            </Btn>
          </div>
          <blockquote className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E0D8] text-sm text-[#24231F] leading-relaxed whitespace-pre-line">
            {results.pitch}
          </blockquote>
        </Panel>
      )}

      {/* Grounded Interview Questions */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#24231F]">
            Code-Grounded Interview Questions
          </h2>
          <p className="text-xs text-[#66635B]">
            Click "Practice Answer" to draft or speak a response and get evaluated against actual code evidence.
          </p>
        </div>

        {verifiedQuestions.length > 0 ? (
          <div className="space-y-3">
            {verifiedQuestions.map((q, idx) => (
              <Panel key={idx} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Tag variant="neutral">Q{idx + 1}</Tag>
                      <Tag
                        variant={
                          q.difficulty === "hard"
                            ? "danger"
                            : q.difficulty === "easy"
                              ? "success"
                              : "warning"
                        }
                      >
                        {q.difficulty}
                      </Tag>
                      {q.competency && <Tag variant="accent">{q.competency}</Tag>}
                    </div>
                    <p className="text-sm font-medium text-[#24231F] leading-relaxed">
                      {q.question}
                    </p>
                  </div>

                  <Btn
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onPracticeQuestion({
                        question: q.question,
                        difficulty: q.difficulty,
                        competency: q.competency,
                        expectedAnswer: q.expectedAnswer,
                        sourceEvidence: q.sourceEvidence,
                        projectName,
                        projectSummary: results.summary,
                        projectStack: results.stack,
                      })
                    }
                    className="shrink-0"
                  >
                    Practice Answer
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Btn>
                </div>

                {q.sourceEvidence && q.sourceEvidence.length > 0 && (
                  <div className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg p-3 space-y-1.5">
                    <span className="text-[11px] font-mono text-[#66635B] block">
                      Grounded in: {q.sourceEvidence[0].file}
                    </span>
                    <pre className="text-xs font-mono text-[#24231F] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                      {q.sourceEvidence[0].snippet}
                    </pre>
                  </div>
                )}
              </Panel>
            ))}
          </div>
        ) : (
          <Panel className="p-5 space-y-3">
            {legacyQuestions.map((q, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2 border-b border-[#E5E0D8] last:border-0"
              >
                <p className="text-sm text-[#24231F]">
                  <span className="font-mono text-xs text-[#8C887E] mr-2">Q{idx + 1}.</span>
                  {q}
                </p>
                <Btn
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    onPracticeQuestion({
                      question: q,
                      difficulty: "medium",
                      competency: "Project Architecture",
                      expectedAnswer: [],
                      sourceEvidence: [],
                      projectName,
                      projectSummary: results.summary,
                      projectStack: results.stack,
                    })
                  }
                  className="shrink-0"
                >
                  Practice
                </Btn>
              </div>
            ))}
          </Panel>
        )}
      </div>

      {/* Personal Contribution Prompts */}
      {results.contributionQuestions && results.contributionQuestions.length > 0 && (
        <Panel className="p-6 space-y-3" tone="linen">
          <h2 className="text-base font-semibold text-[#24231F]">
            Prepare to Explain Your Own Contributions
          </h2>
          <p className="text-xs text-[#66635B]">
            Recruiters often probe ownership and debugging depth beyond surface architecture:
          </p>
          <ul className="space-y-2 text-sm text-[#24231F]">
            {results.contributionQuestions.map((cq, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-[#D96B42] mt-0.5">0{i + 1}</span>
                <span>{cq}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
