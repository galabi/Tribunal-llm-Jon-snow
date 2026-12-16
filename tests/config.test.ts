import { describe, expect, test } from "vitest";
import { ConfigError, loadConfig, requireGemini } from "../lib/config";

describe("configuration", () => {
  test("uses the agreed limits by default", () => {
    expect(loadConfig({})).toMatchObject({ maxAttemptsPerRole: 3, maxCallsPerTrial: 14 });
  });

  test("rejects a limit that is not a positive whole number", () => {
    expect(() => loadConfig({ MAX_CALLS_PER_TRIAL: "0" })).toThrow(ConfigError);
    expect(() => loadConfig({ MAX_CALLS_PER_TRIAL: "many" })).toThrow(/MAX_CALLS_PER_TRIAL/);
  });

  test("names the missing Gemini key", () => {
    expect(() => requireGemini({ GEMINI_MODEL: "some-model" })).toThrow(
      "Cannot run a trial: GEMINI_API_KEY not set. See .env.example.",
    );
  });

  test("returns the Gemini settings when both are set", () => {
    expect(requireGemini({ GEMINI_API_KEY: "test-key", GEMINI_MODEL: "some-model" })).toEqual({
      apiKey: "test-key",
      model: "some-model",
    });
  });
});
