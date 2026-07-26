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

    await new Promise<void>((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS));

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
      confidenceScore: 85,

      // ── Diagnosis ─────────────────────────────────────────────
      summary:
        `Análisis de eficiencia para ${input.nombre}: Se evaluó la situación en ${input.rubro} y se estructuró una hoja de ruta con soluciones de automatización.`,
      problemCategory: "operaciones",
      priority: "Alta",
      rootCauses: [
        {
          id: "mock-cause-1",
          description:
            `Sobrecarga operativa y tareas manuales en ${input.nombre} (${input.tipoOrganizacion} · ${input.rubro}).`,
          impact: "Alto",
        },
      ],

      // ── Solution ──────────────────────────────────────────────
      recommendedSolution: {
        title: `Sistema Integrado de Automatización e IA para ${input.nombre}`,
        description:
          `Implementación de flujos de trabajo automatizados para resolver: ${input.problema.slice(0, 150)}...`,
        type: "automatizacion" as const,
        estimatedROI: "+30% de productividad operativa en 30 días",
        timeToImplement: "2-3 semanas",
      },

      implementationPlan: {
        phases: [
          {
            phase: 1,
            title: "Revisión y Arquitectura de la Solución",
            description:
              "Definición de flujos y requerimientos específicos de la MYPE.",
            duration: "Semana 1",
            actions: [
              "Modelado de procesos operativos",
              "Selección de componentes de IA",
            ],
            deliverables: ["Estructura funcional aprobada"],
          },
        ],
        totalDuration: "3 semanas",
        estimatedBudget: {
          min: 350,
          max: 950,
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
          timeframe: "Tras activar análisis real",
        },
      ],

      // ── Follow-up ─────────────────────────────────────────────
      followUpQuestions: [
        {
          id: "mock-q-1",
          question: "¿Cuántas personas forman tu equipo actualmente?",
          purpose: "Permite dimensionar correctamente la solución según la escala del negocio.",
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
