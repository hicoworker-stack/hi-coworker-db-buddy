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

/** Reads the active provider from the Vite env variable. */
function resolveProviderName(): ProviderName {
  const env =
    typeof import.meta !== "undefined"
      ? (import.meta.env?.VITE_AI_PROVIDER as ProviderName | undefined)
      : undefined;
  if (env) return env;

  const geminiApiKey =
    (typeof process !== "undefined" && process.env?.GEMINI_API_KEY) ||
    (typeof process !== "undefined" && process.env?.VITE_GEMINI_API_KEY) ||
    (typeof import.meta !== "undefined" ? import.meta.env?.VITE_GEMINI_API_KEY : undefined);

  return geminiApiKey ? "gemini" : "mock";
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
   * Routes the input to the active provider.
   * In the future, add retry logic, circuit breakers, and caching here.
   */
  async route(input: DiagnosticInput): Promise<AIProviderResponse> {
    return this.provider.analyze(input);
  }

  /** Exposes the active provider name for logging / UI display. */
  get activeProvider(): ProviderName {
    return this.provider.name;
  }
}
