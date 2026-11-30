// server/lib/ai/AIProviderRouter.ts
// Decides which AI provider to use for a given user.
//
// STRICT BYOK ENFORCEMENT:
//   1. Authenticated user MUST provide their own API key (BYOK).
//   2. If user has a valid BYOK credential for the requested provider → use it.
//   3. If user has NO key or an invalid key → FAIL CLOSED with NoApiKeyError / InvalidApiKeyError.
//   4. NO FALLBACK to platform or server owner key exists under any circumstances.
//
// Security:
//   - Decrypted key exists ONLY in memory during the request.
//   - Never returned to any caller beyond the AIProvider instance.
//   - Never logged (even on error).
//   - Logs AI usage to ai_usage table after every call.

import { supabaseAdmin } from "../supabase";
import { GeminiProvider, GEMINI_MODEL } from "./GeminiProvider";
import type { AIProvider, AICallOptions } from "./AIProvider";
import {
  decryptCredential,
  deserializeCredential,
} from "./credentialCrypto";

const VALID_PROVIDERS = new Set(["gemini", "openai", "anthropic"]);
const DEFAULT_PROVIDER = "gemini";

// Cost estimates per 1M tokens (USD) — Gemini 2.5 Flash approximate pricing
const GEMINI_COST_PER_1M_INPUT = 0.075;  // $0.075 / 1M input tokens
const GEMINI_COST_PER_1M_OUTPUT = 0.30;  // $0.30 / 1M output tokens

export class NoApiKeyError extends Error {
  readonly code = "NO_API_KEY";
  readonly statusCode = 403;
  constructor(provider = "gemini") {
    super(`No ${provider} API key configured. Please add your personal Gemini API key in Settings > AI Provider Settings to use AI features.`);
    this.name = "NoApiKeyError";
  }
}

export class InvalidApiKeyError extends Error {
  readonly code = "INVALID_API_KEY";
  readonly statusCode = 422;
  constructor(message?: string) {
    super(message ?? "Your saved Gemini API key is invalid or could not be verified. Please check or update it in Settings > AI Provider Settings.");
    this.name = "InvalidApiKeyError";
  }
}

// Rough token estimation (4 chars ≈ 1 token)
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Returns an AIProvider for the given user.
 * Strictly uses the user's stored BYOK credential.
 * FAILS CLOSED if no valid credential is configured — NEVER falls back to owner keys.
 *
 * @param userId        The authenticated user ID
 * @param providerName  The AI provider name (default: "gemini")
 * @returns             AIProvider and isByok: true
 * @throws              NoApiKeyError if no key is configured
 * @throws              InvalidApiKeyError if stored key is invalid or fails decryption
 */
export async function getProviderForUser(
  userId: string,
  providerName = DEFAULT_PROVIDER
): Promise<{ provider: AIProvider; isByok: boolean }> {
  if (!userId) {
    throw new Error("Unauthorized: userId is required to resolve AI provider");
  }

  if (!VALID_PROVIDERS.has(providerName)) {
    throw new Error(`Unknown AI provider: ${providerName}`);
  }

  // Only Gemini is implemented currently
  if (providerName !== "gemini") {
    throw new Error(`Provider '${providerName}' is not yet supported. Only Gemini is currently supported.`);
  }

  // Fetch user's BYOK credential
  const { data: credential, error: dbError } = await supabaseAdmin
    .from("ai_credentials")
    .select("encrypted_secret, status")
    .eq("user_id", userId)
    .eq("provider", providerName)
    .maybeSingle();

  if (dbError) {
    console.error(
      JSON.stringify({
        level: "ERROR",
        message: "Failed to query ai_credentials from Supabase",
        userId,
        provider: providerName,
      })
    );
    throw new Error("Failed to verify AI credentials. Please try again.");
  }

  if (!credential || !credential.encrypted_secret) {
    throw new NoApiKeyError(providerName);
  }

  if (credential.status !== "valid") {
    throw new InvalidApiKeyError(
      "Your saved Gemini API key is currently marked invalid or untested. Please test and update your key in Settings > AI Provider Settings."
    );
  }

  try {
    const stored = deserializeCredential(credential.encrypted_secret);
    const plaintext = decryptCredential(stored);
    // plaintext exists only in this stack frame — not stored, not logged
    return { provider: new GeminiProvider(plaintext), isByok: true };
  } catch (err) {
    console.error(
      JSON.stringify({
        level: "ERROR",
        message: "BYOK credential decryption failed",
        userId,
        provider: providerName,
      })
    );
    throw new InvalidApiKeyError(
      "Failed to decrypt your stored Gemini API key. Please re-enter your key in Settings > AI Provider Settings."
    );
  }
}

/**
 * Wraps a provider call with usage logging to ai_usage table.
 * Logs: provider, model, operation, latency, estimated tokens/cost, success/failure.
 * Never logs prompt content, API keys, or user data.
 */
export async function callWithUsageTracking<T>(
  userId: string,
  provider: AIProvider,
  isByok: boolean,
  prompt: string,
  options: AICallOptions
): Promise<T> {
  const startMs = Date.now();
  const inputTokensEst = estimateTokens(prompt);
  let success = true;
  let errorCode: string | undefined;
  let result: T;
  let outputTokensEst = 0;

  try {
    result = await provider.generateJSON<T>(prompt, options);
    outputTokensEst = estimateTokens(JSON.stringify(result));
  } catch (err) {
    success = false;
    errorCode = (err as Error).message?.slice(0, 100);
    throw err;
  } finally {
    const latencyMs = Date.now() - startMs;
    const estimatedCostUsd =
      (inputTokensEst / 1_000_000) * GEMINI_COST_PER_1M_INPUT +
      (outputTokensEst / 1_000_000) * GEMINI_COST_PER_1M_OUTPUT;

    // Fire-and-forget — don't let usage logging block or fail the request
    supabaseAdmin
      .from("ai_usage")
      .insert({
        user_id: userId,
        provider: provider.provider,
        model: provider.model,
        operation: options.operation,
        is_byok: isByok,
        input_tokens: inputTokensEst,
        output_tokens: outputTokensEst,
        latency_ms: latencyMs,
        estimated_cost_usd: estimatedCostUsd,
        success,
        error_code: errorCode ?? null,
      })
      .then(({ error }) => {
        if (error) {
          console.warn(
            JSON.stringify({
              level: "WARN",
              message: "Failed to log AI usage",
              supabaseError: error.message?.slice(0, 100),
            })
          );
        }
      });
  }

  return result!;
}
