// AII1/src/app/components/legal/PrivacyPolicyModal.tsx
// Comprehensive, truthful Privacy Policy for InterviewPrep AI.
// Accurately explains BYOK, AES-256-GCM encryption, resume parsing, Supabase storage,
// zero data selling, and GDPR-compliant account deletion.

import { Shield, X, Lock, Database, Trash2, CheckCircle2 } from "lucide-react";

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-[#0a1428] border border-white/10 rounded-2xl shadow-2xl flex flex-col text-white">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#4f6ef7]/15 border border-[#4f6ef7]/25 flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#818cf8]" />
            </div>
            <div>
              <h2 id="privacy-modal-title" className="text-lg font-bold font-['Plus_Jakarta_Sans'] text-white">
                Privacy Policy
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
              <Lock className="w-4 h-4 text-emerald-400" /> 1. Bring Your Own Key (BYOK) &amp; AI Security
            </h3>
            <p>
              InterviewPrep AI operates strictly on a Bring-Your-Own-Key model. We do not use shared platform API keys
              or bill you for AI inference. When you provide your Google Gemini API key:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-white/60">
              <li>It is encrypted server-side using <strong>AES-256-GCM</strong> with authenticated tags before being stored in the database.</li>
              <li>Your plaintext API key is <strong>never logged</strong> and <strong>never returned</strong> in any API response.</li>
              <li>Only the last 4 characters are shown to you for identification (e.g. ••••••••••••A1B2).</li>
              <li>Requests to Gemini are sent directly with your credentials from the server, and your quota is consumed from your own Google AI Studio account.</li>
              <li>You can delete your API key at any time from Settings, which immediately erases the encrypted ciphertext.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-400" /> 2. Data We Collect &amp; Store
            </h3>
            <p>To provide practice tracking and intelligence, we store:</p>
            <ul className="list-disc pl-5 space-y-1 text-white/60">
              <li><strong>Account Info:</strong> Email address, name, and Supabase auth identifier.</li>
              <li><strong>Practice History:</strong> Quiz attempts, mock interview transcripts, technical/communication scores, and detected competencies.</li>
              <li><strong>Resumes:</strong> Resume sections, job titles, and experience items that you explicitly save in the ATS Resume Builder.</li>
              <li><strong>Uploaded Files:</strong> Study note PDFs and project ZIP archives are processed in-memory during extraction and are <strong>not stored permanently on disk</strong>.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" /> 3. How Data is Sent to AI Providers
            </h3>
            <p>
              When you generate a quiz from notes, request mock interview feedback, or analyze a project repository,
              the relevant text snippets are sent to Google Gemini via your personal API key. We wrap all user-provided
              content in strict data boundaries to guard against prompt injection. Google processes your prompts under
              their Google AI Studio API Terms of Service.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-400" /> 4. Data Deletion &amp; GDPR Compliance
            </h3>
            <p>
              You maintain 100% ownership of your data. You can delete individual items (resumes, API keys) or hard-delete
              your entire account directly from your Profile screen (via <code>DELETE /api/account</code>). Deleting your
              account cascades and permanently purges all your quiz attempts, interview records, saved resumes, competency
              scores, misconceptions, usage records, and auth credentials.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">5. Contact Us</h3>
            <p>
              If you have any questions or data privacy requests, you can contact us at{" "}
              <a href="mailto:support@interviewprepai.me" className="text-[#818cf8] underline">
                support@interviewprepai.me
              </a>.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/8 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}
