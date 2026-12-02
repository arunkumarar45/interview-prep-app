// AII1/src/app/components/legal/ContactModal.tsx
// Contact and support modal with verified email and repository links.

import { Mail, X, Github, HelpCircle, Check, Copy } from "lucide-react";
import { useState, useEffect } from "react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenHelp?: () => void;
}

export function ContactModal({ isOpen, onClose, onOpenHelp }: ContactModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24231F]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white border border-[#E5E0D8] rounded-xl shadow-xl p-6 sm:p-8 text-[#24231F] space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#66635B] hover:text-[#24231F] rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer"
          aria-label="Close contact dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-[#D96B42] shrink-0" />
          <div>
            <h2 id="contact-modal-title" className="text-lg font-bold text-[#24231F]">
              Contact &amp; Support
            </h2>
            <p className="text-xs text-[#66635B]">Questions about your workspace, API keys, or bug reports</p>
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-lg p-4 space-y-2">
            <div className="text-[11px] text-[#66635B] uppercase font-semibold tracking-wider font-['JetBrains_Mono']">
              Email Support
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <a
                href={`mailto:${supportEmail}`}
                className="font-['JetBrains_Mono'] text-[#24231F] text-sm font-medium hover:text-[#D96B42] underline-offset-4 hover:underline"
              >
                {supportEmail}
              </a>
              <button
                onClick={handleCopyEmail}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#D8D2C8] hover:border-[#24231F] text-xs font-medium text-[#24231F] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1E6B43]" /> : <Copy className="w-3.5 h-3.5 text-[#66635B]" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="text-xs text-[#66635B]">
              For technical issues, account support, or feedback.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {onOpenHelp && (
              <button
                onClick={() => {
                  onClose();
                  onOpenHelp();
                }}
                className="p-4 rounded-lg bg-white border border-[#E5E0D8] hover:border-[#D96B42] transition-colors text-left flex items-start gap-3 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 text-[#D96B42] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[#24231F] text-xs font-semibold">User Guide</strong>
                  <span className="text-[11px] text-[#66635B]">Read workflow guides &amp; BYOK setup</span>
                </div>
              </button>
            )}

            <a
              href="https://github.com/arunkumarar45/interview-prep-app"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-lg bg-white border border-[#E5E0D8] hover:border-[#24231F] transition-colors text-left flex items-start gap-3 cursor-pointer"
            >
              <Github className="w-4 h-4 text-[#24231F] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-[#24231F] text-xs font-semibold">GitHub Repository</strong>
                <span className="text-[11px] text-[#66635B]">Report bugs or inspect source</span>
              </div>
            </a>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E0D8] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] text-sm font-semibold cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
