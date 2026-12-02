// AII1/src/app/components/settings/AiProviderSettings.tsx
// BYOK (Bring Your Own Key) AI provider settings panel.

import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../lib/api";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Lock,
  Check,
  Key,
} from "lucide-react";
import { InlineAlert, Tag, Panel } from "../design/Primitives";

interface ProviderRecord {
  id: string;
  provider: string;
  key_last4: string;
  status: "valid" | "invalid" | "untested";
  last_verified_at: string | null;
}

interface ValidationResponse {
  status: "VALID" | "INVALID" | "QUOTA_EXCEEDED" | "BILLING_REQUIRED" | "BLOCKED" | "NETWORK_ERROR";
  message: string;
  keyLast4?: string;
}

interface AiProviderSettingsProps {
  onBack?: () => void;
  embedded?: boolean;
}

function maskKey(last4: string): string {
  return `••••••••••••${last4}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const GOOGLE_AI_STUDIO_URL = "https://aistudio.google.com/app/apikey";

function StatusBadge({ status }: { status: ProviderRecord["status"] }) {
  if (status === "valid") {
    return (
      <Tag variant="success">
        <CheckCircle2 size={12} /> Connected
      </Tag>
    );
  }
  if (status === "invalid") {
    return (
      <Tag variant="danger">
        <XCircle size={12} /> Invalid Key
      </Tag>
    );
  }
  return (
    <Tag variant="warning">
      <AlertCircle size={12} /> Untested
    </Tag>
  );
}

export function AiProviderSettings({ onBack, embedded = false }: AiProviderSettingsProps) {
  const [providers, setProviders] = useState<ProviderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testingNewKey, setTestingNewKey] = useState(false);
  const [testedKeyVal, setTestedKeyVal] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null);
  const [testingSaved, setTestingSaved] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const selectedProvider = "gemini";

  const loadProviders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ providers: ProviderRecord[] }>("/api/ai/providers");
      setProviders(data.providers ?? []);
    } catch (err) {
      setMessage({
        type: "error",
        text: (err as Error).message || "Failed to load AI provider status.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  const showMsg = (type: "success" | "error" | "info", text: string) => {
    setMessage({ type, text });
    if (type !== "error") {
      setTimeout(() => setMessage(null), 6000);
    }
  };

  const handleTestNewKey = async () => {
    if (!apiKey.trim()) {
      showMsg("error", "Please enter a Gemini API key to test.");
      return;
    }
    setTestingNewKey(true);
    setValidationResult(null);
    try {
      const res = await apiFetch<ValidationResponse>("/api/ai/credentials/validate", {
        method: "POST",
        body: JSON.stringify({ provider: selectedProvider, apiKey: apiKey.trim() }),
      });
      setValidationResult(res);
      setTestedKeyVal(apiKey.trim());

      if (res.status === "VALID") {
        showMsg("success", "API key verified. Click 'Save API Key' to encrypt and store it.");
      } else {
        showMsg("error", res.message || `Validation returned ${res.status}.`);
      }
    } catch (err) {
      showMsg("error", (err as Error).message || "Failed to validate key.");
    } finally {
      setTestingNewKey(false);
    }
  };

  const handleSave = async () => {
    if (!apiKey.trim()) {
      showMsg("error", "Please enter your API key.");
      return;
    }
    if (testedKeyVal !== apiKey.trim() || validationResult?.status !== "VALID") {
      showMsg("info", "Please test your API key first to confirm it works.");
      return;
    }

    setSaving(true);
    try {
      const result = await apiFetch<{
        provider: string;
        keyLast4: string;
        status: string;
        message: string;
      }>("/api/ai/credentials", {
        method: "POST",
        body: JSON.stringify({ provider: selectedProvider, apiKey: apiKey.trim() }),
      });

      setApiKey("");
      setTestedKeyVal(null);
      setValidationResult(null);
      setShowKey(false);

      if (result.status === "valid") {
        showMsg("success", "Gemini API key encrypted and saved to your account.");
      } else {
        showMsg("error", result.message || "Key saved but could not be verified.");
      }
      await loadProviders();
    } catch (err) {
      showMsg("error", (err as Error).message || "Failed to save API key.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestSaved = async (provider: string) => {
    setTestingSaved(provider);
    try {
      const result = await apiFetch<{ status: string; message?: string }>(
        `/api/ai/credentials/${provider}/test`,
        {
          method: "POST",
          body: JSON.stringify({}),
        }
      );
      showMsg(
        result.status === "valid" ? "success" : "error",
        result.status === "valid"
          ? "Saved API key is active and working."
          : result.message || "Saved API key check failed."
      );
      await loadProviders();
    } catch (err) {
      showMsg("error", (err as Error).message || "Test failed.");
    } finally {
      setTestingSaved(null);
    }
  };

  const handleDelete = async (provider: string) => {
    if (!confirm("Remove your saved Gemini API key? AI generation features will stop until you add a new key.")) return;
    setDeleting(provider);
    try {
      await apiFetch(`/api/ai/credentials/${provider}`, { method: "DELETE" });
      showMsg("success", "API key removed from your account.");
      await loadProviders();
    } catch (err) {
      showMsg("error", (err as Error).message || "Failed to remove key.");
    } finally {
      setDeleting(null);
    }
  };

  const savedProvider = providers.find((p) => p.provider === selectedProvider);
  const isCurrentKeyTestedAndValid =
    testedKeyVal === apiKey.trim() && validationResult?.status === "VALID";

  return (
    <div className={embedded ? "space-y-6" : "max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-6 text-[#24231F]"}>
      {!embedded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E0D8]">
          <div>
            <p className="text-[11px] font-['JetBrains_Mono'] uppercase tracking-wider text-[#D96B42] font-semibold mb-1">
              AI Configuration · Strict BYOK
            </p>
            <h1 className="text-2xl font-bold text-[#24231F]">AI Provider &amp; API Key</h1>
            <p className="text-sm text-[#66635B] mt-1">
              Connect your personal Google Gemini API key. All AI generation runs directly on your own quota.
            </p>
          </div>
          {onBack && (
            <button
              onClick={onBack}
              className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#FAF8F5] text-xs font-semibold text-[#24231F] cursor-pointer transition-colors"
            >
              ← Back to Profile &amp; Settings
            </button>
          )}
        </div>
      )}

      {message && (
        <InlineAlert type={message.type} message={message.text} />
      )}

      {/* Connection Form Card */}
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#E5E0D8] bg-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E5E0D8] flex items-center justify-center">
              <Key className="w-4 h-4 text-[#D96B42]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#24231F]">Google Gemini</div>
              <div className="text-xs text-[#66635B] font-['JetBrains_Mono']">gemini-2.5-flash</div>
            </div>
          </div>
          {loading ? (
            <Loader2 size={16} className="text-[#8C887E] animate-spin" />
          ) : savedProvider ? (
            <StatusBadge status={savedProvider.status} />
          ) : (
            <Tag variant="warning">
              <AlertCircle size={12} /> No Key Configured
            </Tag>
          )}
        </div>

        {/* Active Saved Key Row */}
        {savedProvider && (
          <div className="px-5 sm:px-6 py-4 border-b border-[#E5E0D8] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-[11px] font-['JetBrains_Mono'] text-[#66635B] uppercase tracking-wider font-semibold">
                Stored Key
              </div>
              <div className="font-['JetBrains_Mono'] text-sm font-semibold text-[#24231F] tracking-wider">
                {maskKey(savedProvider.key_last4)}
              </div>
              <div className="text-xs text-[#66635B]">
                Last verified: {formatDate(savedProvider.last_verified_at)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleTestSaved(savedProvider.provider)}
                disabled={!!testingSaved}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8D2C8] bg-white hover:bg-[#FAF8F5] text-xs font-semibold text-[#24231F] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {testingSaved === savedProvider.provider ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <RefreshCw size={12} />
                )}
                Re-test Key
              </button>
              <button
                onClick={() => handleDelete(savedProvider.provider)}
                disabled={!!deleting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#F0C6C4] bg-[#FCEEEE] hover:bg-[#F9DFDE] text-[#B3261E] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {deleting === savedProvider.provider ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Trash2 size={12} />
                )}
                Remove Key
              </button>
            </div>
          </div>
        )}

        {/* Key Input Area */}
        <div className="p-5 sm:p-6 space-y-4">
          <div>
            <label htmlFor="gemini-api-key-input" className="block text-xs font-semibold text-[#4A473F] mb-1.5">
              {savedProvider ? "Update with a new Gemini API Key" : "Paste your Google Gemini API Key"}
            </label>
            <div className="relative">
              <input
                id="gemini-api-key-input"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (testedKeyVal !== e.target.value.trim()) {
                    setValidationResult(null);
                  }
                }}
                placeholder="AIzaSy..."
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-white border border-[#D8D2C8] rounded-lg px-4 py-2.5 pr-20 text-sm text-[#24231F] placeholder:text-[#8C887E] font-['JetBrains_Mono'] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#66635B] hover:text-[#24231F] px-2.5 py-1 rounded-md bg-[#EFECE6] hover:bg-[#E5E0D8] transition-colors cursor-pointer font-medium"
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {validationResult && (
            <InlineAlert
              type={validationResult.status === "VALID" ? "success" : "error"}
              title={`Validation: ${validationResult.status}`}
              message={validationResult.message}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <a
              href={GOOGLE_AI_STUDIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D96B42] hover:text-[#B84E28] underline-offset-4 hover:underline"
            >
              Create a free key at Google AI Studio <ExternalLink size={12} />
            </a>

            <div className="flex items-center gap-2.5">
              <button
                id="test-api-key-btn"
                type="button"
                onClick={handleTestNewKey}
                disabled={testingNewKey || !apiKey.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#D8D2C8] hover:border-[#24231F] text-[#24231F] text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {testingNewKey ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                {testingNewKey ? "Testing..." : "1. Test Key"}
              </button>

              <button
                id="save-api-key-btn"
                type="button"
                onClick={handleSave}
                disabled={saving || !isCurrentKeyTestedAndValid}
                title={!isCurrentKeyTestedAndValid ? "Test your key first before saving" : "Encrypt & save key"}
                className="flex items-center gap-1.5 px-4.5 py-2 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white text-xs font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                {saving ? "Saving..." : "2. Save Encrypted Key"}
              </button>
            </div>
          </div>
        </div>
      </Panel>

      {/* Instructions & Security Facts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Panel tone="linen" className="p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#24231F]">Setup Steps (Google AI Studio)</h3>
          <ol className="text-xs text-[#4A473F] space-y-2 list-decimal pl-4 leading-relaxed">
            <li>Open <a href={GOOGLE_AI_STUDIO_URL} target="_blank" rel="noopener noreferrer" className="text-[#D96B42] font-medium hover:underline">aistudio.google.com/app/apikey</a> and sign in with Google.</li>
            <li>Click <strong>Create API key</strong> and select or create a project.</li>
            <li>Copy the key string starting with <code className="px-1 py-0.5 rounded bg-[#EFECE6] font-['JetBrains_Mono']">AIza...</code>.</li>
            <li>Paste above, click <strong>1. Test Key</strong>, then <strong>2. Save Encrypted Key</strong>.</li>
          </ol>
        </Panel>

        <Panel tone="linen" className="p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#24231F] flex items-center gap-1.5">
            <Lock size={14} className="text-[#1E6B43]" />
            How Your Key Is Protected
          </h3>
          <ul className="text-xs text-[#4A473F] space-y-2 leading-relaxed">
            <li><strong>AES-256-GCM encryption:</strong> Keys are encrypted server-side before database storage.</li>
            <li><strong>Zero fallback:</strong> Visitor traffic never touches owner or third-party credentials.</li>
            <li><strong>Redacted display:</strong> Only the final 4 characters are shown after saving.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
