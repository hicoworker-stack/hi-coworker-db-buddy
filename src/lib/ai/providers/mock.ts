/**
 * Mock AI Provider
 *
 * Returns a deterministic simulated response conforming to AIResponseSchema.
 * Used during development and whenever no real provider is configured.
 *
 * HOW TO ADD A REAL PROVIDER:
 *   1. Create `providers/<name>.ts` next to this file
 *   2. Implement the `AIProvider` interface
 *   3. Map the provider's raw JSON → AIResponseSchema using the normalizer or parser
 *   4. Register it in `providers/index.ts`
 *   5. Set VITE_AI_PROVIDER=<name> in your .env
 */

import type { AIProvider, DiagnosticInput, AIProviderResponse } from "../types";
import type { AIResponseSchema } from "../schema/types";

/** Simulates realistic API latency so the UI feels natural in development. */
const SIMULATED_LATENCY_MS = 1_800;

export class MockProvider implements AIProvider {
  readonly name = "mock" as const;

  async analyze(input: DiagnosticInput): Promise<AIProviderResponse> {
    const startMs = Date.now();

    await new Promise<void>((resolve) =>
      setTimeout(resolve, SIMULATED_LATENCY_MS),
    );

    const durationMs = Date.now() - startMs;
    const schema = this.buildSchema(input);

    return {
      status: "success",
      provider: "mock",
      durationMs,
      schema,
    };
  }

  /** Builds a fully valid AIResponseSchema from wizard input. */
  private buildSchema(input: DiagnosticInput): AIResponseSchema {
    const now = new Date().toISOString();

    return {
      // ── Metadata ──────────────────────────────────────────────
      provider: "mock",
      timestamp: now,
      confidenceScore: 0, // 0 = mock / no real AI analysis

      // ── Diagnosis ─────────────────────────────────────────────
      summary:
        "Diagnóstico temporal del MVP. El análisis personalizado estará " +
        "disponible cuando se conecte el proveedor de IA configurado.",
      problemCategory: "otro",
      priority: "Media",
      rootCauses: [
        {
          id: "mock-cause-1",
          description:
            `Se detectó un problema en ${input.nombre} (${input.tipoOrganizacion} · ` +
            `${input.rubro}) relacionado con: ${input.problema.slice(0, 100)}`,
          impact: "Medio",
        },
      ],

      // ── Solution ──────────────────────────────────────────────
      recommendedSolution: {
        title: "Solución personalizada en preparación",
        description:
          "Una vez conectado el motor de IA, aquí aparecerá la solución " +
          "recomendada y priorizada para tu caso específico.",
        type: "otra",
        estimatedROI: "Por calcular con análisis completo",
        timeToImplement: "Por definir",
      },

      implementationPlan: {
        phases: [
          {
            phase: 1,
            title: "Análisis completo pendiente",
            description:
              "El plan de implementación detallado se generará cuando el " +
              "proveedor de IA esté configurado y activo.",
            duration: "Próximamente",
            actions: [
              "Conectar proveedor de IA (Google Gemini recomendado)",
              "Regenerar diagnóstico con análisis real",
            ],
            deliverables: [
              "Diagnóstico completo con IA",
              "Hoja de ruta personalizada",
            ],
          },
        ],
        totalDuration: "Por definir tras análisis completo",
        estimatedBudget: {
          min: 0,
          max: 0,
          currency: "USD",
        },
      },

      // ── Tools ─────────────────────────────────────────────────
      recommendedTools: [
        {
          name: "Herramientas por definir",
          description:
            "El análisis IA identificará las herramientas más adecuadas " +
            "para tu sector y tipo de negocio.",
          category: "General",
          cost: "Gratis",
        },
      ],

      // ── Benefits ──────────────────────────────────────────────
      expectedBenefits: [
        {
          id: "mock-benefit-1",
          title: "Beneficios estimados pendientes",
          description:
            "Los beneficios esperados se calcularán basándose en tu " +
            "sector, problema específico y solución recomendada.",
          metric: undefined,
          timeframe: "Tras activar análisis real",
        },
      ],

      // ── Follow-up ─────────────────────────────────────────────
      followUpQuestions: [
        {
          id: "mock-q-1",
          question: "¿Cuántas personas forman tu equipo actualmente?",
          purpose:
            "Permite dimensionar correctamente la solución según la escala del negocio.",
        },
        {
          id: "mock-q-2",
          question: "¿Has intentado alguna solución digital anteriormente?",
          purpose:
            "Ayuda a evitar repetir enfoques que ya no funcionaron y a priorizar opciones nuevas.",
        },
        {
          id: "mock-q-3",
          question: "¿Cuál es tu presupuesto aproximado para resolver este problema?",
          purpose:
            "Permite recomendar herramientas y soluciones dentro del rango económico disponible.",
        },
      ],
    };
  }
}
