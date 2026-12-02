// AII1/src/app/components/legal/PrivacyPolicyModal.tsx
// Comprehensive, truthful Privacy Policy for InterviewPrep AI.

import { useEffect } from "react";
import { Shield, X } from "lucide-react";

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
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
      aria-labelledby="privacy-modal-title"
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
            <Shield className="w-5 h-5 text-[#D96B42]" />
            <div>
              <h2 id="privacy-modal-title" className="text-lg font-bold text-[#24231F]">
                Privacy Policy
              </h2>
              <p className="text-xs text-[#66635B]">Last updated: December 1, 2026</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#66635B] hover:text-[#24231F] rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer"
            aria-label="Close privacy policy dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto px-6 py-6 space-y-6 text-sm text-[#4A473F] leading-relaxed">
          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">
              1. Bring Your Own Key (BYOK) &amp; Key Security
            </h3>
            <p>
              InterviewPrep AI operates strictly on a Bring-Your-Own-Key architecture. We do not use shared platform API keys
              or pool your requests with other visitors. When you connect your personal Google Gemini API key:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#66635B]">
              <li>Your key is encrypted server-side using <strong>AES-256-GCM</strong> with authenticated encryption tags before storage.</li>
              <li>Plaintext API keys are <strong>never logged</strong> and <strong>never returned</strong> in API responses or client storage.</li>
              <li>Only the last 4 characters are shown in settings so you can identify which key is active.</li>
              <li>AI requests use your stored key on your behalf, consuming quota from your own Google AI Studio account.</li>
              <li>You can disconnect and erase your stored key at any time from Settings.</li>
            </ul>
          </section>

          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">2. Data We Store</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-[#66635B]">
              <li><strong>Account details:</strong> Email address, display name, education preferences, and authentication ID via Supabase Auth.</li>
              <li><strong>Practice history:</strong> Completed quiz attempts, interview transcripts, scores, and competencies for review.</li>
              <li><strong>Resumes:</strong> Only resume sections you explicitly choose to save in the Resume Studio.</li>
              <li><strong>Uploaded files:</strong> Lecture note PDFs and project ZIP archives are parsed in memory to generate results and are not persisted as raw files on disk.</li>
            </ul>
          </section>

          <section className="space-y-2 pb-5 border-b border-[#EFECE6]">
            <h3 className="text-base font-bold text-[#24231F]">3. Third-Party Processing</h3>
            <p className="text-[#66635B]">
              When you initiate an AI action (quiz generation, mock interview evaluation, code analysis, or resume bullet feedback),
              relevant excerpts are transmitted to the Google Gemini API using your personal key under Google AI Studio's API Terms of Service.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-[#24231F]">4. Permanent Account &amp; Data Deletion</h3>
            <p className="text-[#66635B]">
              You maintain full ownership of your data. You can delete individual resumes, remove your API key, or permanently delete
              your entire account from Account Settings, which cascades removal across quiz attempts, interviews, resumes, and credentials.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E5E0D8] bg-[#FAF8F5] rounded-b-xl flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] text-sm font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
