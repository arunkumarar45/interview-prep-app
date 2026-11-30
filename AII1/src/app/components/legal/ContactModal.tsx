// AII1/src/app/components/legal/ContactModal.tsx
// Contact and support modal with genuine contact options and FAQ links.

import { Mail, MessageSquare, X, Github, HelpCircle, Check } from "lucide-react";
import { useState } from "react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenHelp?: () => void;
}

export function ContactModal({ isOpen, onClose, onOpenHelp }: ContactModalProps) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const supportEmail = "support@interviewprepai.me";

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(supportEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-lg bg-[#0a1428] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8 text-white space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-white/40 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
            <Mail className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h2 id="contact-modal-title" className="text-lg font-bold font-['Plus_Jakarta_Sans'] text-white">
              Get in Touch
            </h2>
            <p className="text-xs text-white/40">We are here to support your interview preparation</p>
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div className="bg-white/4 border border-white/8 rounded-xl p-4 space-y-2">
            <div className="text-xs text-white/40 uppercase font-semibold tracking-wider">Email Support</div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-white text-sm">{supportEmail}</span>
              <button
                onClick={handleCopyEmail}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white/80 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : null}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="text-xs text-white/50 pt-1">
              For bug reports, technical inquiries, or account questions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {onOpenHelp && (
              <button
                onClick={() => {
                  onClose();
                  onOpenHelp();
                }}
                className="p-4 rounded-xl bg-white/3 border border-white/6 hover:bg-white/6 transition-colors text-left flex items-start gap-3 cursor-pointer"
              >
                <HelpCircle className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-xs font-semibold">Help &amp; Guide</strong>
                  <span className="text-[11px] text-white/40">Read tutorials and FAQs in-app</span>
                </div>
              </button>
            )}

            <a
              href="https://github.com/google/interview-prep-app"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-xl bg-white/3 border border-white/6 hover:bg-white/6 transition-colors text-left flex items-start gap-3 cursor-pointer"
            >
              <Github className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white text-xs font-semibold">GitHub Issues</strong>
                <span className="text-[11px] text-white/40">Contribute or report issues</span>
              </div>
            </a>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
