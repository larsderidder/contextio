/**
 * Model pricing and context limits for supported LLM providers.
 *
 * Context limits retain provider-advertised windows (pre-Gemini-4 Google input caps).
 * They are not reserved input budgets and do not validate whether a request fits.
 * Provider documentation is authoritative; catalogs are comparison aids only.
 *
 * Current families reviewed 2026-12-01; historical rates remain for old captures:
 * - Anthropic windows: https://platform.claude.com/docs/en/build-with-claude/context-windows
 * - Anthropic prices: https://platform.claude.com/docs/en/about-claude/pricing
 * - Anthropic model IDs and limits: https://platform.claude.com/docs/en/models/overview
 * - OpenAI windows and prices: https://developers.openai.com/api/docs/models/{model-id}
 *   Chat aliases use the corresponding {model-id}-latest page.
 * - OpenAI cache and long-context rates: https://developers.openai.com/api/docs/pricing
 *   GPT-5.6 and GPT-6 API: 1,050,000 total, 922,000 input, 128,000 output.
 *   These separate input/output caps are not exposed by getContextLimit.
 * - Google limits: https://ai.google.dev/gemini-api/docs/models
 * - Google prices: https://ai.google.dev/gemini-api/docs/pricing
 *   Google now redirects to https://aistudio.google.com/docs/{models,pricing}.
 *   Gemini 4 Carbon/Argon use rates effective 2026-12-01, not the expired promotion.
 *   Gemini 3.8/3.6 Flash promotional rates expire 2026-12-31 (double on 2027-01-01).
 *   No capture date is available here: this is not a historical billing engine.
 * - MiniMax windows: https://platform.minimax.io/docs/api-reference/text-anthropic-api
 * - MiniMax prices: https://platform.minimax.io/docs/pricing/overview
 * - New model catalog: https://models.dev/api.json (pinned subset in test/fixtures/model-catalog.json)
 * - Z.AI pricing: https://docs.z.ai/guides/overview/pricing
 *   Z.AI cache storage is currently a limited-time free offer; no end date is given.
 *
 * Historical entries from OpenRouter and LiteLLM are retained for retired models:
 * https://openrouter.ai/models
 * https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json
 * Provider prefixes and snapshots are accepted, but unknown variants do not inherit data.
 */

// ----------------------------------------------------------------------------
// Context limits (tokens)
// ----------------------------------------------------------------------------

/**
 * Provider-advertised windows; Google before Gemini 4 retains separate input caps.
 *
 * Input and output caps are separate constraints; neither is subtracted here.
 */
