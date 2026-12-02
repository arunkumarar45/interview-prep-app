// AII1/src/app/components/seo/SeoLandingScreens.tsx
// Clean, factual public landing pages for core search routes:
// - /ai-mock-interview
// - /resume-analyzer
// - /technical-interview-practice
// - /project-interview-preparation

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { BrandLogo } from "../brand/BrandLogo";
import { TOPIC_REGISTRY } from "../../../lib/topicRegistry";

interface SeoLandingProps {
  onStart: () => void;
  onHome: () => void;
  onNavigateScreen?: (screen: string) => void;
}

function PublicShell({
  onHome,
  onNavigateScreen,
  ctaLabel,
  onStart,
  children,
}: {
  onHome: () => void;
  onNavigateScreen?: (screen: string) => void;
  ctaLabel: string;
  onStart: () => void;
  children: React.ReactNode;
}) {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, screen: string) => {
    if (!onNavigateScreen) return;
    e.preventDefault();
    onNavigateScreen(screen);
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#24231F] flex flex-col">
      <header className="border-b border-[#E5E0D8] bg-[#F4F1EA]/95 backdrop-blur-xs sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onHome();
              }}
              className="text-xs font-semibold text-[#66635B] hover:text-[#24231F] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </a>
            <span className="text-[#DCD6CC]">|</span>
            <BrandLogo variant="full" theme="light" size="sm" />
          </div>
          <button
            onClick={onStart}
            className="px-4 py-2 bg-[#D96B42] hover:bg-[#C2572F] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            {ctaLabel}
          </button>
        </div>
      </header>
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-8 py-14 space-y-12">{children}</main>
      <footer className="border-t border-[#E5E0D8] bg-[#FAF8F5] py-6 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#66635B]">
          <span>© 2026 InterviewPrep AI</span>
          <nav aria-label="Platform guides" className="flex flex-wrap gap-x-5 gap-y-2">
            <a href="/" onClick={(e) => handleNav(e, "landing")} className="hover:text-[#24231F]">Home</a>
            <a href="/ai-mock-interview" onClick={(e) => handleNav(e, "seo-mock-interview")} className="hover:text-[#24231F]">Mock Interviews</a>
            <a href="/technical-interview-practice" onClick={(e) => handleNav(e, "seo-technical-practice")} className="hover:text-[#24231F]">CS Topic Quizzes</a>
            <a href="/project-interview-preparation" onClick={(e) => handleNav(e, "seo-project-defense")} className="hover:text-[#24231F]">Project Defense</a>
            <a href="/resume-analyzer" onClick={(e) => handleNav(e, "seo-resume-analyzer")} className="hover:text-[#24231F]">ATS Resume Studio</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function AiMockInterviewLanding({ onStart, onHome, onNavigateScreen }: SeoLandingProps) {
  return (
    <PublicShell onHome={onHome} onNavigateScreen={onNavigateScreen} ctaLabel="Open Interview Room" onStart={onStart}>
      <div className="space-y-4">
        <p className="text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
          Mock Interview Room
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#24231F]">
          Practice Technical &amp; Behavioral Interviews in Voice or Text
        </h1>
        <p className="text-base sm:text-lg text-[#66635B] max-w-2xl leading-relaxed">
          Rehearse structured engineering, behavioral, resume deep-dive, and project defense questions with evaluation feedback anchored in clear rubrics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-y border-[#E5E0D8] py-8">
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">4 Real Interview Modes</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Switch between CS Technical rounds, HR STAR stories, Resume claim verification, and Repository defense.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Clarity &amp; Filler Feedback</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Checks concept coverage, STAR completeness, ownership phrasing, and conversational filler frequency.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Strict BYOK Control</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Runs directly on your personal encrypted Gemini API key with full transcript history in your account.
          </p>
        </div>
      </div>

      <div className="p-8 rounded-xl bg-white border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-[#24231F]">Start a Practice Interview</h2>
          <p className="text-sm text-[#66635B] mt-1">Sign in, connect your Gemini key, and launch your session.</p>
        </div>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#D96B42] hover:bg-[#C2572F] text-white transition-colors cursor-pointer shrink-0"
        >
          Open Interview Room <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </PublicShell>
  );
}

export function ResumeAnalyzerLanding({ onStart, onHome, onNavigateScreen }: SeoLandingProps) {
  return (
    <PublicShell onHome={onHome} onNavigateScreen={onNavigateScreen} ctaLabel="Open Resume Studio" onStart={onStart}>
      <div className="space-y-4">
        <p className="text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
          Resume Studio
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#24231F]">
          ATS-Friendly Single-Column Resumes &amp; Bullet Auditing
        </h1>
        <p className="text-base sm:text-lg text-[#66635B] max-w-2xl leading-relaxed">
          Draft, organize, and export clean multi-page resumes without multi-column clutter. Audit bullets for action verbs and verify PDF text extraction.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-y border-[#E5E0D8] py-8">
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Parser Readability Check</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Compiles your PDF and verifies selectable text, standard section headings, and contact detectability.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Grounded Project Bullets</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Extract factual project stack and bullet summaries directly from your uploaded ZIP or public GitHub code.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Three Clean Layouts</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Switch instantaneously between Classic Serif, Modern Clean, and Compact single-column PDF templates.
          </p>
        </div>
      </div>

      <div className="p-8 rounded-xl bg-white border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-[#24231F]">Draft or Refine Your Resume</h2>
          <p className="text-sm text-[#66635B] mt-1">Import an existing PDF draft or start cleanly from scratch.</p>
        </div>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#D96B42] hover:bg-[#C2572F] text-white transition-colors cursor-pointer shrink-0"
        >
          Open Resume Studio <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </PublicShell>
  );
}

export function TechnicalPracticeLanding({ onStart, onHome, onNavigateScreen }: SeoLandingProps) {
  return (
    <PublicShell onHome={onHome} onNavigateScreen={onNavigateScreen} ctaLabel="Start Topic Quiz" onStart={onStart}>
      <div className="space-y-4">
        <p className="text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
          {TOPIC_REGISTRY.length} Canonical CS Subjects
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#24231F]">
          Technical Interview Practice Across Core Computer Science
        </h1>
        <p className="text-base sm:text-lg text-[#66635B] max-w-2xl leading-relaxed">
          Generate focused multiple-choice drills across {TOPIC_REGISTRY.length} core engineering subjects or upload your own lecture PDFs for instant testing.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-y border-[#E5E0D8] py-8">
        {TOPIC_REGISTRY.slice(0, 12).map((t) => (
          <div key={t.id} className="p-3.5 rounded-lg bg-white border border-[#E5E0D8] text-sm font-semibold text-[#24231F] flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-[#D96B42] shrink-0" />
            <span className="truncate">{t.name}</span>
          </div>
        ))}
      </div>

      <div className="p-8 rounded-xl bg-white border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-[#24231F]">Test Your Fundamentals</h2>
          <p className="text-sm text-[#66635B] mt-1">Select difficulty, question count, and review detailed explanations.</p>
        </div>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#D96B42] hover:bg-[#C2572F] text-white transition-colors cursor-pointer shrink-0"
        >
          Start Topic Practice <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </PublicShell>
  );
}

export function ProjectDefenseLanding({ onStart, onHome, onNavigateScreen }: SeoLandingProps) {
  return (
    <PublicShell onHome={onHome} onNavigateScreen={onNavigateScreen} ctaLabel="Analyze Project" onStart={onStart}>
      <div className="space-y-4">
        <p className="text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
          Repository Defense
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#24231F]">
          Defend Your Real Project Code in Engineering Interviews
        </h1>
        <p className="text-base sm:text-lg text-[#66635B] max-w-2xl leading-relaxed">
          Upload a project ZIP archive or point to a public GitHub URL. Get code-grounded architecture notes, security observations, pitch coaching, and source-verified questions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-y border-[#E5E0D8] py-8">
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Code-Verified Snippets</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Questions are verified against actual excerpts found in your source files, preventing generic or invented prompts.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Architecture &amp; Flow</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Reviews key files, detected frameworks, API endpoints, database tables, and potential gaps.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-base text-[#24231F] mb-1.5">Pitch Delivery Coaching</h3>
          <p className="text-sm text-[#66635B] leading-relaxed">
            Practice 30s, 60s, and 2-minute spoken summaries scored on structure, simplicity, and personal ownership.
          </p>
        </div>
      </div>

      <div className="p-8 rounded-xl bg-white border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-[#24231F]">Prepare Your Next Project Walkthrough</h2>
          <p className="text-sm text-[#66635B] mt-1">Supports `.zip` uploads up to 20 MB and public GitHub repositories.</p>
        </div>
        <button
          onClick={onStart}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#D96B42] hover:bg-[#C2572F] text-white transition-colors cursor-pointer shrink-0"
        >
          Analyze a Repository <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </PublicShell>
  );
}
