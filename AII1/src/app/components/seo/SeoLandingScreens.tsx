// AII1/src/app/components/seo/SeoLandingScreens.tsx
// High-value, indexable landing views for core search queries:
// - /ai-mock-interview
// - /resume-analyzer
// - /technical-interview-practice
// - /project-interview-preparation

import { Brain, Mic2, FileText, Code2, Sparkles, ArrowRight, CheckCircle2, Shield, ArrowLeft } from "lucide-react";

interface SeoLandingProps {
  onStart: () => void;
  onHome: () => void;
}

export function AiMockInterviewLanding({ onStart, onHome }: SeoLandingProps) {
  return (
    <div className="min-h-screen bg-[#060d1f] text-white">
      <nav className="flex items-center justify-between px-6 py-5 border-b border-white/5 max-w-6xl mx-auto">
        <button onClick={onHome} className="flex items-center gap-2 text-sm text-white/60 hover:text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
        <button onClick={onStart} className="px-4 py-2 bg-[#4f6ef7] hover:bg-[#3d5ce5] rounded-xl text-sm font-semibold transition-all cursor-pointer">
          Start Practice
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/20">
            <Mic2 className="w-3.5 h-3.5" /> AI Mock Interview Room
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-['Plus_Jakarta_Sans'] tracking-tight">
            AI Mock Interviews with Real-Time Voice &amp; Text Feedback
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Practice technical coding rounds, system design discussions, and HR behavioral questions with an adaptive AI coach.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Adaptive Questioning</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Questions adjust to your performance dynamically using competency tracking and blueprint scoring.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Speech &amp; Filler Analysis</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Detects filler words ("um", "like", "actually") and measures communication clarity alongside technical depth.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">100% BYOK Privacy</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Your audio transcripts and answers are evaluated with your personal Gemini key. Never used for public training.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0d1730] to-[#0a1428] border border-[#4f6ef7]/20 text-center space-y-6">
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Ready to test your interview skills?</h2>
          <p className="text-sm text-white/50 max-w-xl mx-auto">
            Simulate a full technical or behavioral session in under 15 minutes.
          </p>
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold bg-[#4f6ef7] hover:bg-[#3d5ce5] text-white shadow-lg shadow-[#4f6ef7]/25 transition-all cursor-pointer"
          >
            Launch Interview Simulator <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
}

export function ResumeAnalyzerLanding({ onStart, onHome }: SeoLandingProps) {
  return (
    <div className="min-h-screen bg-[#060d1f] text-white">
      <nav className="flex items-center justify-between px-6 py-5 border-b border-white/5 max-w-6xl mx-auto">
        <button onClick={onHome} className="flex items-center gap-2 text-sm text-white/60 hover:text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
        <button onClick={onStart} className="px-4 py-2 bg-[#2dd4bf] hover:bg-[#20b8a4] text-black font-semibold rounded-xl text-sm transition-all cursor-pointer">
          Build Resume
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            <FileText className="w-3.5 h-3.5" /> ATS Resume Builder &amp; Audit
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-['Plus_Jakarta_Sans'] tracking-tight">
            ATS-Safe Resume Builder &amp; Content Polisher
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Create multi-page, recruiter-approved technical resumes with action-verb polishing, live ATS compliance auditing, and clean PDF export.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Live ATS Audit</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Verifies selectable text, heading semantics, bullet length, and contact formatting to avoid ATS parsing drops.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Action Verb Polishing</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Transform passive experience descriptions into high-impact, quantifiable technical bullet points with Gemini AI.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Multi-Template PDF Export</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Choose between Classic, Modern, and Compact layouts. Clean vector text rendering powered by pdf-lib.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0d1730] to-[#0a1428] border border-[#2dd4bf]/20 text-center space-y-6">
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Upgrade your technical resume today</h2>
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold bg-[#2dd4bf] hover:bg-[#20b8a4] text-black shadow-lg shadow-[#2dd4bf]/20 transition-all cursor-pointer"
          >
            Open Resume Studio <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
}

export function TechnicalPracticeLanding({ onStart, onHome }: SeoLandingProps) {
  return (
    <div className="min-h-screen bg-[#060d1f] text-white">
      <nav className="flex items-center justify-between px-6 py-5 border-b border-white/5 max-w-6xl mx-auto">
        <button onClick={onHome} className="flex items-center gap-2 text-sm text-white/60 hover:text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
        <button onClick={onStart} className="px-4 py-2 bg-[#4f6ef7] hover:bg-[#3d5ce5] rounded-xl text-sm font-semibold transition-all cursor-pointer">
          Start Quiz
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-300 border border-violet-500/20">
            <Brain className="w-3.5 h-3.5" /> 18 CS Domains
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-['Plus_Jakarta_Sans'] tracking-tight">
            Canonical Computer Science Practice &amp; Quizzes
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Master Operating Systems, DBMS, Computer Networks, OOP, System Design, Java, Spring Boot, and Algorithms with instant grading.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-center">
          {["Operating Systems", "Database Systems (DBMS)", "Computer Networks", "OOP & Design Patterns", "Data Structures & Algos", "System Design", "Java & JVM Internals", "Spring Boot", "Python & Backend"].map((topic) => (
            <div key={topic} className="p-4 rounded-xl bg-white/4 border border-white/6 text-sm font-medium text-white/80">
              {topic}
            </div>
          ))}
        </div>

        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0d1730] to-[#0a1428] border border-[#4f6ef7]/20 text-center space-y-6">
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Ready to test your knowledge?</h2>
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold bg-[#4f6ef7] hover:bg-[#3d5ce5] text-white shadow-lg shadow-[#4f6ef7]/25 transition-all cursor-pointer"
          >
            Start Topic Practice <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
}

export function ProjectDefenseLanding({ onStart, onHome }: SeoLandingProps) {
  return (
    <div className="min-h-screen bg-[#060d1f] text-white">
      <nav className="flex items-center justify-between px-6 py-5 border-b border-white/5 max-w-6xl mx-auto">
        <button onClick={onHome} className="flex items-center gap-2 text-sm text-white/60 hover:text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
        <button onClick={onStart} className="px-4 py-2 bg-[#60a5fa] hover:bg-[#4b8ce0] text-black font-semibold rounded-xl text-sm transition-all cursor-pointer">
          Analyze Project
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/20">
            <Code2 className="w-3.5 h-3.5" /> Repository Grounded Defense
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-['Plus_Jakarta_Sans'] tracking-tight">
            Defend Your GitHub &amp; Code Projects in Interviews
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Upload your ZIP archive or paste a public GitHub repository. InterviewPrep AI analyzes your architecture, detects frameworks, and generates questions grounded in your actual code snippets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Source-Grounded Questions</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Every defense question includes the exact file and snippet from your repo so you can prepare realistic answers.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">2-Minute Pitch Script</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Generate an impactful spoken elevator pitch covering the problem statement, architecture, tech stack, and achievements.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white/4 border border-white/8 space-y-3">
            <h3 className="font-bold text-base text-white">Anti-Hallucination Guard</h3>
            <p className="text-sm text-white/50 leading-relaxed">
              Deterministic string verification checks that source evidence exists in the repository before presenting questions.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0d1730] to-[#0a1428] border border-[#60a5fa]/20 text-center space-y-6">
          <h2 className="text-2xl font-bold font-['Plus_Jakarta_Sans']">Ready to defend your code?</h2>
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-base font-bold bg-[#60a5fa] hover:bg-[#4b8ce0] text-black shadow-lg shadow-[#60a5fa]/20 transition-all cursor-pointer"
          >
            Upload Repository <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
