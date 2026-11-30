// AII1/src/app/components/settings/ApiKeyRequiredModal.tsx
// Shown when an AI request is blocked because the user has not configured a Gemini API key.
// Explains BYOK and provides one-click navigation to Settings.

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
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="byok-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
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
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
            <Key className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 id="byok-modal-title" className="text-lg font-bold font-['Plus_Jakarta_Sans'] text-white">
              Gemini API Key Required
            </h2>
            <p className="text-xs text-white/50">Bring Your Own Key (BYOK) Architecture</p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-white/70 leading-relaxed bg-white/3 border border-white/5 p-4 rounded-xl">
          <p>
            {message ||
              "To generate quiz questions, conduct AI mock interviews, or analyze repositories, you need to connect your personal Google Gemini API key."}
          </p>
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium pt-1">
            <Shield className="w-4 h-4 shrink-0" />
            <span>100% Free from Google AI Studio • Encrypted with AES-256-GCM</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl text-sm font-semibold bg-[#4f6ef7] hover:bg-[#3d5ce5] text-white flex items-center justify-center gap-2 shadow-lg shadow-[#4f6ef7]/20 transition-all cursor-pointer"
          >
            <span>Open AI Settings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto py-3 px-4 rounded-xl text-sm font-medium border border-white/10 hover:bg-white/5 text-white/80 hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Get Free Key</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
