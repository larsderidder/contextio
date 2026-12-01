import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  CONTEXT_LIMITS,
  MODEL_PRICING,
  estimateCost,
  getContextLimit,
  getKnownModels,
} from "../dist/models.js";

describe("models.ts", () => {
  describe("getContextLimit", () => {
    it("returns exact match for claude models", () => {
      assert.equal(getContextLimit("claude-opus-4-20250514"), 200000);
      assert.equal(getContextLimit("claude-sonnet-4-20250514"), 200000);
      assert.equal(getContextLimit("claude-haiku-4-20250320"), 200000);
    });

    it("returns match for claude-3 models", () => {
      assert.equal(getContextLimit("claude-3-5-sonnet-20241022"), 200000);
      assert.equal(getContextLimit("claude-3-opus-20240229"), 200000);
      assert.equal(getContextLimit("claude-3-haiku-20240307"), 200000);
    });

    it("returns exact match for openai models", () => {
      assert.equal(getContextLimit("gpt-4o-mini-20240718"), 128000);
      assert.equal(getContextLimit("gpt-4o-20240513"), 128000);
      assert.equal(getContextLimit("gpt-4-turbo-2024-04-09"), 128000);
      assert.equal(getContextLimit("gpt-4"), 8192);
      assert.equal(getContextLimit("gpt-3.5-turbo-0125"), 16385);
    });

    it("returns total GPT-5 windows rather than reserved input budgets", () => {
      // Each model's OpenAI documentation specifies a 400k context window.
      const models = [
        "gpt-5", "gpt-5-mini", "gpt-5-nano", "gpt-5-pro", "gpt-5-codex",
        "gpt-5.1", "gpt-5.1-codex", "gpt-5.1-codex-mini", "gpt-5.1-codex-max",
        "gpt-5.2", "gpt-5.2-pro", "gpt-5.2-codex", "gpt-5.3-codex",
      ];
      for (const model of models) {
        assert.equal(getContextLimit(model), 400000, model);
      }
    });

    it("keeps Chat variant windows separate from reasoning models", () => {
      assert.equal(getContextLimit("openai/gpt-5-chat-latest"), 128000);
      assert.equal(getContextLimit("gpt-5.1-chat-latest"), 128000);
      assert.equal(getContextLimit("gpt-5.2-chat-latest"), 128000);
    });

    it("distinguishes GPT-6 API windows from Codex subscription windows", () => {
      assert.equal(getContextLimit("gpt-6.1-sol"), 1050000);
      assert.equal(getContextLimit("gpt-6.1-sol", "openai"), 1050000);
      assert.equal(getContextLimit("gpt-6.1-sol", "chatgpt"), 500000);
      assert.equal(getContextLimit("openai/gpt-6.1-sol-latest", "chatgpt"), 500000);
      for (const model of ["gpt-6.2-sol", "gpt-6.2-astra"]) {
        assert.equal(getContextLimit(model, "openai"), 1050000);
        assert.equal(getContextLimit(model, "chatgpt"), 1000000);
      }
    });

    it("does not apply Codex limits to unknown variants or other providers", () => {
      assert.equal(getContextLimit("gpt-6.1-sol-fake", "chatgpt"), 256000);
      assert.equal(getContextLimit("gpt-6.1-sol", "custom"), 1050000);
      assert.equal(getContextLimit("gpt-4o", "chatgpt"), 128000);
      assert.equal(getContextLimit("unknown-model", "chatgpt"), 256000);
    });

    it("distinguishes Claude point releases and provider prefixes", () => {
      assert.equal(getContextLimit("anthropic/claude-sonnet-4.5"), 200000);
      assert.equal(getContextLimit("claude-sonnet-4-6"), 1000000);
      assert.equal(getContextLimit("claude-opus-4-6-20251101"), 1000000);
      assert.equal(getContextLimit("claude-sonnet-4-latest"), 200000);
    });

    it("uses documented MiniMax windows and recognizes native IDs", () => {
      assert.equal(getContextLimit("MiniMax-M2.5"), 204800);
      assert.equal(getContextLimit("minimax/MiniMax-M2.5-highspeed"), 204800);
      assert.equal(getContextLimit("minimax-m2.5-fast"), 204800);
    });

    it("returns exact match for o-series models", () => {
      assert.equal(getContextLimit("o4-mini"), 200000);
      assert.equal(getContextLimit("o3-mini"), 200000);
      assert.equal(getContextLimit("o3"), 200000);
      assert.equal(getContextLimit("o1-mini"), 128000);
      assert.equal(getContextLimit("o1"), 200000);
    });

    it("returns exact match for gemini models", () => {
      assert.equal(getContextLimit("gemini-2.5-pro-preview-06-05"), 1048576);
      assert.equal(getContextLimit("gemini-2.5-flash-preview-05-20"), 1048576);
      assert.equal(getContextLimit("gemini-2.0-flash-exp"), 1048576);
      assert.equal(getContextLimit("gemini-1.5-pro-002"), 2097152);
      assert.equal(getContextLimit("gemini-1.5-flash-8b"), 1048576);
    });

    it("returns default for unknown models", () => {
      assert.equal(getContextLimit("unknown-model"), 256000);
      assert.equal(getContextLimit(""), 256000);
    });

    it("does not borrow a window from a different model variant", () => {
      for (const model of ["gpt-5.99", "claude-opus-4.99", "gpt-4o-fake", "my-gpt-4o-model"]) {
        assert.equal(getContextLimit(model), 256000, model);
      }
    });
  });

  describe("MODEL_PRICING", () => {
    it("contains anthropic models", () => {
      assert.ok(MODEL_PRICING["claude-opus-4"]);
      assert.ok(MODEL_PRICING["claude-sonnet-4"]);
      assert.ok(MODEL_PRICING["claude-haiku-4"]);
      assert.ok(MODEL_PRICING["claude-3-5-sonnet"]);
    });

    it("contains openai models", () => {
      assert.ok(MODEL_PRICING["gpt-4o"]);
      assert.ok(MODEL_PRICING["gpt-4o-mini"]);
      assert.ok(MODEL_PRICING["o1"]);
    });

    it("includes documented standard GPT-6 rates", () => {
      assert.deepEqual(MODEL_PRICING["gpt-6.1-sol"], [2, 10]);
      assert.deepEqual(MODEL_PRICING["gpt-6.2-sol"], [2, 10]);
      assert.deepEqual(MODEL_PRICING["gpt-6.2-astra"], [8, 40]);
    });

    it("contains gemini models", () => {
      assert.ok(MODEL_PRICING["gemini-2.5-pro"]);
      assert.ok(MODEL_PRICING["gemini-2.0-flash"]);
    });

    it("contains minimax models", () => {
      assert.ok(MODEL_PRICING["minimax-m2.5"]);
      assert.ok(MODEL_PRICING["minimax-m2.5-fast"]);
    });

    it("uses direct-provider MiniMax pricing and preserves the fast alias", () => {
      assert.deepEqual(MODEL_PRICING["minimax-m2.5"], [0.3, 1.2]);
      assert.deepEqual(MODEL_PRICING["minimax-m2.5-highspeed"], [0.6, 2.4]);
      assert.deepEqual(MODEL_PRICING["minimax-m2.5-fast"], [0.6, 2.4]);
    });
  });

  describe("estimateCost", () => {
    it("calculates cost for anthropic models", () => {
      // claude-sonnet-4: $3/M input, $15/M output
      const cost = estimateCost("claude-sonnet-4-20250514", 1000, 500);
      assert.equal(cost, 0.0105); // (1000*3 + 500*15) / 1M = 0.0105
    });

    it("calculates cost for openai models", () => {
      // gpt-4o: $2.5/M input, $10/M output
      const cost = estimateCost("gpt-4o-20240513", 1000, 500);
      assert.equal(cost, 0.0075); // (1000*2.5 + 500*10) / 1M = 0.0075
    });

    it("includes standard GPT-6 cached reads and writes", () => {
      for (const model of ["gpt-6.1-sol", "openai/gpt-6.2-sol-latest"]) {
        assert.equal(estimateCost(model, 1000, 1000, 1000, 1000), 0.0146);
      }
      assert.equal(estimateCost("gpt-6.2-astra", 1000, 1000, 1000, 1000), 0.0584);
    });

    it("calculates cost for o1 models", () => {
      // o1: $15/M input, $60/M output
      const cost = estimateCost("o1", 1000, 500);
      assert.equal(cost, 0.045); // (1000*15 + 500*60) / 1M = 0.045
    });

    it("calculates cache costs for anthropic", () => {
      // Cache read: 10% of input price
      // Cache write: 125% of input price (1.25x)
      const cost = estimateCost(
        "claude-3-5-sonnet-20241022",
        1000,
        500,
        100, // cache read tokens
        50, // cache write tokens
      );
      // input: 1000*3/1M = 0.003
      // output: 500*15/1M = 0.0075
      // cache read: 100*3*0.1/1M = 0.00003
      // cache write: 50*3*1.25/1M = 0.0001875
      // total: 0.0107175 -> rounded to 0.010718
      assert.equal(cost, 0.010718);
    });

    it("returns null for unknown models", () => {
      const cost = estimateCost("unknown-model", 1000, 500);
      assert.equal(cost, null);
    });

    it("does not assign base-model pricing to unknown variants", () => {
      for (const model of ["gpt-5.99", "claude-opus-4.99", "gpt-4o-fake", "my-gpt-4o-model", "gpt-5-preview", "gpt-5.6-astra", "gpt-6.2-sol-fake"]) {
        assert.equal(estimateCost(model, 1000, 500), null, model);
      }
    });

    it("charges native MiniMax IDs at the correct base and highspeed rates", () => {
      assert.equal(estimateCost("minimax/MiniMax-M2.5", 1_000_000, 0), 0.3);
      assert.equal(estimateCost("MiniMax-M2.5", 0, 1_000_000), 1.2);
      assert.equal(estimateCost("MiniMax-M2.5-highspeed", 1_000_000, 0), 0.6);
      assert.equal(estimateCost("minimax-m2.5-fast", 0, 1_000_000), 2.4);
    });

    it("uses the same absolute MiniMax cache rates for both speed variants", () => {
      for (const model of ["MiniMax-M2.5", "MiniMax-M2.5-highspeed", "minimax-m2.5-fast"]) {
        assert.equal(estimateCost(model, 0, 0, 1_000_000, 0), 0.03);
        assert.equal(estimateCost(model, 0, 0, 0, 1_000_000), 0.375);
      }
    });

    it("handles zero tokens", () => {
      const cost = estimateCost("claude-sonnet-4", 0, 0);
      assert.equal(cost, 0);
    });

    it("recognizes model date snapshots", () => {
      const cost = estimateCost("claude-opus-4-20250514", 1000, 500);
      assert.ok(cost !== null);
    });

    it("prices the official GPT-5.6 alias as Sol without borrowing unknown variants", () => {
      for (const model of ["gpt-5.6", "openai/gpt-5.6-sol-latest", "GPT-5-6-SOL"]) {
        assert.equal(getContextLimit(model), 1050000);
        assert.equal(estimateCost(model, 1000, 1000, 1000, 1000), 0.04175);
      }
      assert.equal(getContextLimit("gpt-5.6-astra"), 256000);
      assert.equal(estimateCost("gpt-5.6-astra", 1000, 1000), null);
    });

    it("applies OpenAI long-prompt prices to the whole request strictly above 272k", () => {
      const models: [string, number, number, number, number][] = [
        ["gpt-6.2-astra", 8, 40, 0.4, 10],
        ["openai/gpt-6.2-sol-latest", 2, 10, 0.1, 2.5],
        ["gpt-6.1-sol", 2, 10, 0.1, 2.5],
        ["gpt-6.1-terra", 1, 5, 0.05, 1.25],
        ["gpt-6-astra", 10, 50, 1, 12.5],
        ["gpt-6-sol", 2, 10, 0.2, 2.5],
        ["gpt-6-luna", 0.1, 0.5, 0.01, 0.125],
        ["gpt-5.6-sol", 5, 30, 0.5, 6.25],
        ["gpt-5.6", 5, 30, 0.5, 6.25],
        ["gpt-5.6-terra", 2, 12, 0.2, 2.5],
        ["gpt-5.6-luna", 0.2, 1.2, 0.02, 0.25],
      ];
      for (const [model, input, output, read, write] of models) {
        for (const prompt of [271999, 272000, 272001]) {
          let inputMultiplier = 1;
          let outputMultiplier = 1;
          if (prompt > 272000) {
            inputMultiplier = 2;
            outputMultiplier = 1.5;
          }
          // Reads and writes both count toward the threshold, but not output.
          const expected = Math.round(
            ((prompt - 2000) * input + 1000 * read + 1000 * write) * inputMultiplier
            + 1000 * output * outputMultiplier,
          ) / 1000000;
          assert.equal(estimateCost(model, prompt - 2000, 1000, 1000, 1000), expected, `${model}: ${prompt}`);
        }
        assert.equal(estimateCost(model, 0, 300000), 300000 * output / 1000000, model);
        assert.equal(estimateCost(model, 0, 0, 0, 0), 0, model);
      }
    });

    it("counts all-cached prompts toward OpenAI long-context pricing", () => {
      assert.equal(estimateCost("gpt-6.2-sol", 0, 0, 272000), 0.0272);
      assert.equal(estimateCost("gpt-6.2-sol", 0, 0, 272001), 0.0544);
      assert.equal(estimateCost("gpt-6.2-sol", 0, 0, 0, 272000), 0.68);
      assert.equal(estimateCost("gpt-6.2-sol", 0, 0, 0, 272001), 1.360005);
    });

    it("includes the documented older OpenAI cached-input rates", () => {
      for (const [model, price] of [
        ["gpt-5.2", 0.175], ["gpt-5.1-codex-mini", 0.025],
        ["gpt-4.1", 0.5], ["gpt-4.1-nano", 0.025],
        ["gpt-4o", 1.25], ["gpt-4o-mini", 0.075],
        ["o3", 0.5], ["o4-mini", 0.275], ["o3-mini", 0.55], ["o1", 7.5],
        ["o3-deep-research", 2.5], ["o4-mini-deep-research", 0.5],
      ] as const) {
        assert.equal(estimateCost(model, 0, 0, 1000), Math.round(price * 1000) / 1000000, model);
      }
    });

    it("does not treat an unpriced cache operation as free", () => {
      for (const model of ["gpt-5.4", "gpt-5.5", "gpt-4o", "gemini-4-argon", "MiniMax-M3", "MiniMax-M3.1-Flash"]) {
        assert.notEqual(estimateCost(model, 1000, 1000, 0, 0), null, model);
        assert.equal(estimateCost(model, 1000, 1000, 0, 1), null, model);
      }
      assert.equal(estimateCost("gpt-5.4-pro", 1000, 1000, 1), null);
      assert.equal(estimateCost("gemini-3-pro-preview", 1000, 1000, 1), null);
      assert.equal(estimateCost("gemini-1.5-pro", 1000, 1000, 1), null);
    });

    it("retains unknown estimates when Gemini request IDs can redirect", () => {
      for (const model of ["gemini-2.5-pro", "google/gemini-2.5-flash", "gemini-2.5-pro-latest"]) {
        assert.equal(getContextLimit(model), 1048576);
        assert.equal(estimateCost(model, 1000, 1000), null, model);
      }
      assert.notEqual(estimateCost("gemini-2.5-pro-preview-06-05", 1000, 1000), null);
    });

    it("uses the pricing page's long-prompt tiers for GPT-5.4 and GPT-5.5", () => {
      for (const [model, input, output] of [
        ["gpt-5.4", 2.5, 15], ["gpt-5.4-pro", 30, 180],
        ["gpt-5.5", 5, 30], ["gpt-5.5-pro", 30, 180],
      ] as const) {
        for (const prompt of [271999, 272000, 272001]) {
          let inputPrice: number = input;
          let outputPrice: number = output;
          if (prompt > 272000) {
            inputPrice *= 2;
            outputPrice *= 1.5;
          }
          const expected = Math.round(prompt * inputPrice + 1000 * outputPrice) / 1000000;
          assert.equal(estimateCost(model, prompt, 1000), expected, model);
        }
      }
    });

    it("charges Haiku 5.5 at the higher full-request price only above 100k", () => {
      for (const prompt of [99999, 100000, 100001]) {
        let multiplier = 1;
        if (prompt > 100000) {
          multiplier = 5;
        }
        const expected = Math.round(
          ((prompt - 3000) * 0.1 + 1000 * 0.5 + 2000 * 0.01 + 1000 * 0.125) * multiplier,
        ) / 1000000;
        assert.equal(estimateCost("anthropic/claude-haiku-5-5", prompt - 3000, 1000, 2000, 1000), expected);
      }
      assert.equal(estimateCost("claude-fable-5.2", 100001, 0), 0.800008);
    });

    it("uses current Gemini 4 rates rather than expired introductory prices", () => {
      for (const model of ["gemini-4-carbon", "google/gemini-4-argon"]) {
        assert.equal(getContextLimit(model), 1048576);
        assert.equal(estimateCost(model, 1000, 1000, 1000), 0.0242);
      }
      assert.equal(estimateCost("gemini-4-neon", 1000, 1000, 1000), 0.01815);
      assert.equal(estimateCost("gemini-4-hydrogen", 1000, 1000, 1000), 0.009075);
    });

    it("uses Gemini Pro's full-request tier strictly above 200k", () => {
      for (const prompt of [199999, 200000, 200001]) {
        let input = 2;
        let output = 12;
        let read = 0.2;
        if (prompt > 200000) {
          input = 4;
          output = 18;
          read = 0.4;
        }
        const expected = Math.round((prompt - 1000) * input + 1000 * read + 1000 * output) / 1000000;
        assert.equal(estimateCost("gemini-3.1-pro-preview", prompt - 1000, 1000, 1000), expected);
      }
    });

    it("supports MiniMax M3 Standard tiers without inventing Priority model aliases", () => {
      for (const prompt of [511999, 512000, 512001]) {
        let multiplier = 1;
        if (prompt > 512000) {
          multiplier = 2;
        }
        const expected = Math.round(((prompt - 1000) * 0.3 + 1000 * 0.06 + 1000 * 1.2) * multiplier) / 1000000;
        assert.equal(estimateCost("minimax/MiniMax-M3", prompt - 1000, 1000, 1000), expected);
      }
      assert.equal(estimateCost("MiniMax-M3-priority", 1000, 1000), null);
      assert.equal(estimateCost("MiniMax-M3.1-Flash", 512001, 0), 0.0768);
    });
  });

  describe("getKnownModels", () => {
    it("returns sorted array of model names", () => {
      const models = getKnownModels();
      assert.ok(Array.isArray(models));
      assert.ok(models.length > 0);
      // Should be sorted
      for (let i = 1; i < models.length; i++) {
        assert.ok(models[i] >= models[i - 1]);
      }
    });

    it("includes minimax models", () => {
      const models = getKnownModels();
      assert.ok(models.includes("minimax-m2.5"));
      assert.ok(models.includes("minimax-m2.5-fast"));
    });
  });

  describe("CONTEXT_LIMITS", () => {
    it("has expected entries", () => {
      assert.equal(CONTEXT_LIMITS["claude-opus-4"], 200000);
      assert.equal(CONTEXT_LIMITS["claude-sonnet-4"], 200000);
      assert.equal(CONTEXT_LIMITS["gpt-4o"], 128000);
      assert.equal(CONTEXT_LIMITS["o1"], 200000);
      assert.equal(CONTEXT_LIMITS["gemini-1.5-pro"], 2097152);
      assert.equal(CONTEXT_LIMITS["gemini-2.5-flash"], 1048576);
    });
  });
});
