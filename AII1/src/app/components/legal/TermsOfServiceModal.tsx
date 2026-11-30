// AII1/src/app/components/legal/TermsOfServiceModal.tsx
// Truthful Terms of Service explaining educational purpose, BYOK terms,
// acceptable use, and AI limitations (no guarantee of employment).

import { FileText, X, AlertTriangle, CheckCircle } from "lucide-react";

interface TermsOfServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsOfServiceModal({ isOpen, onClose }: TermsOfServiceModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-[#0a1428] border border-white/10 rounded-2xl shadow-2xl flex flex-col text-white">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#2dd4bf]" />
            </div>
            <div>
              <h2 id="terms-modal-title" className="text-lg font-bold font-['Plus_Jakarta_Sans'] text-white">
                Terms of Service
              </h2>
              <p className="text-xs text-white/40">Last updated: November 30, 2026</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/40 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-6 text-sm text-white/70 leading-relaxed font-sans">
          <section className="space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#2dd4bf]" /> 1. Educational Purpose &amp; Scope
            </h3>
            <p>
              InterviewPrep AI is an educational simulation platform designed to help students and software engineers
              practice for technical and behavioral interviews. Scores, evaluations, and simulated feedback provided by
              the platform are for practice and educational reference only.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> 2. AI Limitations &amp; Disclaimers
            </h3>
            <p>
              AI-generated responses and evaluations may occasionally contain inaccuracies, nuances, or omissions.
              InterviewPrep AI does not guarantee employment, job offers, or specific interview outcomes at any company.
              Users should independently verify factual computer science algorithms and company-specific requirements.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">3. Bring Your Own Key (BYOK) Responsibility</h3>
            <p>
              Users are solely responsible for obtaining and managing their Google Gemini API keys from Google AI Studio.
              Users agree to comply with Google's API Terms of Service. You are responsible for any usage quotas, rate
              limits, or fees assessed by Google under your own account.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">4. Acceptable Use Policy</h3>
            <p>You agree not to use the platform to:</p>
            <ul className="list-disc pl-5 space-y-1 text-white/60">
              <li>Upload malicious code, ZIP bombs, malware, or exploit files.</li>
              <li>Attempt to reverse-engineer, exploit, or bypass authentication or rate limiting.</li>
              <li>Input abusive, defamatory, or unlawful materials into interview simulations.</li>
              <li>Attempt to extract or decrypt other users' stored API keys.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">5. Account Termination</h3>
            <p>
              We reserve the right to suspend or terminate accounts that violate this Acceptable Use Policy. You can
              voluntarily terminate your account and wipe all stored data at any time from your account settings.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/8 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            Agree &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
