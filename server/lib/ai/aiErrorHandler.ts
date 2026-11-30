// server/lib/ai/aiErrorHandler.ts
// Standardized AI error handling for all AI-powered routes.
// Ensures strict BYOK errors (missing key, invalid key, quota exhausted)
// return appropriate HTTP status codes and safe error messages.

import { Response } from "express";
import { NoApiKeyError, InvalidApiKeyError } from "./AIProviderRouter";

export function handleAIError(
  err: unknown,
  res: Response,
  routeName: string,
  requestId?: string
): void {
  const message = (err instanceof Error ? err.message : String(err)) || "AI request failed";
  const lower = message.toLowerCase();

  console.error(
    JSON.stringify({
      level: "ERROR",
      route: routeName,
      errorName: (err as Error)?.name,
      message: message.slice(0, 200),
      requestId,
    })
  );

  if (err instanceof NoApiKeyError || (err as { code?: string })?.code === "NO_API_KEY") {
    res.status(403).json({
      error: {
        code: "NO_API_KEY",
        message: (err as Error).message || "Please configure your Gemini API key in Settings > AI Provider Settings.",
      },
    });
    return;
  }

  if (err instanceof InvalidApiKeyError || (err as { code?: string })?.code === "INVALID_API_KEY") {
    res.status(422).json({
      error: {
        code: "INVALID_API_KEY",
        message: (err as Error).message || "Your saved Gemini API key is invalid. Please update it in Settings > AI Provider Settings.",
      },
    });
    return;
  }

  if (
    lower.includes("resource_exhausted") ||
    lower.includes("429") ||
    lower.includes("quota exceeded") ||
    lower.includes("quota")
  ) {
    res.status(429).json({
      error: {
        code: "QUOTA_EXCEEDED",
        message: "Your Gemini API quota has been reached. Please check your Google AI Studio plan or limits.",
      },
    });
    return;
  }

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("invalid api key") ||
    lower.includes("api key not valid")
  ) {
    res.status(422).json({
      error: {
        code: "INVALID_API_KEY",
        message: "Your Gemini API key is invalid. Please update your key in Settings > AI Provider Settings.",
      },
    });
    return;
  }

  res.status(502).json({
    error: {
      code: "AI_GENERATION_FAILED",
      message:
        message.length < 150 &&
        !lower.includes("key") &&
        !lower.includes("secret") &&
        !lower.includes("token")
          ? message
          : "Failed to generate AI response. Please try again.",
    },
  });
}
