// AII1/src/app/components/help/HelpScreen.tsx
// User Guide & Documentation — warm editorial layout matching the active product.

import { useState } from "react";
import { BookOpen, ArrowRight, Key, ExternalLink } from "lucide-react";
import { TOPIC_REGISTRY } from "../../../lib/topicRegistry";
import { Panel, Btn } from "../design/Primitives";

interface HelpScreenProps {
  onNavigate: (screen: string) => void;
  onOpenSettings?: () => void;
}

type TabKey = "overview" | "quiz" | "interview" | "project" | "resume" | "competency" | "gemini";

export function HelpScreen({ onNavigate, onOpenSettings }: HelpScreenProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "overview", label: "Overview" },
    { key: "quiz", label: "Quizzes & Notes" },
    { key: "interview", label: "Mock Interviews" },
    { key: "project", label: "Project Analyzer" },
    { key: "resume", label: "Resume Studio" },
    { key: "competency", label: "Knowledge Gaps" },
    { key: "gemini", label: "Gemini API Key" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 text-[#24231F]">
      {/* Header */}
      <div className="pb-6 border-b border-[#E5E0D8] mb-6">
        <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold mb-1 flex items-center gap-1.5">
          <BookOpen size={13} /> Documentation &amp; Workflows
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#24231F]">
          User Guide
        </h1>
        <p className="text-sm text-[#66635B] mt-1 max-w-2xl leading-relaxed">
          Learn how each module works together — from setting up your own Gemini API key to practicing technical topics, defending project repositories, and reviewing weak spots.
        </p>
      </div>

      {/* Horizontal Tab Bar */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-8 border-b border-[#E5E0D8]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#24231F] text-[#F4F1EA]"
                  : "text-[#66635B] hover:text-[#24231F] hover:bg-[#EFECE6]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: "1. Practice Quizzes",
                  desc: `Drill multiple-choice questions across ${TOPIC_REGISTRY.length} canonical computer science subjects, or upload PDF lecture notes to generate custom quizzes.`,
                  btn: "Open Quizzes",
                  target: "quiz-select",
                },
                {
                  title: "2. Mock Interview Room",
                  desc: "Conduct live voice or text practice across Technical, Behavioral (STAR), Resume Deep-Dive, and Project-Based modes.",
                  btn: "Open Interview Room",
                  target: "interview-setup",
                },
                {
                  title: "3. Project Analyzer",
                  desc: "Upload a ZIP archive or paste a public GitHub repository URL. Inspect real architecture, code files, data flow, security notes, and defense questions.",
                  btn: "Analyze a Project",
                  target: "project-upload",
                },
                {
                  title: "4. Resume Studio",
                  desc: "Build or import a resume into single-column layouts with ATS readability checks, claim strength feedback, and PDF export.",
                  btn: "Open Resume Studio",
                  target: "resume-home",
                },
              ].map((item) => (
                <Panel key={item.title} className="p-6 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-[#24231F] mb-1.5">{item.title}</h3>
                    <p className="text-sm text-[#66635B] leading-relaxed">{item.desc}</p>
                  </div>
                  <div>
                    <button
                      onClick={() => onNavigate(item.target)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] cursor-pointer"
                    >
                      {item.btn} <ArrowRight size={13} />
                    </button>
                  </div>
                </Panel>
              ))}
            </div>

            <Panel tone="linen" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Key size={18} className="text-[#D96B42] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-[#24231F]">Required: Connect Your Own Gemini API Key</h4>
                  <p className="text-xs text-[#66635B] mt-0.5">
                    AI features run directly on your own free Google AI Studio key so your usage stays private and isolated.
                  </p>
                </div>
              </div>
              <Btn
                variant="primary"
                size="sm"
                onClick={() => (onOpenSettings ? onOpenSettings() : onNavigate("settings"))}
              >
                Configure API Key
              </Btn>
            </Panel>
          </div>
        )}

        {activeTab === "quiz" && (
          <Panel className="p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#24231F]">Practice Quizzes &amp; PDF Notes Workflow</h2>
              <p className="text-xs text-[#66635B] mt-0.5">From subject selection to persistent score history</p>
            </div>
            <ol className="space-y-3 text-sm text-[#4A473F]">
              {[
                { title: "Select input source", desc: `Pick a subject from the ${TOPIC_REGISTRY.length} curriculum domains or switch to PDF Notes Upload (max 10 MB, text-based PDFs).` },
                { title: "Configure difficulty & length", desc: "Choose Easy, Medium, or Hard and select 5, 10, 15, or 20 questions." },
                { title: "Take quiz with navigation", desc: "Move backward and forward between questions at your own pace before submitting." },
                { title: "Review answers & persist", desc: "Completed MCQ answers are graded server-side, saved to your History, and used to highlight weak topics below 70%." },
              ].map((step, i) => (
                <li key={i} className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] flex items-start gap-3">
                  <span className="font-['JetBrains_Mono'] text-xs font-bold text-[#D96B42] mt-0.5">0{i + 1}</span>
                  <div>
                    <strong className="text-[#24231F] font-semibold block">{step.title}</strong>
                    <span className="text-xs text-[#66635B]">{step.desc}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        )}

        {activeTab === "interview" && (
          <Panel className="p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#24231F]">Mock Interview Modes</h2>
              <p className="text-xs text-[#66635B] mt-0.5">Structured technical, behavioral, resume, and project conversations</p>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { title: "Technical", desc: "Tests CS fundamentals, language internals, and system design at adaptive difficulty based on your previous answers." },
                { title: "HR & Behavioral", desc: "Evaluates STAR structure (Situation, Task, Action, Result), personal ownership ('I' vs 'we'), specificity, and filler words." },
                { title: "Resume Deep-Dive", desc: "Reads your saved or pasted resume bullets and asks verification questions directly tied to your claims." },
                { title: "Project-Based", desc: "Grounds questions in an analyzed repository's real architecture, endpoints, database tables, and trade-offs." },
                { title: "Voice & Text Input", desc: "Speak via browser Speech Recognition with mic permission handling, or switch anytime to the clean text conversation view." },
              ].map((item) => (
                <div key={item.title} className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8]">
                  <strong className="text-[#24231F] font-semibold block mb-1">{item.title}</strong>
                  <p className="text-xs text-[#66635B] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {activeTab === "project" && (
          <Panel className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#24231F]">Project Analyzer</h2>
            <p className="text-sm text-[#66635B] leading-relaxed">
              Upload a `.zip` archive (under 20 MB, excluding `node_modules` / `.git` / `dist`) or enter a public HTTPS `github.com/owner/repo` link.
            </p>
            <ul className="space-y-2 text-xs text-[#4A473F] list-disc pl-5 leading-relaxed">
              <li>Extracts up to 200 source files safely with path-traversal and file-size guards.</li>
              <li>Shows detected languages, frameworks, file structure, key entrypoints, data flow, and security/reliability observations.</li>
              <li>Every code question is cross-checked against verbatim snippets from your files to avoid fabricated claims.</li>
              <li>Practice both your 30s/60s/2min pitch script and individual defense questions interactively.</li>
            </ul>
          </Panel>
        )}

        {activeTab === "resume" && (
          <Panel className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#24231F]">Resume Studio</h2>
            <p className="text-sm text-[#66635B] leading-relaxed">
              Build single-column resumes designed for clean ATS text extraction and human readability.
            </p>
            <ul className="space-y-2 text-xs text-[#4A473F] list-disc pl-5 leading-relaxed">
              <li>Import text from an existing PDF draft or start from Classic Serif, Modern Clean, or Compact templates.</li>
              <li>Import project entries directly from analyzed ZIP/GitHub codebases.</li>
              <li>Audit bullet points for strong action verbs and measurable specificity, and run the built-in PDF parser check before exporting.</li>
              <li>Single-column vector PDF export supports multi-page overflow automatically.</li>
            </ul>
          </Panel>
        )}

        {activeTab === "competency" && (
          <Panel className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#24231F]">Progress &amp; Knowledge Gaps</h2>
            <p className="text-sm text-[#66635B] leading-relaxed">
              Instead of guessing readiness from a single quiz, the platform tracks rolling performance consistency across attempts.
            </p>
            <ul className="space-y-2 text-xs text-[#4A473F] list-disc pl-5 leading-relaxed">
              <li>Topics require multiple evaluated attempts with consistent high scores before showing as mastered.</li>
              <li>When an interview response reveals a conceptual misunderstanding, it appears under <strong>Misconceptions to Review</strong> with what went wrong, the accurate explanation, and a direct button to practice that topic again.</li>
            </ul>
          </Panel>
        )}

        {activeTab === "gemini" && (
          <Panel className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#24231F]">Getting Your Gemini API Key</h2>
            <p className="text-sm text-[#66635B]">
              InterviewPrep requires your own personal Google Gemini API key so all AI calls use your private quota.
            </p>
            <ol className="space-y-2.5 text-xs text-[#4A473F] list-decimal pl-5 leading-relaxed">
              <li>
                Open{" "}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D96B42] font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  Google AI Studio <ExternalLink size={11} />
                </a>{" "}
                and sign in with your Google account.
              </li>
              <li>Click <strong>Create API key</strong> and copy the string beginning with <code className="px-1 py-0.5 rounded bg-[#EFECE6] font-['JetBrains_Mono']">AIza</code>.</li>
              <li>Go to <strong>Settings → AI Provider &amp; API Key</strong>, paste your key, click <strong>1. Test Key</strong>, and click <strong>2. Save Encrypted Key</strong>.</li>
            </ol>
            <div className="pt-2">
              <Btn
                variant="primary"
                size="sm"
                onClick={() => (onOpenSettings ? onOpenSettings() : onNavigate("settings"))}
              >
                Open API Key Settings
              </Btn>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
