// AII1/src/app/components/legal/TermsOfServiceModal.tsx
// Truthful Terms of Service explaining educational scope, BYOK ownership, and AI limitations.

import { useEffect } from "react";
import { FileText, X } from "lucide-react";

interface TermsOfServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsOfServiceModal({ isOpen, onClose }: TermsOfServiceModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24231F]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] bg-white border border-[#E5E0D8] rounded-xl shadow-xl flex flex-col text-[#24231F]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5E0D8] bg-[#FAF8F5] rounded-t-xl shrink-0">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-[#D96B42]" />
            <div>
              <h2 id="terms-modal-title" className="text-lg font-bold text-[#24231F]">
                Terms of Service
              </h2>
              <p className="text-xs text-[#66635B]">Last updated: December 1, 2026</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#66635B] hover:text-[#24231F] rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer"
            aria-label="Close terms of service dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto px-6 py-6 space-y-6 text-sm text-[#4A473F] leading-relaxed">
          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">1. Educational Purpose &amp; Scope</h3>
            <p className="text-[#66635B]">
              InterviewPrep AI is an educational interview preparation workspace for software engineers and computer science students.
              Practice scores, evaluations, and resume checks are for structured learning and self-assessment.
            </p>
          </section>

          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">2. AI Limitations &amp; Honest Outcomes</h3>
            <p className="text-[#66635B]">
              AI-generated feedback, practice questions, and resume suggestions may occasionally omit nuance or contain errors.
              InterviewPrep AI makes no guarantee of employment, recruiter screening outcomes, or specific Applicant Tracking System parsing behavior across every company.
            </p>
          </section>

          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">3. Bring Your Own Key (BYOK)</h3>
            <p className="text-[#66635B]">
              You are responsible for provisioning and managing your own Google Gemini API key via Google AI Studio, adhering to Google's API Terms of Service, and managing any associated rate limits or quotas.
            </p>
          </section>

          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">4. Acceptable Use</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-[#66635B]">
              <li>Do not upload malformed archives, malware, or files intended to disrupt service availability.</li>
              <li>Do not attempt to bypass authentication, rate limits, or inspect other accounts' credentials.</li>
              <li>Use the platform strictly for lawful educational preparation and authorized codebases.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-[#24231F]">5. Account Termination</h3>
            <p className="text-[#66635B]">
              You can delete your account and associated records at any time in your account settings. Accounts violating acceptable use guidelines may be suspended.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E5E0D8] bg-[#FAF8F5] rounded-b-xl flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] text-sm font-semibold transition-colors cursor-pointer"
          >
            I Agree
          </button>
        </div>
      </div>
    </div>
  );
}
