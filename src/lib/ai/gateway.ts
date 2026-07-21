/**
 * AI Gateway
 *
 * Responsibilities:
 *   • Resolve which provider to use (from config → env → default 'mock')
 *   • Instantiate the provider via the registry
 *   • Route `DiagnosticInput` to the active provider
 *   • Apply timeouts (future) and retry logic (future) in ONE place
 *
 * Pages and the Engine NEVER import from this file directly —
 * they go through `engine.ts` only.
 */

import type {
  GatewayConfig,
  AIProvider,
  DiagnosticInput,
  AIProviderResponse,
  ProviderName,
} from "./types";
import { createProvider } from "./providers";
import { createDefaultSchema } from "./schema/defaults";

/** Reads the active provider from the Vite env variable. */
function resolveProviderName(): ProviderName {
  const env =
    typeof import.meta !== "undefined"
      ? (import.meta.env?.VITE_AI_PROVIDER as ProviderName | undefined)
      : undefined;
  if (env) return env;

  // Default to "gemini": the server function `aiAnalyzeFn` holds the API key
  // and gracefully returns a fallback schema if it is missing, so the client
  // does not need to know whether the key is configured.
  return "gemini";
}

export class AIGateway {
  private readonly provider: AIProvider;
  private readonly timeoutMs: number;

  constructor(config?: GatewayConfig) {
    const providerName: ProviderName = config?.provider ?? resolveProviderName();
    this.timeoutMs = config?.timeoutMs ?? 30_000;
    this.provider = createProvider(providerName);

    console.info(`[AIGateway] Initialized — active provider: "${this.provider.name}"`);
  }

  /**
   * Routes the input to the active provider with a strict safety timeout.
   */
  async route(input: DiagnosticInput): Promise<AIProviderResponse> {
    const timeoutPromise = new Promise<AIProviderResponse>((resolve) => {
      setTimeout(() => {
        console.warn(
          `[AIGateway] Provider "${this.provider.name}" timed out after ${this.timeoutMs}ms; using fallback.`,
        );
        resolve({
          status: "error",
          provider: this.provider.name,
          schema: createDefaultSchema(this.provider.name, {
            summary:
              "El análisis tardó más de lo esperado. Tu diagnóstico fue guardado y puedes consultarlo en cualquier momento.",
            priority: "Media",
          }),
          durationMs: this.timeoutMs,
          error: "Timeout de respuesta de IA",
        });
      }, this.timeoutMs);
    });

    return Promise.race([this.provider.analyze(input), timeoutPromise]);
  }

  /** Exposes the active provider name for logging / UI display. */
  get activeProvider(): ProviderName {
    return this.provider.name;
  }
}
