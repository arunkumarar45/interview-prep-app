import { useState, useEffect } from "react";
import { ArrowRight, Check, AlertCircle, Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { BrandLogo } from "../brand/BrandLogo";
import { TOPIC_REGISTRY } from "../../../lib/topicRegistry";
import type { Screen } from "./types";
import { Btn, InlineAlert, Panel, FIELD_CLASS } from "../design/Primitives";

export function GoogleIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function getAuthRedirectUrl(suffix = ""): string {
  const origin =
    typeof window !== "undefined" && window.location.origin && window.location.origin !== "null"
      ? window.location.origin
      : "https://interviewprepai.me";
  return `${origin}${suffix}`;
}

async function initiateGoogleSignIn(onError?: (msg: string) => void) {
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: getAuthRedirectUrl() },
    });
    if (error && onError) {
      onError(error.message);
    } else if (error) {
      alert(`Google sign-in error: ${error.message}`);
    }
  } catch (err: unknown) {
    const msg = (err as Error)?.message || "Could not connect to authentication provider.";
    if (onError) onError(msg);
    else alert(msg);
  }
}

export function LandingScreen({
  navigate,
  onOpenPrivacy,
  onOpenTerms,
  onOpenContact,
}: {
  navigate: (s: Screen) => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenContact?: () => void;
}) {
  const [oauthError, setOauthError] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#24231F] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#E5E0D8] bg-[#F4F1EA]/95 backdrop-blur-xs sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <BrandLogo variant="full" theme="light" size="md" />
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => initiateGoogleSignIn(setOauthError)}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-[#D8D2C8] hover:border-[#24231F] text-[#24231F] transition-colors cursor-pointer"
            >
              <GoogleIcon className="w-3.5 h-3.5" />
              Continue with Google
            </button>
            <Btn variant="primary" size="sm" onClick={() => navigate("auth")}>
              Sign in
            </Btn>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {oauthError && (
          <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-6">
            <InlineAlert type="error" message={oauthError} />
          </div>
        )}

        {/* Editorial Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-8 pt-14 sm:pt-20 pb-14 border-b border-[#E5E0D8]">
          <div className="max-w-3xl">
            <p className="font-['JetBrains_Mono'] text-xs uppercase tracking-wider text-[#D96B42] font-semibold mb-4">
              For Computer Science Students &amp; Software Engineers
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#24231F] leading-[1.08] tracking-tight mb-6">
              Structured interview practice,{" "}
              <span className="text-[#D96B42]">grounded in your real code.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#4A473F] leading-relaxed max-w-2xl mb-8">
              Drill {TOPIC_REGISTRY.length} canonical engineering topics, rehearse technical and behavioral rounds by voice or text, defend actual repository files, and format ATS-friendly resumes — powered privately with your own Gemini API key.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={() => initiateGoogleSignIn(setOauthError)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg text-sm font-semibold bg-[#24231F] hover:bg-[#3A3832] text-[#F4F1EA] transition-colors cursor-pointer"
              >
                <GoogleIcon className="w-4 h-4" />
                Continue with Google
              </button>
              <Btn variant="secondary" size="lg" onClick={() => navigate("auth")}>
                Sign in with Email <ArrowRight className="w-4 h-4" />
              </Btn>
            </div>
          </div>

          {/* Factual Capabilities Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-14 pt-8 border-t border-[#E5E0D8]">
            {[
              { label: "Canonical Domains", value: `${TOPIC_REGISTRY.length} CS Subjects` },
              { label: "Interview Modes", value: "Technical, HR, Resume & Repo" },
              { label: "Project Defense", value: "Code-Verified Snippets" },
              { label: "Key Ownership", value: "Strict BYOK · AES-256" },
            ].map((item) => (
              <div key={item.label}>
                <div className="text-xs font-['JetBrains_Mono'] uppercase tracking-wider text-[#66635B] mb-1">
                  {item.label}
                </div>
                <div className="text-sm sm:text-base font-bold text-[#24231F]">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Core Modules — Editorial Two-Column Breakdown */}
        <section className="max-w-5xl mx-auto px-4 sm:px-8 py-16">
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#24231F] mb-2">
              An integrated preparation workbench
            </h2>
            <p className="text-sm sm:text-base text-[#66635B]">
              Every module connects your knowledge gaps, codebase evidence, and resume claims.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 border-t border-[#E5E0D8] pt-8">
            {[
              {
                num: "01",
                title: "Curriculum Quizzes & PDF Notes",
                desc: `Practice multiple-choice questions across ${TOPIC_REGISTRY.length} core engineering domains—or upload PDF lecture notes to turn your own study material into drills.`,
                linkLabel: "Explore technical practice",
                route: "seo-technical-practice" as Screen,
                href: "/technical-interview-practice",
              },
              {
                num: "02",
                title: "Voice & Text Mock Interviews",
                desc: "Simulate Technical, Behavioral (STAR), Resume Deep-Dive, and Project Defense interviews with evaluation across clarity, concept coverage, and filler words.",
                linkLabel: "Explore interview room",
                route: "seo-mock-interview" as Screen,
                href: "/ai-mock-interview",
              },
              {
                num: "03",
                title: "Repository Project Analyzer",
                desc: "Upload a ZIP archive or paste a public GitHub URL. Extracts detected stack, data flow, key files, security observations, and code-grounded interview questions.",
                linkLabel: "Explore project defense",
                route: "seo-project-defense" as Screen,
                href: "/project-interview-preparation",
              },
              {
                num: "04",
                title: "ATS-Friendly Resume Studio",
                desc: "Draft clean single-column resumes, pull factual bullets straight from your codebases, check bullet action verbs, and export readable multi-page PDFs.",
                linkLabel: "Explore resume studio",
                route: "seo-resume-analyzer" as Screen,
                href: "/resume-analyzer",
              },
            ].map((item) => (
              <div key={item.num} className="pb-6 border-b border-[#E5E0D8] flex flex-col justify-between">
                <div>
                  <span className="font-['JetBrains_Mono'] text-xs font-semibold text-[#D96B42]">
                    {item.num}
                  </span>
                  <h3 className="text-lg font-bold text-[#24231F] mt-1 mb-2">{item.title}</h3>
                  <p className="text-sm text-[#66635B] leading-relaxed mb-4">{item.desc}</p>
                </div>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.route);
                  }}
                  className="self-start text-xs font-semibold text-[#24231F] hover:text-[#D96B42] inline-flex items-center gap-1.5 transition-colors"
                >
                  {item.linkLabel} <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Strict BYOK Architecture Notice */}
        <section className="max-w-5xl mx-auto px-4 sm:px-8 pb-16">
          <Panel tone="linen" className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-11 h-11 rounded-lg bg-[#EEF6F1] border border-[#C5DEC9] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-[#1E6B43]" />
            </div>
            <div className="flex-1 space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-[#24231F]">
                Strict Bring-Your-Own-Key (BYOK) Privacy
              </h3>
              <p className="text-sm text-[#66635B] leading-relaxed">
                Zero subscription fees or hidden markups. Connect your own Google AI Studio Gemini API key, encrypted server-side using AES-256-GCM. Requests consume only your quota and your keys are never shared or exposed.
              </p>
            </div>
          </Panel>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5E0D8] bg-[#FAF8F5] py-7 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#66635B]">
          <span>© 2026 InterviewPrep AI</span>
          <nav aria-label="Guides and platform tools" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href="/ai-mock-interview"
              onClick={(e) => {
                e.preventDefault();
                navigate("seo-mock-interview");
              }}
              className="hover:text-[#24231F]"
            >
              Mock Interviews
            </a>
            <a
              href="/technical-interview-practice"
              onClick={(e) => {
                e.preventDefault();
                navigate("seo-technical-practice");
              }}
              className="hover:text-[#24231F]"
            >
              Topic Practice
            </a>
            <a
              href="/project-interview-preparation"
              onClick={(e) => {
                e.preventDefault();
                navigate("seo-project-defense");
              }}
              className="hover:text-[#24231F]"
            >
              Project Defense
            </a>
            <a
              href="/resume-analyzer"
              onClick={(e) => {
                e.preventDefault();
                navigate("seo-resume-analyzer");
              }}
              className="hover:text-[#24231F]"
            >
              Resume Studio
            </a>
          </nav>
          <div className="flex flex-wrap items-center gap-6">
            <button onClick={onOpenPrivacy} className="hover:text-[#24231F] cursor-pointer">
              Privacy Policy
            </button>
            <button onClick={onOpenTerms} className="hover:text-[#24231F] cursor-pointer">
              Terms of Service
            </button>
            <button onClick={onOpenContact} className="hover:text-[#24231F] cursor-pointer">
              Contact &amp; Support
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AuthScreen({
  navigate,
  initialMessage,
}: {
  navigate: (s: Screen) => void;
  initialMessage?: string | null;
}) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialMessage ?? null);
  const [resetSent, setResetSent] = useState(false);
  const [signupNotice, setSignupNotice] = useState<string | null>(null);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oauthError =
      searchParams.get("error_description") ||
      searchParams.get("error") ||
      hashParams.get("error_description") ||
      hashParams.get("error");
    if (oauthError) {
      setError(oauthError.replace(/\+/g, " "));
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError(null);
    await initiateGoogleSignIn((msg) => {
      setError(msg);
      setGoogleLoading(false);
    });
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError("Enter your email address first, then click Forgot password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: e } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: getAuthRedirectUrl("#type=recovery"),
      });
      if (e) throw e;
      setResetSent(true);
    } catch (e: unknown) {
      setError((e as Error).message ?? "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    setSignupNotice(null);
    try {
      if (mode === "signup") {
        const { data, error: signErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || undefined },
            emailRedirectTo: getAuthRedirectUrl(),
          },
        });
        if (signErr) throw signErr;
        if (!data.session) {
          setSignupNotice("Confirmation link sent to your email. Verify your address to sign in.");
          return;
        }
      } else {
        const { error: loginErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (loginErr) throw loginErr;
      }
      navigate("dashboard");
    } catch (err: unknown) {
      setError((err as Error).message ?? "Authentication failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] flex flex-col lg:flex-row text-[#24231F]">
      {/* Editorial Left Column */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-14 border-r border-[#E5E0D8] bg-[#FAF8F5]">
        <div>
          <button onClick={() => navigate("landing")} className="cursor-pointer">
            <BrandLogo variant="full" theme="light" size="md" />
          </button>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-4xl font-extrabold text-[#24231F] leading-tight tracking-tight">
            Focused preparation, built around real work.
          </h1>
          <ul className="space-y-3 text-sm text-[#4A473F]">
            {[
              "Adaptive mock interviews via voice or text",
              "Analyze GitHub repos and defend your code",
              "Track weak concepts and clarify misconceptions",
              "Direct control with your own Gemini API key",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#D96B42] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[#66635B] font-['JetBrains_Mono']">
          interviewprepai.me
        </p>
      </div>

      {/* Form Column */}
      <div className="w-full lg:w-[480px] flex-1 lg:flex-none flex flex-col justify-center px-6 sm:px-12 py-12 bg-white">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate("landing")}
            className="text-xs font-semibold text-[#66635B] hover:text-[#24231F] cursor-pointer"
          >
            ← Back to Home
          </button>
          <div className="lg:hidden">
            <BrandLogo variant="symbol" theme="light" size="sm" />
          </div>
        </div>

        <div className="flex bg-[#EFECE6] rounded-lg p-1 mb-6 border border-[#E5E0D8]">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setSignupNotice(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === m ? "bg-white text-[#24231F] shadow-xs" : "text-[#66635B] hover:text-[#24231F]"
              }`}
            >
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading || loading}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-lg bg-white border border-[#D8D2C8] hover:border-[#24231F] text-[#24231F] text-sm font-semibold transition-colors mb-5 cursor-pointer disabled:opacity-50"
        >
          {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon className="w-4 h-4" />}
          {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
        </button>

        <div className="relative mb-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E0D8]" />
          </div>
          <div className="relative flex justify-center text-xs text-[#8C887E]">
            <span className="bg-white px-3">or use email</span>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2.5 bg-[#FCEEEE] border border-[#F0C6C4] rounded-lg px-3.5 py-2.5 text-xs text-[#8E1C16]">
            <AlertCircle className="w-4 h-4 text-[#B3261E] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {signupNotice && (
          <div role="status" className="mb-4">
            <InlineAlert type="success" message={signupNotice} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#4A473F] mb-1.5">
                Full name
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Arjun Mehta"
                className={FIELD_CLASS}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#4A473F] mb-1.5">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-[#4A473F] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className={`${FIELD_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C887E] hover:text-[#24231F] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Btn id="auth-submit" type="submit" variant="primary" className="w-full mt-2" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </>
            ) : (
              <>
                {mode === "login" ? "Sign in" : "Create account"}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Btn>
        </form>

        {mode === "login" && (
          <p className="text-center text-xs text-[#66635B] mt-5">
            {resetSent ? (
              <span className="text-[#1E6B43] font-medium">Password reset link sent to your email.</span>
            ) : (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="hover:text-[#24231F] cursor-pointer underline underline-offset-4"
              >
                Forgot your password?
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