export const CONTEXT_LIMITS: Record<string, number> = {
  // Anthropic
  "claude-fable-5.2": 1000000,
  "claude-fable-5.1": 1000000,
  "claude-fable-5": 1000000,
  // Mythos has limited availability, not general access.
  "claude-mythos-5.2": 1000000,
  "claude-mythos-5.1": 1000000,
  "claude-mythos-5": 1000000,
  "claude-opus-5.5": 1000000,
  "claude-opus-5": 1000000,
  "claude-sonnet-5.5": 1000000,
  "claude-sonnet-5": 1000000,
  "claude-haiku-5.5": 1000000,
  "claude-opus-4.8": 1000000,
  "claude-opus-4.7": 1000000,
  "claude-opus-4.6": 1000000,
  "claude-opus-4.5": 200000,
  "claude-opus-4.1": 200000,
  "claude-opus-4": 200000,
  "claude-sonnet-4.6": 1000000,
  "claude-sonnet-4.5": 200000,
  "claude-sonnet-4": 200000,
  "claude-haiku-4.5": 200000,
  "claude-haiku-4": 200000,
  "claude-3-7-sonnet": 200000,
  "claude-3-5-sonnet": 200000,
  "claude-3-5-haiku": 200000,
  "claude-3-haiku": 200000,
  "claude-3-opus": 200000,
  // OpenAI: https://developers.openai.com/api/docs/models/{model-id}
  // Standard API limits, not subscription budgets. Reviewed 2026-12-01.
  "gpt-6.2-astra": 1050000,
  "gpt-6.2-sol": 1050000,
  "gpt-6.1-sol": 1050000,
  "gpt-6.1-terra": 1050000,
  "gpt-6-astra": 1050000,
  "gpt-6-sol": 1050000,
  "gpt-6-luna": 1050000,
  "gpt-5.6-luna": 1050000,
  "gpt-5.6-terra": 1050000,
  "gpt-5.6-sol": 1050000,
  "gpt-5.6": 1050000, // Official alias for GPT-5.6 Sol.
  "gpt-5.5-pro": 1050000,
  "gpt-5.5": 1050000,
  "gpt-5.4-pro": 1050000,
  "gpt-5.4-mini": 400000,
  "gpt-5.4-nano": 400000,
  "gpt-5.4": 1050000,
  "gpt-5.2-pro": 400000,
  "gpt-5.2-codex": 400000,
  "gpt-5.2-chat": 128000,
  "gpt-5.2": 400000,
  "gpt-5.1-codex-max": 400000,
  "gpt-5.1-codex-mini": 400000,
  "gpt-5.1-codex": 400000,
  "gpt-5.1-chat": 128000,
  "gpt-5.1": 400000,
  "gpt-5.3-codex": 400000,
  "gpt-5-pro": 400000,
  "gpt-5-codex": 400000,
  "gpt-5-chat": 128000,
  "gpt-5-mini": 400000,
  "gpt-5-nano": 400000,
  "gpt-5": 400000,
  "gpt-4.1-mini": 1047576,
  "gpt-4.1-nano": 1047576,
  "gpt-4.1": 1047576,
  "gpt-4o-mini": 128000,
  "gpt-4o": 128000,
  "gpt-4-turbo": 128000,
  "gpt-4": 8192,
  "gpt-3.5-turbo": 16385,
  "o4-mini-deep-research": 200000,
  "o4-mini-high": 200000,
  "o4-mini": 200000,
  "o3-deep-research": 200000,
  "o3-pro": 200000,
  "o3-mini-high": 200000,
  "o3-mini": 200000,
  o3: 200000,
  "o1-pro": 200000,
  "o1-mini": 128000,
  o1: 200000,
  // Gemini 4 uses a unified window; earlier Google entries retain input caps.
  "gemini-4-carbon": 1048576,
  "gemini-4-argon": 1048576,
  "gemini-4-neon": 1048576,
  "gemini-4-hydrogen": 1048576,
  "gemini-3.8-flash": 1048576,
  "gemini-3.7-flash": 1048576,
  "gemini-3.6-flash": 1048576,
  "gemini-3.5-flash": 1048576,
  "gemini-3.5-flash-lite": 1048576,
  "gemini-3.1-flash-lite": 1048576,
  "gemini-3.1-pro-preview": 1048576,
  "gemini-3-pro-preview": 1048576,
  "gemini-3-flash-preview": 1048576,
  "gemini-2.5-pro-preview": 1048576,
  "gemini-2.5-pro": 1048576,
  "gemini-2.5-flash-lite": 1048576,
  "gemini-2.5-flash": 1048576,
  "gemini-2.0-flash-lite": 1048576,
  "gemini-2.0-flash": 1048576,
  "gemini-1.5-pro": 2097152,
  "gemini-1.5-flash-8b": 1048576,
  "gemini-1.5-flash": 1048576,
  // MiniMax: "fast" is retained as a compatibility alias for "highspeed".
  "minimax-m3.1-flash": 1000000,
  "minimax-m3": 1000000,
  "minimax-m2.7-highspeed": 204800,
  "minimax-m2.7": 204800,
  "minimax-m2.5-highspeed": 204800,
  "minimax-m2.5-fast": 204800,
  "minimax-m2.5": 204800,
  // Z.AI: https://docs.z.ai/guides/llm/glm-5.3
  "glm-5.3-flashx-legal": 1000000,
  "glm-5.3-flashx": 1000000,
  "glm-5.3-flash": 1000000,
  "glm-5.3": 1000000,
  "glm-5.2": 1000000,
  // Alibaba context only; regional and input-length pricing varies.
  "qwen3.5-flash": 1000000,
  "qwen3.5-plus": 1000000,
};

// Codex/ChatGPT subscription windows differ from the OpenAI API maximum.
// https://developers.openai.com/codex/models
const CODEX_CONTEXT_LIMITS: Record<string, number> = {
  "gpt-6.2-astra": 1000000,
  "gpt-6.2-sol": 1000000,
  "gpt-6.1-sol": 500000,
};

