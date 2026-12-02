// AII1/src/app/components/onboarding/OnboardingModal.tsx
// First-time user onboarding wizard:
// Welcome -> target role & career level -> focus technologies -> BYOK Gemini connection -> launch

import { useState, useEffect } from "react";
import { Check, ArrowRight, Key, X, Layers, Code2, Cpu, Database, Cloud } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { BrandLogo } from "../brand/BrandLogo";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (screen: string) => void;
  onOpenSettings: () => void;
}

const ROLES = [
  { id: "frontend", label: "Frontend Engineer", icon: Code2, desc: "React, Next.js, TypeScript, CSS & Web APIs" },
  { id: "backend", label: "Backend Engineer", icon: Database, desc: "Node.js, Python, Java, Go, Databases & System Design" },
  { id: "fullstack", label: "Full-Stack Engineer", icon: Layers, desc: "End-to-end web architecture, APIs & databases" },
  { id: "devops", label: "DevOps & Cloud", icon: Cloud, desc: "Docker, Kubernetes, CI/CD, Linux & cloud infrastructure" },
  { id: "ml", label: "Data & Systems", icon: Cpu, desc: "Python, SQL optimization, pipelines & distributed storage" },
];

const CAREER_LEVELS = [
  { id: "student", label: "Student / Intern" },
  { id: "new_grad", label: "New Grad / Entry-Level" },
  { id: "mid", label: "Mid-Level (2–5 yrs)" },
  { id: "senior", label: "Senior (5+ yrs)" },
];

const TECH_OPTIONS = [
  "React", "TypeScript", "Node.js", "Python", "Java",
  "SQL & Query Optimization", "Docker", "System Design", "Spring Boot",
  "DSA (Data Structures & Algorithms)", "DBMS & Database Design", "Operating Systems",
];

