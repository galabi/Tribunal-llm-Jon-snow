# Gemini models

Checked 2026-12-16 by the agent (through a web-reading subagent) on Google's [models](https://ai.google.dev/gemini-api/docs/models), [pricing](https://ai.google.dev/gemini-api/docs/pricing) and [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) pages. Check again before release.

| Model id | Free tier | Note |
|---|---|---|
| `gemini-3.8-flash` | Yes | Stable. Agent's suggestion. |
| `gemini-3.6-flash` | Yes | Stable |
| `gemini-3.5-flash-lite` | Yes | Stable |

- The brief's models are outdated: `gemini-2.0-flash` is shut down; `gemini-2.5-flash` and `gemini-2.5-pro` are deprecated and route to newer models.
- The pages publish no free-tier rate limits for these models. They are shown per project in [AI Studio](https://aistudio.google.com/rate-limit).
- Free-tier content may be used by Google to improve its products; check the pricing page for the chosen model.
- JSON output with a response schema works on `gemini-3.8-flash` and `gemini-3.6-flash`.
- Measured free-tier limits of `gemini-3.8-flash` (from Google's error messages): **5 requests a minute, 20 a day**. A trial needs at least 7, so fewer than three trials a day. The limits of `gemini-3.6-flash` were not measured.

## Manual check

2026-12-16, `npm run check:model`: `gemini-3.8-flash` returned `{"verdict": "JUSTIFIED"}` (14 input tokens, 7 output, 81 thinking). The same check passed on `gemini-3.6-flash`. The first attempt hung for over three minutes before the script had a time limit.