/** Resolve an exact model, a provider-prefixed ID, or a recognized snapshot alias. */
function findModelKey(model: string, keys: string[]): string | null {
  const normalized = model.toLowerCase().replace(/\./g, "-");
  const modelId = normalized.slice(normalized.lastIndexOf("/") + 1);
  for (const key of keys) {
    const normalizedKey = key.replace(/\./g, "-");
    if (modelId === normalizedKey) {
      return key;
    }
    if (!modelId.startsWith(`${normalizedKey}-`)) {
      continue;
    }

    // Only recognized aliases may extend a known ID, not new model generations.
    const suffix = modelId.slice(normalizedKey.length);
    if (/^-(?:\d{8}|\d{4}-\d{2}-\d{2}|latest)$/.test(suffix)) {
      return key;
    }
    if ((key === "gpt-3.5-turbo" || key === "gpt-4") && /^-\d{4}$/.test(suffix)) {
      return key;
    }
    if (key.startsWith("gemini-")) {
      if (/^-(?:\d{3}|exp|preview(?:-\d{2}-\d{2})?)$/.test(suffix)) {
        return key;
      }
      if (key.endsWith("-preview") && /^-\d{2}-\d{2}$/.test(suffix)) {
        return key;
      }
    }
  }
  return null;
}

/**
 * Resolve the provider-advertised total context window in tokens.
 * Unknown models return a heuristic 256k fallback, not a verified model limit.
 * Provider prefixes, dotted/hyphenated IDs, and date snapshots are supported.
 * Pass "chatgpt" for Codex subscription windows; omitted providers use API windows.
 */
export function getContextLimit(model: string, provider?: string): number {
  if (provider === "chatgpt") {
    const codexKey = findModelKey(model, Object.keys(CODEX_CONTEXT_LIMITS));
    if (codexKey !== null) {
      return CODEX_CONTEXT_LIMITS[codexKey];
    }
  }
  const key = findModelKey(model, Object.keys(CONTEXT_LIMITS));
  if (key !== null) {
    return CONTEXT_LIMITS[key];
  }
  return 256000;
}

// ----------------------------------------------------------------------------
// Pricing
// ----------------------------------------------------------------------------

/**
 * Model pricing: `[inputPerMTok, outputPerMTok]` in USD.
 *
 * Standard direct-provider text base rates. estimateCost applies supported
 * prompt-length tiers. Batch, region, service tier, tool fees and storage are omitted.
 * Historical Gemini 2.5 Pro/Flash rates are retained, but estimates return null:
 * their IDs redirect as of 2026-12-01 and the API has no capture-date argument.
 */
