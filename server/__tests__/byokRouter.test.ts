// server/__tests__/byokRouter.test.ts
// Unit and integration tests for strict Bring Your Own Key (BYOK) enforcement.
// Verifies that:
//  - Users without an API key are blocked (fail-closed, code: NO_API_KEY).
//  - Server NEVER falls back to process.env.GEMINI_API_KEY.
//  - Invalid or corrupted keys return InvalidApiKeyError.
//  - User keys are strictly isolated per user_id.
//  - handleAIError formats 403, 422, 429 properly and never leaks key material.

const TEST_ENCRYPTION_KEY = Buffer.alloc(32, 0x5a).toString("base64");
process.env.CREDENTIAL_ENCRYPTION_KEY = TEST_ENCRYPTION_KEY;

let mockQueryResult: { data: any; error: any } = { data: null, error: null };
export const mockEq = jest.fn();

// Must mock supabaseAdmin BEFORE importing AIProviderRouter
jest.mock("../lib/supabase", () => ({
  supabaseAdmin: {
    from: jest.fn().mockImplementation(() => ({
      select: jest.fn().mockReturnThis(),
      eq: mockEq.mockReturnThis(),
      maybeSingle: jest.fn().mockImplementation(() => Promise.resolve(mockQueryResult)),
      insert: jest.fn().mockImplementation(() => Promise.resolve({ error: null })),
    })),
  },
}));

import {
  getProviderForUser,
  NoApiKeyError,
  InvalidApiKeyError,
} from "../lib/ai/AIProviderRouter";
import { handleAIError } from "../lib/ai/aiErrorHandler";
import {
  encryptCredential,
  serializeCredential,
} from "../lib/ai/credentialCrypto";

beforeEach(() => {
  mockQueryResult = { data: null, error: null };
  mockEq.mockClear();
});

afterAll(() => {
  delete process.env.CREDENTIAL_ENCRYPTION_KEY;
  delete process.env.GEMINI_API_KEY;
});

describe("Strict BYOK Enforcement in AIProviderRouter", () => {
  it("fails closed with NoApiKeyError when user has no credential configured", async () => {
    mockQueryResult = { data: null, error: null };

    // Explicitly set an owner key in env to prove it is NEVER used as fallback
    process.env.GEMINI_API_KEY = "OWNER_SECRET_PLATFORM_KEY_NEVER_USE";

    await expect(getProviderForUser("user-without-key")).rejects.toThrow(NoApiKeyError);

    try {
      await getProviderForUser("user-without-key");
    } catch (err: any) {
      expect(err.code).toBe("NO_API_KEY");
      expect(err.statusCode).toBe(403);
      expect(err.message).toContain("No gemini API key configured");
      expect(err.message).not.toContain("OWNER_SECRET");
    }
  });

  it("throws InvalidApiKeyError when credential status is marked invalid", async () => {
    mockQueryResult = {
      data: {
        encrypted_secret: "some-data",
        status: "invalid",
      },
      error: null,
    };

    await expect(getProviderForUser("user-with-invalid-key")).rejects.toThrow(InvalidApiKeyError);
  });

  it("throws InvalidApiKeyError when stored credential ciphertext is corrupted", async () => {
    mockQueryResult = {
      data: {
        encrypted_secret: "not-valid-json-ciphertext",
        status: "valid",
      },
      error: null,
    };

    await expect(getProviderForUser("user-with-corrupted-key")).rejects.toThrow(InvalidApiKeyError);
  });

  it("successfully returns a provider when user has a valid encrypted key", async () => {
    const rawKey = "AIzaSy_VALID_TEST_KEY_1234567890";
    const encrypted = encryptCredential(rawKey);
    const serialized = serializeCredential(encrypted);

    mockQueryResult = {
      data: {
        encrypted_secret: serialized,
        status: "valid",
      },
      error: null,
    };

    const result = await getProviderForUser("valid-user-123");
    expect(result.isByok).toBe(true);
    expect(result.provider).toBeDefined();
    expect(result.provider.provider).toBe("gemini");
  });

  it("enforces user isolation by querying with the exact userId", async () => {
    mockQueryResult = { data: null, error: null };
    const targetUserId = "user-isolation-test-xyz";

    await expect(getProviderForUser(targetUserId)).rejects.toThrow(NoApiKeyError);

    // Verify user_id was passed to Supabase query
    expect(mockEq).toHaveBeenCalledWith("user_id", targetUserId);
    expect(mockEq).toHaveBeenCalledWith("provider", "gemini");
  });

  it("rejects unknown AI provider requests", async () => {
    await expect(getProviderForUser("any-user", "unsupported-provider")).rejects.toThrow(
      "Unknown AI provider: unsupported-provider"
    );
  });
});

describe("handleAIError formatting and security", () => {
  const mockResponse = () => {
    const res: any = {};
    res.statusCode = 200;
    res.status = jest.fn().mockImplementation((code: number) => {
      res.statusCode = code;
      return res;
    });
    res.json = jest.fn().mockImplementation((data: any) => {
      res.body = data;
      return res;
    });
    return res;
  };

  it("maps NoApiKeyError to status 403 with code NO_API_KEY", () => {
    const res = mockResponse();
    const err = new NoApiKeyError("gemini");
    handleAIError(err, res, "test/route", "req-123");

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.body.error.code).toBe("NO_API_KEY");
    expect(res.body.error.message).toContain("Settings > AI Provider Settings");
  });

  it("maps InvalidApiKeyError to status 422 with code INVALID_API_KEY", () => {
    const res = mockResponse();
    const err = new InvalidApiKeyError();
    handleAIError(err, res, "test/route", "req-123");

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.body.error.code).toBe("INVALID_API_KEY");
  });

  it("maps quota errors / RESOURCE_EXHAUSTED to status 429", () => {
    const res = mockResponse();
    const err = new Error("429 ResourceExhausted: Quota exceeded for project");
    handleAIError(err, res, "test/route", "req-123");

    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.body.error.code).toBe("QUOTA_EXCEEDED");
    expect(res.body.error.message).toContain("quota has been reached");
  });

  it("never exposes secret keys in error messages", () => {
    const res = mockResponse();
    const secretKey = "AIzaSy_SUPER_CONFIDENTIAL_KEY";
    const err = new Error(`Connection failed using key ${secretKey}`);
    handleAIError(err, res, "test/route", "req-123");

    expect(JSON.stringify(res.body)).not.toContain(secretKey);
    expect(res.body.error.message).toBe("Failed to generate AI response. Please try again.");
  });
});
