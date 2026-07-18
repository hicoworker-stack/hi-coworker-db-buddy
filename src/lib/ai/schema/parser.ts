/**
 * AI Response Schema — Parser
 *
 * Strict parsing: validates the input and throws `ParseError` on failure.
 * Use this when the input MUST be a fully valid AIResponseSchema.
 *
 * Contrast with the normalizer (normalizer.ts):
 *   parser       → strict, throws on invalid input    (fail fast)
 *   normalizer   → lenient, fills defaults on invalid (fail safe)
 *
 * Typical usage in a provider adapter:
 *
 *   // Option A — strict (use when you control the provider output)
 *   const schema = parseAIResponse(rawJson);
 *
 *   // Option B — lenient (use when the provider may omit fields)
 *   const schema = normalizeAIResponse(rawJson);
 *
 *   // Option C — parse then patch missing fields
 *   const result = safeParseAIResponse(rawJson);
 *   if (!result.success) console.warn(result.errors);
 *   const schema = result.schema; // always present (normalized fallback)
 */

import type { AIResponseSchema } from "./types";
import { isValidAIResponseSchema, validateAIResponseSchema } from "./validators";
import { normalizeAIResponse } from "./normalizer";

/* ── Custom error ────────────────────────────────────────────── */

export class ParseError extends Error {
  readonly name = "ParseError" as const;
  readonly errors: string[];
  readonly invalidFields: string[];
  readonly raw: unknown;

  constructor(
    message: string,
    raw: unknown,
    errors: string[] = [],
    invalidFields: string[] = [],
  ) {
    super(message);
    this.errors = errors;
    this.invalidFields = invalidFields;
    this.raw = raw;
  }
}

/* ── Strict parser ───────────────────────────────────────────── */

/**
 * Parses and validates `raw` as an AIResponseSchema.
 * Throws `ParseError` if ANY required field is missing or invalid.
 *
 * @throws {ParseError}
 */
export function parseAIResponse(raw: unknown): AIResponseSchema {
  const result = validateAIResponseSchema(raw);

  if (!result.valid) {
    throw new ParseError(
      `[AIParser] Invalid AIResponseSchema — ${result.errors.length} error(s):\n` +
        result.errors.map((e) => `  • ${e}`).join("\n"),
      raw,
      result.errors,
      result.invalidFields,
    );
  }

  // At this point we know the shape is valid; the type guard narrows the type.
  if (!isValidAIResponseSchema(raw)) {
    // Should never reach here if validateAIResponseSchema is consistent,
    // but included for defensive completeness.
    throw new ParseError("[AIParser] Type guard failed after validation passed.", raw);
  }

  return raw;
}

/* ── Safe (non-throwing) parser ──────────────────────────────── */

export type SafeParseResult =
  | { success: true; schema: AIResponseSchema; errors: [] }
  | { success: false; schema: AIResponseSchema; errors: string[]; invalidFields: string[] };

/**
 * Non-throwing version of `parseAIResponse`.
 *
 * Always returns a `schema` — on failure it returns the normalized fallback
 * so the UI always has a valid object to render.
 *
 * @example
 * const result = safeParseAIResponse(providerJson);
 * if (!result.success) {
 *   console.warn('[AI] Partial response, using normalized fallback:', result.errors);
 * }
 * setSchema(result.schema);
 */
export function safeParseAIResponse(raw: unknown): SafeParseResult {
  const validation = validateAIResponseSchema(raw);

  if (validation.valid && isValidAIResponseSchema(raw)) {
    return { success: true, schema: raw, errors: [] };
  }

  return {
    success: false,
    schema: normalizeAIResponse(raw), // always a valid fallback
    errors: validation.errors,
    invalidFields: validation.invalidFields,
  };
}

/* ── JSON string parser ───────────────────────────────────────── */

/**
 * Parses a raw JSON string from a provider response.
 * Useful when the provider returns a text blob instead of a parsed object.
 *
 * @throws {ParseError} if the string is not valid JSON or the parsed object
 *                      is not a valid AIResponseSchema.
 */
export function parseAIResponseFromJSON(jsonString: string): AIResponseSchema {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new ParseError(
      `[AIParser] Input is not valid JSON: ${jsonString.slice(0, 120)}…`,
      jsonString,
    );
  }
  return parseAIResponse(parsed);
}

/**
 * Safe version of `parseAIResponseFromJSON`.
 * Never throws — returns normalized fallback on JSON parse failure.
 */
export function safeParseAIResponseFromJSON(jsonString: string): SafeParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return {
      success: false,
      schema: normalizeAIResponse(null),
      errors: [`Invalid JSON: ${jsonString.slice(0, 80)}…`],
      invalidFields: ["(json)"],
    };
  }
  return safeParseAIResponse(parsed);
}