export const MODEL_PRICING: Record<string, [number, number]> = {
  // Anthropic: https://platform.claude.com/docs/en/about-claude/pricing
  "claude-fable-5.2": [8, 40],
  "claude-fable-5.1": [10, 50],
  "claude-fable-5": [10, 50],
  "claude-mythos-5.2": [8, 40],
  "claude-mythos-5.1": [10, 50],
  "claude-mythos-5": [10, 50],
  "claude-opus-5.5": [4, 20],
  "claude-opus-5": [5, 25],
  "claude-sonnet-5.5": [2, 10],
  "claude-sonnet-5": [2, 10],
  // Haiku 5.5 rates apply up to 100k input tokens.
  "claude-haiku-5.5": [0.1, 0.5],
  "claude-opus-4.8": [5, 25],
  "claude-opus-4.7": [5, 25],
  "claude-opus-4.6": [5, 25],
  "claude-opus-4.5": [5, 25],
  "claude-opus-4.1": [15, 75],
  "claude-opus-4": [15, 75],
  "claude-sonnet-4.6": [3, 15],
  "claude-sonnet-4.5": [3, 15],
  "claude-sonnet-4": [3, 15],
  "claude-haiku-4.5": [1, 5],
  "claude-haiku-4": [0.8, 4],
  "claude-3-7-sonnet": [3, 15],
  "claude-3-5-sonnet": [3, 15],
  "claude-3-5-haiku": [0.8, 4],
  "claude-3-haiku": [0.25, 1.25],
  "claude-3-opus": [15, 75],
  // OpenAI: https://developers.openai.com/api/docs/models/{model-id}
  "gpt-6.2-astra": [8, 40],
  "gpt-6.2-sol": [2, 10],
  "gpt-6.1-sol": [2, 10],
  "gpt-6.1-terra": [1, 5],
  "gpt-6-astra": [10, 50],
  "gpt-6-sol": [2, 10],
  "gpt-6-luna": [0.1, 0.5],
  "gpt-5.6-luna": [0.2, 1.2],
  "gpt-5.6-terra": [2, 12],
  "gpt-5.6-sol": [5, 30],
  "gpt-5.6": [5, 30],
  "gpt-5.5-pro": [30, 180],
  "gpt-5.5": [5, 30],
  "gpt-5.4-pro": [30, 180],
  "gpt-5.4-mini": [0.75, 4.5],
  "gpt-5.4-nano": [0.2, 1.25],
  "gpt-5.4": [2.5, 15],
  "gpt-5.2-pro": [21, 168],
  "gpt-5.2-codex": [1.75, 14],
  "gpt-5.2-chat": [1.75, 14],
  "gpt-5.2": [1.75, 14],
  "gpt-5.1-codex-max": [1.25, 10],
  "gpt-5.1-codex-mini": [0.25, 2],
  "gpt-5.1-codex": [1.25, 10],
  "gpt-5.1-chat": [1.25, 10],
  "gpt-5.1": [1.25, 10],
  "gpt-5.3-codex": [1.75, 14],
  "gpt-5-pro": [15, 120],
  "gpt-5-codex": [1.25, 10],
  "gpt-5-chat": [1.25, 10],
  "gpt-5-mini": [0.25, 2],
  "gpt-5-nano": [0.05, 0.4],
  "gpt-5": [1.25, 10],
  "gpt-4.1-mini": [0.4, 1.6],
  "gpt-4.1-nano": [0.1, 0.4],
  "gpt-4.1": [2.0, 8.0],
  "gpt-4o-mini": [0.15, 0.6],
  "gpt-4o": [2.5, 10],
  "gpt-4-turbo": [10, 30],
  "gpt-4": [30, 60],
  "gpt-3.5-turbo": [0.5, 1.5],
  "o4-mini-deep-research": [2, 8],
  "o4-mini-high": [1.1, 4.4],
  "o4-mini": [1.1, 4.4],
  "o3-deep-research": [10, 40],
  "o3-pro": [20, 80],
  "o3-mini-high": [1.1, 4.4],
  "o3-mini": [1.1, 4.4],
  o3: [2, 8],
  "o1-pro": [150, 600],
  "o1-mini": [1.1, 4.4],
  o1: [15, 60],
  // Google: standard text rates, without cache storage or grounding fees.
  "gemini-4-carbon": [4, 20], // Effective 2026-12-01.
  "gemini-4-argon": [4, 20], // Effective 2026-12-01.
  "gemini-4-neon": [3, 15],
  "gemini-4-hydrogen": [1.5, 7.5],
  "gemini-3.8-flash": [0.75, 3.75], // Through 2026-12-31.
  "gemini-3.7-flash": [0.75, 3.75],
  "gemini-3.6-flash": [0.75, 3.75],
  "gemini-3.5-flash": [1.5, 9],
  "gemini-3.5-flash-lite": [0.3, 2.5],
  "gemini-3.1-flash-lite": [0.25, 1.5],
  "gemini-3.1-pro-preview": [2, 12],
  "gemini-3-pro-preview": [2, 12],
  "gemini-3-flash-preview": [0.5, 3],
  "gemini-2.5-pro-preview": [1.25, 10],
  "gemini-2.5-pro": [1.25, 10],
  "gemini-2.5-flash-lite": [0.1, 0.4],
  "gemini-2.5-flash": [0.3, 2.5],
  "gemini-2.0-flash-lite": [0.075, 0.3],
  "gemini-2.0-flash": [0.1, 0.4],
  "gemini-1.5-pro": [1.25, 5],
  "gemini-1.5-flash": [0.075, 0.3],
  // MiniMax: https://platform.minimax.io/docs/pricing/overview
  "minimax-m3.1-flash": [0.15, 0.6],
  "minimax-m3": [0.3, 1.2], // Standard, <=512k input; permanent discounted price.
  "minimax-m2.7-highspeed": [0.6, 2.4],
  "minimax-m2.7": [0.3, 1.2],
  "minimax-m2.5-highspeed": [0.6, 2.4],
  "minimax-m2.5-fast": [0.6, 2.4],
  "minimax-m2.5": [0.3, 1.2],
  // Z.AI standard USD rates, not Zhipu's regional or reseller prices.
  "glm-5.3-flashx-legal": [0.37, 1.25],
  "glm-5.3-flashx": [0.37, 1.25],
  "glm-5.3-flash": [0.15, 0.5],
  "glm-5.3": [1.4, 4.4],
  "glm-5.2": [1.4, 4.4],
};

