/**
 * Gemini Provider — Client Adapter
 *
 * This class implements AIProvider for Google Gemini.
 * It does NOT contain the API key — that lives exclusively in:
 *   src/routes/api/ai-analyze.server.ts → process.env.GEMINI_API_KEY
 *
 * This adapter's only job: call /api/ai-analyze and map the response
 * to AIProviderResponse. No business logic here.
 *
 * Failure policy:
 *   • Any fetch or parse error → logs the error
 *   • Always returns a valid AIProviderResponse (status: "success" with
 *     fallback schema, OR status: "error" with fallback schema)
 *   • Never throws — the Engine's try/catch is a last resort, not the plan
 */

import type { AIProvider, DiagnosticInput, AIProviderResponse } from "../types";
import { normalizeAIResponse } from "../schema/normalizer";
import { createDefaultSchema } from "../schema/defaults";

/** Maximum wait time for the /api/ai-analyze server route response */
const CLIENT_TIMEOUT_MS = 30_000;

export class GeminiProvider implements AIProvider {
  readonly name = "gemini" as const;

  async analyze(input: DiagnosticInput): Promise<AIProviderResponse> {
    const startMs = Date.now();

    try {
      /* ── 1. Call the server route ── */
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

      let response: Response;
      try {
        response = await fetch("/api/ai-analyze", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ payload: input }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }

      /* ── 2. Parse the server response ── */
      let data: { schema?: unknown; durationMs?: number; error?: string };
      try {
        data = (await response.json()) as typeof data;
      } catch {
        throw new Error(
          `[GeminiProvider] Could not parse server response (HTTP ${response.status})`,
        );
      }

      /* ── 3. Normalize the schema (tolerates partial / missing fields) ── */
      //    The server always returns { schema } even on internal errors,
      //    but we normalizeAIResponse as a defensive layer regardless.
      const schema = normalizeAIResponse(
        data?.schema != null
          ? { ...(data.schema as object), provider: "gemini" }
          : { provider: "gemini" },
      );

      const durationMs = data?.durationMs ?? Date.now() - startMs;

      if (data?.error) {
        // Server completed but with a graceful error (e.g. fallback schema returned)
        console.warn("[GeminiProvider] Server reported an error:", data.error);
        return {
          status: "error",
          provider: "gemini",
          schema,
          durationMs,
          error: data.error,
        };
      }

      return {
        status: "success",
        provider: "gemini",
        schema,
        durationMs,
      };
    } catch (err) {
      /* ── 4. Network-level failure (no server response at all) ── */
      const msg = (err as Error)?.message ?? String(err);
      const isTimeout = msg.includes("abort") || msg.includes("timeout");

      console.error(
        `[GeminiProvider] ❌ ${isTimeout ? "Request timed out" : "Fetch failed"}: ${msg}`,
      );

      // Still return a valid response with a default schema — never break the flow
      return {
        status: "error",
        provider: "gemini",
        schema: createDefaultSchema("gemini", {
          summary: isTimeout
            ? "El análisis tardó más de lo esperado. Tu diagnóstico fue guardado — intenta nuevamente."
            : "No se pudo conectar con el motor de IA. Tu diagnóstico fue guardado.",
          priority: "Media",
        }),
        durationMs: Date.now() - startMs,
        error: msg,
      };
    }
  }
}