export function OnboardingModal({ isOpen, onClose, onNavigate, onOpenSettings }: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedRole, setSelectedRole] = useState<string>("fullstack");
  const [careerLevel, setCareerLevel] = useState<string>("new_grad");
  const [selectedTechs, setSelectedTechs] = useState<string[]>(["React", "TypeScript", "Node.js"]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleTech = (tech: string) => {
    setSelectedTechs((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleFinish = async () => {
    try {
      await supabase.auth.updateUser({
        data: {
          target_role: selectedRole,
          career_level: careerLevel,
          target_technologies: selectedTechs,
        },
      });
    } catch {
      // Non-blocking
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 bg-[#24231F]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-xl bg-white border border-[#E5E0D8] rounded-xl p-6 sm:p-8 shadow-xl text-[#24231F] max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleFinish}
          className="absolute top-4 right-4 text-[#66635B] hover:text-[#24231F] p-2 rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer"
          aria-label="Skip setup"
        >
          <X size={18} />
        </button>

        {/* Step Bar */}
        <div className="flex items-center justify-between mb-6 pr-8">
          <BrandLogo variant="full" theme="light" size="sm" />
          <div className="flex items-center gap-1.5 w-32">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  s <= step ? "bg-[#D96B42]" : "bg-[#EFECE6]"
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: ROLE & LEVEL */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
                Step 1 of 4
              </p>
              <h2 id="onboarding-title" className="text-xl font-bold text-[#24231F] mt-1">
                Personalize your interview workspace
              </h2>
              <p className="text-sm text-[#66635B] mt-1">
                Choose your target role and experience level to tailor defaults and recommended topics.
              </p>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id)}
                    className={`w-full p-3.5 rounded-lg border text-left transition-colors cursor-pointer flex items-center gap-3.5 ${
                      isSelected
                        ? "bg-[#FDF3EF] border-[#D96B42] text-[#24231F]"
                        : "bg-white border-[#E5E0D8] hover:border-[#C0BAAF]"
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-[#D96B42] text-white" : "bg-[#EFECE6] text-[#66635B]"
                    }`}>
                      <Icon size={17} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#24231F]">{r.label}</div>
                      <div className="text-xs text-[#66635B] truncate">{r.desc}</div>
                    </div>
                    {isSelected && <Check size={16} className="text-[#D96B42] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div>
              <p className="text-xs font-semibold text-[#4A473F] mb-2">Experience level</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CAREER_LEVELS.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setCareerLevel(lvl.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                      careerLevel === lvl.id
                        ? "bg-[#24231F] text-[#F4F1EA] border-[#24231F]"
                        : "bg-white text-[#4A473F] border-[#E5E0D8] hover:border-[#C0BAAF]"
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[#E5E0D8]">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Next: Focus Areas <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: TECHNOLOGIES */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
                Step 2 of 4
              </p>
              <h2 className="text-xl font-bold text-[#24231F] mt-1">Select Core Topics</h2>
              <p className="text-sm text-[#66635B] mt-1">
                Pick the subjects you are actively preparing for right now.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {TECH_OPTIONS.map((tech) => {
                const isSelected = selectedTechs.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => toggleTech(tech)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? "bg-[#FDF3EF] text-[#B84E28] border-[#D96B42]"
                        : "bg-[#FAF8F5] text-[#4A473F] border-[#E5E0D8] hover:border-[#C0BAAF]"
                    }`}
                  >
                    {isSelected && <Check size={12} />}
                    {tech}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#E5E0D8]">
              <button
                onClick={() => setStep(1)}
                className="text-sm text-[#66635B] hover:text-[#24231F] cursor-pointer font-medium"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Next: API Key Setup <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: STRICT BYOK GEMINI CONNECTION */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#FDF3EF] border border-[#F3CFC0] flex items-center justify-center text-[#D96B42] shrink-0">
                <Key size={18} />
              </div>
              <div>
                <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold">
                  Step 3 of 4
                </p>
                <h2 className="text-xl font-bold text-[#24231F] mt-0.5">
                  Connect Your Google Gemini API Key
                </h2>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-3 text-sm text-[#4A473F]">
              <p className="leading-relaxed">
                InterviewPrep uses a strict <strong>Bring-Your-Own-Key (BYOK)</strong> architecture. We do not use shared owner keys. All AI quizzes, mock interviews, project analyses, and resume suggestions require your own Gemini API key.
              </p>
              <ul className="space-y-1.5 text-xs text-[#66635B]">
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-[#1E6B43] shrink-0" />
                  Free personal keys are available from Google AI Studio
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-[#1E6B43] shrink-0" />
                  Encrypted server-side with AES-256-GCM before storage
                </li>
                <li className="flex items-center gap-2">
                  <Check size={13} className="text-[#1E6B43] shrink-0" />
                  Consumes only your own quota; never pooled or shared
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#E5E0D8]">
              <button
                onClick={() => setStep(2)}
                className="text-sm text-[#66635B] hover:text-[#24231F] cursor-pointer font-medium"
              >
                ← Back
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setStep(4)}
                  className="px-4 py-2 rounded-lg text-sm text-[#66635B] hover:text-[#24231F] hover:bg-[#EFECE6] cursor-pointer font-medium"
                >
                  Configure Later
                </button>
                <button
                  onClick={() => {
                    handleFinish();
                    onOpenSettings();
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  Connect Key Now <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: READY TO START */}
        {step === 4 && (
          <div className="space-y-5 py-2">
            <div>
              <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#1E6B43] font-semibold">
                Setup Complete
              </p>
              <h2 className="text-2xl font-bold text-[#24231F] mt-1">Your workspace is ready</h2>
              <p className="text-sm text-[#66635B] mt-1">
                Start from any module below, or open your workspace dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {[
                { label: "Take a Topic Quiz", desc: "Practice MCQs or upload PDF notes", s: "quiz-select" },
                { label: "Start Mock Interview", desc: "Voice or text Q&A with detailed feedback", s: "interview-setup" },
                { label: "Analyze a Project", desc: "Upload a ZIP or link a public GitHub repo", s: "project-upload" },
                { label: "Resume Studio", desc: "Draft or polish an ATS-friendly resume", s: "resume-home" },
              ].map((item) => (
                <button
                  key={item.s}
                  onClick={() => {
                    handleFinish();
                    onNavigate(item.s);
                  }}
                  className="p-4 rounded-lg bg-[#FAF8F5] hover:bg-[#EFECE6] border border-[#E5E0D8] transition-colors cursor-pointer text-left"
                >
                  <div className="text-sm font-bold text-[#24231F] mb-0.5">{item.label}</div>
                  <div className="text-xs text-[#66635B]">{item.desc}</div>
                </button>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={handleFinish}
                className="w-full py-2.5 rounded-lg bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] font-semibold text-sm transition-colors cursor-pointer"
              >
                Open Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
