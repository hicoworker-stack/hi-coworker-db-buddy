/**
 * AI Engine
 *
 * The SINGLE public entry point for ALL AI operations in Hi COWORKER.
 *
 * Rules enforced by architecture:
 *   ✅  Pages import from '@/lib/ai' (this module) ONLY
 *   ❌  Pages MUST NOT import from gateway, providers, or types directly
 *   ❌  Pages MUST NOT know which provider is active
 *
 * The Engine:
 *   • Owns the AIGateway instance (singleton)
 *   • Validates the request type before delegating
 *   • Wraps all errors into a typed AIEngineResponse
 *   • Persists results to sessionStorage so the results page can read them
 */

import type { AIEngineRequest, AIEngineResponse, DiagnosticInput } from "./types";
import { aiResultStorageKey } from "./types";
import { AIGateway } from "./gateway";
import { safeParseAIResponse } from "./schema";

class AIEngine {
  private static instance: AIEngine | null = null;
  private readonly gateway: AIGateway;

  private constructor() {
    this.gateway = new AIGateway();
  }

  /**
   * Singleton — guarantees one Gateway (and therefore one provider instance)
   * across the entire app lifecycle.
   */
  static getInstance(): AIEngine {
    if (!AIEngine.instance) {
      AIEngine.instance = new AIEngine();
    }
    return AIEngine.instance;
  }

  /**
   * Process an AI request.
   *
   * @param request  Typed request object from the Wizard or any other caller
   * @returns        Typed response — always resolves, never throws
   */
  async process(request: AIEngineRequest): Promise<AIEngineResponse> {
    try {
      if (request.type !== "diagnostic") {
        return {
          success: false,
          error: `[AIEngine] Unknown request type: "${request.type}"`,
        };
      }

      const result = await this.gateway.route(request.payload);

      // Persist the result whenever we have a valid schema so the results page
      // can render a useful response even if the provider returned a fallback/error schema.
      if (result?.schema && request.payload.problemId) {
        try {
          const key = aiResultStorageKey(request.payload.problemId);
          sessionStorage.setItem(
            key,
            JSON.stringify({
              ...result,
              inputPayload: request.payload,
            }),
          );
        } catch {
          // sessionStorage may be unavailable (SSR, incognito edge cases)
          console.warn("[AIEngine] Could not persist result to sessionStorage.");
        }
      }

      return {
        success: result.status === "success",
        result,
      };
    } catch (err) {
      return {
        success: false,
        error: (err as Error)?.message ?? String(err),
      };
    }
  }

  /** Convenience helper — retrieve a persisted result from sessionStorage.
   *  Runs the result through safeParseAIResponse to guarantee schema conformance. */
  static getPersistedResult(problemId: string): AIEngineResponse["result"] | null {
    try {
      const key = aiResultStorageKey(problemId);
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AIEngineResponse["result"];
      if (!parsed) return null;
      // Validate the stored schema field so stale/malformed sessionStorage
      // never reaches the Results page.
      if (parsed.schema) {
        const validation = safeParseAIResponse(parsed.schema);
        if (!validation.success) {
          console.warn(
            "[AIEngine] Persisted schema had issues; using normalized fallback:",
            validation.errors,
          );
        }
        return { ...parsed, schema: validation.schema };
      }
      return parsed;
    } catch {
      return null;
    }
  }

  /** Returns the name of the currently active provider (useful for debugging UI). */
  get activeProvider(): string {
    return this.gateway.activeProvider;
  }
}

/**
 * Pre-initialized singleton — import this in pages.
 *
 * @example
 * import { aiEngine } from '@/lib/ai';
 * const response = await aiEngine.process({ type: 'diagnostic', payload: data });
 */
export const aiEngine = AIEngine.getInstance();

// Also export the class for testing / advanced use cases
export { AIEngine };
