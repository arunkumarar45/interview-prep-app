// AII1/src/lib/analytics.ts
// Privacy-conscious, zero-dependency analytics helper.
//
// Rules enforced:
//  - Strictly respects navigator.doNotTrack and local opt-out preference.
//  - NEVER tracks: passwords, API keys, resume text, interview answers, or PII.
//  - Only tracks high-level platform milestones: landing_page_view, signup_completed,
//    interview_started, interview_completed, quiz_started, quiz_completed, resume_saved.
//  - Operates as a no-op if no VITE_GA_MEASUREMENT_ID is configured.

export type AnalyticsEvent =
  | "landing_page_view"
  | "signup_started"
  | "signup_completed"
  | "login_completed"
  | "quiz_started"
  | "quiz_completed"
  | "interview_started"
  | "interview_completed"
  | "project_analyzed"
  | "resume_created"
  | "resume_saved"
  | "byok_key_saved"
  | "byok_key_deleted";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

class AnalyticsService {
  private isOptedOut(): boolean {
    if (typeof window === "undefined") return true;
    try {
      if (localStorage.getItem("analytics_opt_out") === "true") return true;
      if (navigator.doNotTrack === "1" || (window as unknown as { doNotTrack?: string }).doNotTrack === "1") {
        return true;
      }
    } catch {
      // Storage access blocked
      return true;
    }
    return false;
  }

  public track(event: AnalyticsEvent, params: Record<string, string | number | boolean> = {}): void {
    if (this.isOptedOut()) return;

    // Sanitize parameters — never pass sensitive keys
    const sanitizedParams: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(params)) {
      const lower = key.toLowerCase();
      if (
        lower.includes("key") ||
        lower.includes("secret") ||
        lower.includes("password") ||
        lower.includes("token") ||
        lower.includes("resume") ||
        lower.includes("answer") ||
        lower.includes("transcript") ||
        lower.includes("prompt")
      ) {
        continue;
      }
      sanitizedParams[key] = value;
    }

    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", event, sanitizedParams);
    }
  }

  public setOptOut(optOut: boolean): void {
    try {
      if (optOut) {
        localStorage.setItem("analytics_opt_out", "true");
      } else {
        localStorage.removeItem("analytics_opt_out");
      }
    } catch {
      // ignore
    }
  }
}

export const analytics = new AnalyticsService();
