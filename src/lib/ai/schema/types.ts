/**
 * AI Response Schema — Official Platform Contract
 *
 * This is the canonical data structure that ALL AI providers must produce.
 * The Results page, Dashboard, and any future consumer ONLY depends on this file.
 *
 * Provider-specific output formats are handled inside each adapter
 * (e.g. providers/gemini.ts maps Gemini's JSON → AIResponseSchema).
 * Nothing outside the adapter ever sees the raw provider format.
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │  Wizard ──▶ AI Engine ──▶ AI Gateway ──▶ Provider Adapter  │
 * │       └──────────────────────────────────────────────────▶  │
 * │                                            AIResponseSchema  │
 * │                                                  ▼           │
 * │                                           Results Page       │
 * └─────────────────────────────────────────────────────────────┘
 */

import type { ProviderName, SolutionType, Priority, EffortLevel } from "../types";

// Re-export primitive types consumed by the schema so consumers
// only need to import from this file.
export type { ProviderName, SolutionType, Priority, EffortLevel };

/* ── Problem classification ──────────────────────────────────── */

export type ProblemCategory =
  | "ventas"
  | "marketing"
  | "operaciones"
  | "atencion_cliente"
  | "finanzas"
  | "tecnologia"
  | "recursos_humanos"
  | "legal"
  | "otro";

export const PROBLEM_CATEGORY_LABELS: Record<ProblemCategory, string> = {
  ventas: "Ventas",
  marketing: "Marketing",
  operaciones: "Operaciones",
  atencion_cliente: "Atención al Cliente",
  finanzas: "Finanzas",
  tecnologia: "Tecnología",
  recursos_humanos: "Recursos Humanos",
  legal: "Legal",
  otro: "Otro",
};

/* ── Root causes ─────────────────────────────────────────────── */

export interface RootCause {
  id: string;
  /** Clear, non-technical description of the root cause */
  description: string;
  /** How much this cause contributes to the overall problem */
  impact: EffortLevel;
}

/* ── Recommended solution ────────────────────────────────────── */

export interface RecommendedSolution {
  title: string;
  description: string;
  type: SolutionType;
  /** Human-readable ROI estimate, e.g. "30% más conversiones en 90 días" */
  estimatedROI: string;
  /** Human-readable time estimate, e.g. "2-4 semanas" */
  timeToImplement: string;
}

/* ── Implementation plan ─────────────────────────────────────── */

export interface BudgetRange {
  min: number;
  max: number;
  /** ISO 4217 currency code, e.g. "USD" or "PEN" */
  currency: string;
}

export interface ImplementationPhase {
  phase: number;
  title: string;
  description: string;
  /** Human-readable duration, e.g. "Semana 1-2" */
  duration: string;
  /** Specific tasks to complete in this phase */
  actions: string[];
  /** Measurable outputs expected at the end of this phase */
  deliverables: string[];
}

export interface ImplementationPlan {
  phases: ImplementationPhase[];
  /** Total project duration, e.g. "6-8 semanas" */
  totalDuration: string;
  estimatedBudget: BudgetRange;
}

/* ── Recommended tools ───────────────────────────────────────── */

export type ToolCost = "Gratis" | "Freemium" | "Pago";

export interface RecommendedTool {
  name: string;
  description: string;
  /** e.g. "CRM", "Automatización", "Comunicación" */
  category: string;
  /** Optional product URL */
  url?: string;
  cost: ToolCost;
}

/* ── Expected benefits ───────────────────────────────────────── */

export interface ExpectedBenefit {
  id: string;
  title: string;
  description: string;
  /** Optional measurable metric, e.g. "+25% en retención de clientes" */
  metric?: string;
  /** When this benefit is expected, e.g. "En los primeros 30 días" */
  timeframe: string;
}

/* ── Follow-up questions ─────────────────────────────────────── */

export interface FollowUpQuestion {
  id: string;
  question: string;
  /** Why this question matters for a more accurate diagnosis */
  purpose: string;
}

/* ════════════════════════════════════════════════════════════════
   AIResponseSchema — The Official Contract
   ════════════════════════════════════════════════════════════════
   Every provider adapter MUST return exactly this structure.
   Every page MUST only consume this structure.
   ════════════════════════════════════════════════════════════════ */

export interface AIResponseSchema {
  // ── Metadata ────────────────────────────────────────────────
  /** Provider identifier that generated this analysis */
  provider: ProviderName;
  /** ISO 8601 generation timestamp, e.g. "2026-07-18T15:30:00.000Z" */
  timestamp: string;
  /**
   * Confidence score (0–100).
   * Represents the model's self-assessed confidence in the analysis quality.
   * 0  = mock / no real analysis
   * 80+= high-quality, specific analysis with enough context
   */
  confidenceScore: number;

  // ── Diagnosis ───────────────────────────────────────────────
  /** One-to-three sentence executive summary of the diagnosis */
  summary: string;
  /** Primary business domain where the problem falls */
  problemCategory: ProblemCategory;
  /** Urgency and strategic importance level */
  priority: Priority;
  /** Identified root causes, ordered by impact descending */
  rootCauses: RootCause[];

  // ── Solution ────────────────────────────────────────────────
  /** Primary recommended solution (the "best fit" option) */
  recommendedSolution: RecommendedSolution;
  /** Phased implementation plan for the recommended solution */
  implementationPlan: ImplementationPlan;
  /** Tools and platforms the business should adopt */
  recommendedTools: RecommendedTool[];
  /** Measurable outcomes expected after implementation */
  expectedBenefits: ExpectedBenefit[];

  // ── Follow-up ───────────────────────────────────────────────
  /** Questions that would improve diagnosis accuracy in a follow-up session */
  followUpQuestions: FollowUpQuestion[];
}
