/**
 * Mock AI Provider
 *
 * Returns a deterministic simulated response.
 * Used during development and whenever no real provider is configured.
 *
 * TO ADD A REAL PROVIDER:
 *   1. Create `gemini.ts` (or similar) next to this file
 *   2. Implement the `AIProvider` interface
 *   3. Register it in `providers/index.ts`
 *   4. Set VITE_AI_PROVIDER=gemini in your .env
 */

import type { AIProvider, DiagnosticInput, AIProviderResponse } from "../types";

/** Simulates realistic latency (ms) so the UI feels natural in development. */
const SIMULATED_LATENCY_MS = 1_800;

export class MockProvider implements AIProvider {
  readonly name = "mock" as const;

  async analyze(input: DiagnosticInput): Promise<AIProviderResponse> {
    const startMs = Date.now();

    // Simulate async provider call
    await new Promise<void>((resolve) =>
      setTimeout(resolve, SIMULATED_LATENCY_MS),
    );

    const durationMs = Date.now() - startMs;

    return {
      status: "success",
      provider: "mock",
      durationMs,
      analysis: {
        summary:
          "Diagnóstico temporal del MVP. El análisis completo estará disponible " +
          "cuando se conecte el proveedor de IA seleccionado.",
        priority: "Media",
        mainCause:
          `Se detectó un problema en ${input.nombre} (${input.tipoOrganizacion} · ` +
          `${input.rubro}) relacionado con: ${input.problema.slice(0, 80)}…`,
        recommendations: [
          {
            id: "mock-rec-1",
            title: "Diagnóstico pendiente de análisis",
            description:
              "Una vez conectado el motor de IA, aquí aparecerán recomendaciones " +
              "priorizadas y personalizadas para tu caso.",
            type: "otra",
            effort: "Bajo",
            impact: "Alto",
          },
        ],
        roadmap: [
          {
            phase: 1,
            title: "Análisis en preparación",
            description:
              "El motor de IA generará una hoja de ruta personalizada en cuanto " +
              "se conecte el proveedor configurado.",
            duration: "Próximamente",
            actions: ["Conectar proveedor IA", "Regenerar diagnóstico"],
          },
        ],
      },
    };
  }
}