/**
 * Cache multipliers relative to input rates. Null means no verified rate, not free.
 * Anthropic writes assume 5 minutes; GPT-5.6/GPT-6 writes assume 30 minutes.
 * The public estimator cannot distinguish longer cache lifetimes.
 */
const CACHE_PRICING: Record<string, [number | null, number | null]> = {
  "claude-fable-5.2": [0.025, 1.25],
  "claude-fable-5.1": [0.025, 1.25],
  "claude-mythos-5.2": [0.025, 1.25],
  "claude-mythos-5.1": [0.025, 1.25],
  "claude-opus-5.5": [0.05, 1.25],
  "claude-sonnet-5.5": [0.05, 1.25],
  "gpt-6.2-astra": [0.05, 1.25],
  "gpt-6.2-sol": [0.05, 1.25],
  "gpt-6.1-sol": [0.05, 1.25],
  "gpt-6.1-terra": [0.05, 1.25],
  "gpt-6-astra": [0.1, 1.25],
  "gpt-6-sol": [0.1, 1.25],
  "gpt-6-luna": [0.1, 1.25],
  "gpt-5.6-luna": [0.1, 1.25],
  "gpt-5.6-terra": [0.1, 1.25],
  "gpt-5.6-sol": [0.1, 1.25],
  "gpt-5.6": [0.1, 1.25],
  "gpt-5.5": [0.1, null],
  "gpt-5.4": [0.1, null],
  "gpt-5.4-mini": [0.1, null],
  "gpt-5.4-nano": [0.1, null],
  "gpt-5.3-codex": [0.1, null],
  "gpt-5.2": [0.1, null],
  "gpt-5.2-chat": [0.1, null],
  "gpt-5.2-codex": [0.1, null],
  "gpt-5.1": [0.1, null],
  "gpt-5.1-chat": [0.1, null],
  "gpt-5.1-codex": [0.1, null],
  "gpt-5.1-codex-max": [0.1, null],
  "gpt-5.1-codex-mini": [0.1, null],
  "gpt-5": [0.1, null],
  "gpt-5-chat": [0.1, null],
  "gpt-5-codex": [0.1, null],
  "gpt-5-mini": [0.1, null],
  "gpt-5-nano": [0.1, null],
  "gpt-4.1": [0.25, null],
  "gpt-4.1-mini": [0.25, null],
  "gpt-4.1-nano": [0.25, null],
  "gpt-4o": [0.5, null],
  "gpt-4o-mini": [0.5, null],
  o3: [0.25, null],
  "o3-deep-research": [0.25, null],
  "o4-mini-deep-research": [0.25, null],
  "o3-mini": [0.5, null],
  "o3-mini-high": [0.5, null],
  "o4-mini": [0.25, null],
  "o4-mini-high": [0.25, null],
  o1: [0.5, null],
  "o1-mini": [0.5, null],
  "gemini-4-carbon": [0.05, null],
  "gemini-4-argon": [0.05, null],
  "gemini-4-neon": [0.05, null],
  "gemini-4-hydrogen": [0.05, null],
  "gemini-3.8-flash": [0.1, 0],
  "gemini-3.7-flash": [0.1, 0],
  "gemini-3.6-flash": [0.1, 0],
  "gemini-3.5-flash": [0.1, 0],
  "gemini-3.5-flash-lite": [0.1, 0],
  "gemini-3.1-flash-lite": [0.1, 0],
  "gemini-3.1-pro-preview": [0.1, 0],
  "gemini-3-flash-preview": [0.1, 0],
  "gemini-2.5-flash-lite": [0.1, 0],
  "minimax-m3.1-flash": [0.1, null],
  "minimax-m3": [0.2, null],
};

// Full-request multipliers above each input threshold, including cached input.
// OpenAI pricing, Anthropic pricing, Google pricing and MiniMax pricing linked above.
const LONG_CONTEXT_PRICING: Record<string, [number, number, number]> = {
  "gpt-6.2-astra": [272000, 2, 1.5],
  "gpt-6.2-sol": [272000, 2, 1.5],
  "gpt-6.1-sol": [272000, 2, 1.5],
  "gpt-6.1-terra": [272000, 2, 1.5],
  "gpt-6-astra": [272000, 2, 1.5],
  "gpt-6-sol": [272000, 2, 1.5],
  "gpt-6-luna": [272000, 2, 1.5],
  "gpt-5.6-luna": [272000, 2, 1.5],
  "gpt-5.6-terra": [272000, 2, 1.5],
  "gpt-5.6-sol": [272000, 2, 1.5],
  "gpt-5.6": [272000, 2, 1.5],
  "gpt-5.5": [272000, 2, 1.5],
  "gpt-5.5-pro": [272000, 2, 1.5],
  "gpt-5.4-pro": [272000, 2, 1.5],
  "gpt-5.4": [272000, 2, 1.5],
  "claude-haiku-5.5": [100000, 5, 5],
  "gemini-3.1-pro-preview": [200000, 2, 1.5],
  "minimax-m3": [512000, 2, 2],
};

