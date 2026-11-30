// server/lib/gemini.ts
// DEPRECATED / HARDENED:
// Direct singleton Gemini clients that read process.env.GEMINI_API_KEY are removed.
// All AI requests must go through AIProviderRouter.getProviderForUser(userId)
// to strictly enforce Bring Your Own Key (BYOK) with user-isolated credentials.

export const MODEL = "gemini-2.5-flash";

export function callGeminiJSON(): never {
  throw new Error(
    "callGeminiJSON is disabled. All AI requests must use AIProviderRouter with the user's BYOK credential."
  );
}
