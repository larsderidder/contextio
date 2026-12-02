/**
 * Live traffic monitor.
 *
 * Shows a table of API requests as they happen, with model, status,
 * latency, token counts, and estimated cost. Uses fs.watch() to
 * detect new capture files as they're written by the logger plugin.
 */

import fs from "node:fs";
import { join } from "node:path";

import { estimateCost, parseResponseUsage, type CaptureData } from "@contextio/core";

import type { MonitorArgs } from "./args.js";
import { captureDir, listCaptureFiles, readCapture } from "./captures.js";

/** Formatted fields for a single capture, ready for display. */
interface CaptureDisplay {
  time: string;
  source: string;
  model: string;
  status: number;
  latency: string;
  tokensIn: number;
  tokensOut: number;
  cost: string;
  sessionId: string | null;
}

/** Extract the model name from a capture's request body. */
function parseModelName(capture: CaptureData): string {
  const body = capture.requestBody;
  if (!body || typeof body !== "object" || Array.isArray(body)) return "?";

  const model = body.model;
  if (typeof model === "string") return model;

  return "?";
}

function formatLatency(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatTokens(inTokens: number, outTokens: number): string {
  if (inTokens === 0 && outTokens === 0) return "?/?";
  return `${formatNumber(inTokens)}/${formatNumber(outTokens)}`;
}

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`.replace(".0k", "k");
  return String(n);
}

function formatCost(cost: number | null): string {
  if (cost === null) return "$?";
  if (cost < 0.01) return `$${cost.toFixed(3)}`;
  if (cost < 1) return `$${cost.toFixed(2)}`;
  return `$${cost.toFixed(2)}`;
}

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toTimeString().slice(0, 8);
}

/** Parse a capture file into a display row. Returns null on read errors. */
function loadCaptureDisplay(filepath: string): CaptureDisplay | null {
  const capture = readCapture(filepath);
  if (!capture) return null;

  // Parse usage from response body
  const usage = parseResponseUsage(capture.responseBody);

  const model = parseModelName(capture);
  const latencyMs = capture.timings?.total_ms ?? 0;

  // OpenAI input includes cache reads/writes; the estimator expects fresh input.
  let inputTokens = usage.inputTokens;
  if (
    ["chat-completions", "responses", "chatgpt-backend"].includes(capture.apiFormat) ||
    ((!capture.apiFormat || capture.apiFormat === "unknown") &&
      (capture.provider === "openai" || capture.provider === "chatgpt"))
  ) {
    inputTokens = Math.max(0, inputTokens - usage.cacheReadTokens - usage.cacheWriteTokens);
  }
  const cost = estimateCost(
    model,
    inputTokens,
    usage.billedOutputTokens ?? usage.outputTokens,
    usage.cacheReadTokens,
    usage.cacheWriteTokens,
  );

  return {
    time: formatTime(capture.timestamp),
    source: capture.source || "?",
    model,
    status: capture.responseStatus,
    latency: formatLatency(latencyMs),
    tokensIn: usage.inputTokens,
    tokensOut: usage.outputTokens,
    cost: formatCost(cost),
    sessionId: capture.sessionId,
  };
}

/** Format a capture as a fixed-width table row with ANSI status coloring. */
function formatDisplayRow(c: CaptureDisplay): string {
  const statusColor = c.status >= 200 && c.status < 300 ? "\x1b[32m" : "\x1b[31m";
  const reset = "\x1b[0m";

  return (
    `${c.time}  ` +
    `${c.source.slice(0, 10).padEnd(10)}  ` +
    `${c.model.slice(0, 16).padEnd(16)}  ` +
    `${statusColor}${String(c.status).padEnd(5)}${reset}  ` +
    `${c.latency.padEnd(5)}  ` +
    `${formatTokens(c.tokensIn, c.tokensOut).padEnd(14)}  ` +
    c.cost
  );
}

/** Build a summary line with session count, total requests, tokens, and cost. */
function getTotalsLine(displays: CaptureDisplay[]): string {
  const sessions = new Set(displays.map((d) => d.sessionId).filter(Boolean)).size;
  const totalIn = displays.reduce((sum, d) => sum + d.tokensIn, 0);
  const totalOut = displays.reduce((sum, d) => sum + d.tokensOut, 0);
  const totalCost = displays.reduce((sum, d) => {
    const c = d.cost;
    if (c === "$?") return sum;
    return sum + parseFloat(c.slice(1));
  }, 0);

  return (
    `\x1b[7m Sessions: ${sessions} active | ` +
    `Requests: ${displays.length} | ` +
    `Tokens: ${formatNumber(totalIn)} in / ${formatNumber(totalOut)} out | ` +
    `Cost: $${totalCost.toFixed(2)} \x1b[0m`
  );
}

function matchesFilter(c: CaptureDisplay, args: MonitorArgs): boolean {
  if (args.session && c.sessionId !== args.session) return false;
  if (args.source && c.source !== args.source) return false;
  return true;
}

/**
 * Parse a duration string like "30m", "1h", "60s" into milliseconds.
 * Returns null for unrecognised formats.
 */
export function parseLastArg(arg: string): number | null {
  const match = arg.match(/^(\d+)([smh])$/);
  if (!match) return null;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    default: return null;
  }
}

function listExistingCaptures(args: MonitorArgs): string[] {
  const dir = captureDir();
  const files = listCaptureFiles(dir);

  const now = Date.now();
  const lastMs = args.last ? parseLastArg(args.last) : null;

  return files
    .map((f) => join(dir, f))
    .filter((filepath) => {
      if (!lastMs) return true;
      const stat = fs.statSync(filepath);
      return now - stat.mtimeMs <= lastMs;
    });
}

/**
 * Run the live traffic monitor.
 *
 * Prints existing captures matching the filter (if --last or --session),
 * then watches the capture directory for new files. Runs until Ctrl-C.
 */
export async function runMonitor(args: MonitorArgs): Promise<void> {
  const dir = captureDir();

  if (!fs.existsSync(dir)) {
    console.log(`Capture directory not found: ${dir}`);
    console.log("Run some LLM traffic first (e.g., ctxio proxy -- claude)");
    process.exit(1);
  }

  const header = " TIME      SOURCE      MODEL             STATUS  LATENCY  TOKENS (in/out)  COST";
  console.log(header);

  // Only show existing captures for --last or --session mode.
  // Without those flags, just watch for new ones.
  const displays: CaptureDisplay[] = [];

  if (args.last || args.session) {
    const existingFiles = listExistingCaptures(args);

    for (const filepath of existingFiles) {
      const display = loadCaptureDisplay(filepath);
      if (display && matchesFilter(display, args)) {
        displays.push(display);
      }
    }

    for (const display of displays) {
      console.log(formatDisplayRow(display));
    }

    if (displays.length > 0) {
      console.log(getTotalsLine(displays));
    }
  }

  if (args.session) {
    console.log(`\nSession ${args.session}: ${displays.length} captures\n`);
  } else if (args.last) {
    console.log("\nShowing recent captures, watching for new ones...\n");
  } else {
    console.log("\nWatching for new captures... (Ctrl-C to exit)\n");
  }

  if (args.once) return;

  const watched = new Set<string>();
  let watcher: fs.FSWatcher | null = null;

  const processFile = (filepath: string): void => {
    if (watched.has(filepath)) return;
    watched.add(filepath);

    const display = loadCaptureDisplay(filepath);
    if (display && matchesFilter(display, args)) {
      displays.push(display);
      console.log(formatDisplayRow(display));
      console.log("\r" + getTotalsLine(displays) + "\n");
    }
  };

  try {
    watcher = fs.watch(dir, (eventType, filename) => {
      // "rename" fires when a file is created or deleted; "change" fires for
      // content changes. We only care about new files appearing.
      if (eventType !== "rename") return;
      if (!filename || !filename.endsWith(".json")) return;
      if (filename.endsWith(".tmp")) return;

      const filepath = join(dir, filename);
      // The logger writes atomically (tmp -> rename), but the rename event
      // fires before the file is fully flushed on some platforms. A short
      // delay ensures the file is readable before we try to parse it.
      setTimeout(() => processFile(filepath), 100);
    });

    process.stdin.resume();
  } catch (err) {
    console.error("Failed to watch directory:", err);
    process.exit(1);
  }
}
