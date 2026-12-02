// AII1/src/app/components/auth/ResetPasswordScreen.tsx
// Dedicated Password Reset Screen for recovery sessions.

import { useState } from "react";
import { Lock, CheckCircle2, AlertCircle, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { BrandLogo } from "../brand/BrandLogo";

interface ResetPasswordScreenProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function ResetPasswordScreen({ onSuccess, onCancel }: ResetPasswordScreenProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password must contain both letters and numbers.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify both fields.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        if (
          updateError.message.toLowerCase().includes("session") ||
          updateError.message.toLowerCase().includes("expired")
        ) {
          setError("Your password reset link has expired or is invalid. Please request a new reset email.");
        } else {
          setError(updateError.message || "Failed to update password. Please try again.");
        }
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (err) {
      setError((err as Error).message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] flex items-center justify-center p-6 text-[#24231F]">
      <div className="w-full max-w-md bg-white border border-[#E5E0D8] rounded-xl p-8 shadow-sm">
        <div className="mb-8">
          <BrandLogo variant="full" theme="light" size="md" />
        </div>

        {success ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#EEF6F1] border border-[#C5DEC9] flex items-center justify-center text-[#1E6B43] mx-auto">
              <CheckCircle2 size={24} />
            </div>
            <h2 className="text-xl font-bold text-[#24231F]">Password Updated</h2>
            <p className="text-sm text-[#66635B]">
              Your password has been changed successfully. Redirecting to your workspace...
            </p>
            <button
              onClick={onSuccess}
              className="mt-2 w-full py-2.5 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              Continue to Dashboard <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold text-[#24231F] mb-1.5">
              Reset Your Password
            </h1>
            <p className="text-sm text-[#66635B] mb-6">
              Enter and confirm your new password below.
            </p>

            {error && (
              <div role="alert" className="mb-5 p-3.5 rounded-lg bg-[#FCEEEE] border border-[#F0C6C4] text-xs text-[#8E1C16] flex items-start gap-2.5">
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-[#B3261E]" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label htmlFor="new-password-input" className="block text-xs font-semibold text-[#4A473F] mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 chars (letters & numbers)"
                    required
                    className="w-full bg-white border border-[#D8D2C8] rounded-lg px-3.5 py-2.5 pr-10 text-sm text-[#24231F] placeholder:text-[#8C887E] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C887E] hover:text-[#24231F] cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password-input" className="block text-xs font-semibold text-[#4A473F] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  id="confirm-password-input"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  required
                  className="w-full bg-white border border-[#D8D2C8] rounded-lg px-3.5 py-2.5 text-sm text-[#24231F] placeholder:text-[#8C887E] focus:outline-none focus:border-[#D96B42] focus:ring-2 focus:ring-[#D96B42]/15"
                />
              </div>

              <div className="pt-2">
                <button
                  id="save-new-password-btn"
                  type="submit"
                  disabled={loading || !password || !confirmPassword}
                  className="w-full py-2.5 rounded-lg bg-[#D96B42] hover:bg-[#C2572F] text-white font-semibold text-sm transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      Set New Password
                    </>
                  )}
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={onCancel}
                  className="text-xs text-[#66635B] hover:text-[#24231F] transition-colors cursor-pointer"
                >
                  Cancel and return to sign in
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