/** Resolve cache rates only after model matching has selected a known model key. */
function getCacheMultipliers(modelKey: string): [number | null, number | null] {
  if (Object.hasOwn(CACHE_PRICING, modelKey)) {
    return CACHE_PRICING[modelKey];
  }
  if (modelKey.startsWith("minimax-m2.7")) {
    const [inputPrice] = MODEL_PRICING[modelKey];
    return [0.06 / inputPrice, 0.375 / inputPrice];
  }
  if (modelKey.startsWith("glm-5.")) {
    const [inputPrice] = MODEL_PRICING[modelKey];
    if (modelKey.startsWith("glm-5.3-flashx")) {
      return [0.075 / inputPrice, 0];
    }
    if (modelKey === "glm-5.3-flash") {
      return [0.03 / inputPrice, 0];
    }
    return [0.26 / inputPrice, 0];
  }
  if (modelKey.startsWith("minimax-m2.5")) {
    // Both variants use the same absolute cache rates (USD/MTok).
    // https://platform.minimax.io/docs/pricing/overview
    const [inputPrice] = MODEL_PRICING[modelKey];
    return [0.03 / inputPrice, 0.375 / inputPrice];
  }
  if (modelKey.startsWith("claude-")) {
    return [0.1, 1.25];
  }
  return [null, null];
}

/**
 * Estimate cost in USD for a request/response token pair using `MODEL_PRICING`.
 *
 * Includes documented full-request prompt-length tiers, counting cache reads/writes
 * toward prompt length. Uses standard API prices, not subscription billing.
 * Cache writes assume Anthropic 5-minute / OpenAI 30-minute retention.
 * Longer retention, service tiers, regional premiums, storage and tool fees cannot
 * be selected by this API. Rates are as reviewed, not date-aware.
 * Redirected Gemini 2.5 Pro/Flash IDs and unpriced cache operations return null.
 *
 * @param model - Exact model identifier, provider-prefixed ID, or recognized snapshot.
 * @param inputTokens - Input/prompt tokens (non-cached).
 * @param outputTokens - Output/completion tokens.
 * @param cacheReadTokens - Cache read tokens.
 * @param cacheWriteTokens - Cache write tokens.
 * @returns USD rounded to 6 decimals, or null for unknown/ambiguous pricing.
 */
export function estimateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens = 0,
  cacheWriteTokens = 0,
): number | null {
  const key = findModelKey(model, Object.keys(MODEL_PRICING));
  if (key === null) {
    return null;
  }

  // Stable IDs redirect as of 2026-12-01; old preview prices are kept separately.
  // Without a capture date, neither historical nor replacement rates are reliable.
  if (key === "gemini-2.5-pro" || key === "gemini-2.5-flash") {
    return null;
  }

  const promptTokens = inputTokens + cacheReadTokens + cacheWriteTokens;

  let [inp, out] = MODEL_PRICING[key];
  const tier = LONG_CONTEXT_PRICING[key];
  if (tier && promptTokens > tier[0]) {
    inp *= tier[1];
    out *= tier[2];
  }
  const [readMul, writeMul] = getCacheMultipliers(key);
  if ((cacheReadTokens > 0 && readMul === null) || (cacheWriteTokens > 0 && writeMul === null)) {
    return null;
  }
  const cacheReadCost = cacheReadTokens * inp * (readMul ?? 0);
  const cacheWriteCost = cacheWriteTokens * inp * (writeMul ?? 0);

  return Math.round(
    inputTokens * inp + outputTokens * out + cacheReadCost + cacheWriteCost,
  ) / 1_000_000;
}

/**
 * Get model names with base pricing data; estimates can be null for unpriced dimensions.
 *
 * @returns Sorted array of model identifiers.
 */
export function getKnownModels(): string[] {
  return Object.keys(MODEL_PRICING).sort();
}
