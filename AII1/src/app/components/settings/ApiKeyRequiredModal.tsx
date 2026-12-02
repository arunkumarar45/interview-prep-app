// AII1/src/app/components/settings/ApiKeyRequiredModal.tsx
// Shown when an AI request is blocked because the user has not configured a Gemini API key.

import { useEffect } from "react";
import { Key, ExternalLink, X, Shield, ArrowRight } from "lucide-react";

interface ApiKeyRequiredModalProps {
  isOpen: boolean;
  message?: string | null;
  onClose: () => void;
  onOpenSettings: () => void;
}

export function ApiKeyRequiredModal({
  isOpen,
  message,
  onClose,
  onOpenSettings,
}: ApiKeyRequiredModalProps) {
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
      aria-labelledby="byok-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24231F]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white border border-[#E5E0D8] rounded-xl shadow-xl p-6 sm:p-8 text-[#24231F] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#66635B] hover:text-[#24231F] rounded-lg hover:bg-[#EFECE6] transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FDF3EF] border border-[#F3CFC0] flex items-center justify-center shrink-0">
            <Key className="w-5 h-5 text-[#D96B42]" />
          </div>
          <div>
            <h2 id="byok-modal-title" className="text-lg font-bold text-[#24231F]">
              Connect Your Gemini API Key
            </h2>
            <p className="text-xs text-[#66635B]">Bring Your Own Key (BYOK)</p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-[#4A473F] leading-relaxed bg-[#FAF8F5] border border-[#E5E0D8] p-4 rounded-lg">
          <p>
            {message ||
              "To generate quizzes, conduct mock interviews, analyze repositories, or polish resume bullets, please connect your own Google Gemini API key."}
          </p>
          <div className="flex items-center gap-2 text-xs text-[#1E6B43] font-medium pt-1">
            <Shield className="w-4 h-4 shrink-0" />
            <span>Free key available via Google AI Studio · Encrypted with AES-256-GCM</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
          <button
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full sm:flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#D96B42] hover:bg-[#C2572F] text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Configure Key in Settings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto py-2.5 px-4 rounded-lg text-sm font-medium border border-[#D8D2C8] hover:border-[#24231F] text-[#24231F] flex items-center justify-center gap-2 transition-colors cursor-pointer bg-white"
          >
            <span>Get Free Key</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
