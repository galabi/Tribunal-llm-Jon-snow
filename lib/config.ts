// Server settings, read from the environment. Never import this from client code.

export class ConfigError extends Error {}

type Env = Record<string, string | undefined>;

function price(env: Env, name: string): number {
  const value = Number(env[name]?.trim() || 0);
  if (!Number.isFinite(value) || value < 0) throw new ConfigError(`${name} must be zero or a positive number.`);
  return value;
}

function positiveInt(env: Env, name: string, fallback: number): number {
  const raw = env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    throw new ConfigError(`${name} must be a positive whole number, got "${raw}".`);
  }
  return value;
}

export function loadConfig(env: Env = process.env) {
  return {
    databasePath: env.DATABASE_PATH?.trim() || "data/tribunal.db",
    maxAttemptsPerRole: positiveInt(env, "MAX_ATTEMPTS_PER_ROLE", 3),
    maxCallsPerTrial: positiveInt(env, "MAX_CALLS_PER_TRIAL", 14),
    maxOutputTokens: positiveInt(env, "MAX_OUTPUT_TOKENS", 4096),
    advocateConcurrency: positiveInt(env, "ADVOCATE_CONCURRENCY", 4),
    // The free tier of gemini-3.8-flash allows 5 a minute. 0 turns pacing off.
    requestsPerMinute: env.REQUESTS_PER_MINUTE?.trim() === "0" ? 0 : positiveInt(env, "REQUESTS_PER_MINUTE", 5),
    requestTimeoutMs: positiveInt(env, "REQUEST_TIMEOUT_MS", 120_000),
    // US dollars per million tokens, for the cost estimate. Zero on the free tier.
    priceInputPerMillion: price(env, "PRICE_INPUT_PER_MILLION"),
    priceOutputPerMillion: price(env, "PRICE_OUTPUT_PER_MILLION"),
  };
}

// Kept apart from loadConfig so the app still starts, and shows the built-in case,
// without Gemini settings. Only a trial needs them.
export function requireGemini(env: Env = process.env) {
  const apiKey = env.GEMINI_API_KEY?.trim();
  const model = env.GEMINI_MODEL?.trim();
  const missing = [!apiKey && "GEMINI_API_KEY", !model && "GEMINI_MODEL"].filter(Boolean);
  if (!apiKey || !model) {
    throw new ConfigError(
      `Cannot run a trial: ${missing.join(" and ")} not set. See .env.example.`,
    );
  }
  return { apiKey, model };
}
