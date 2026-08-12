/**
 * AI Response Schema — Default Values & Factory Functions
 *
 * Provides safe, typed defaults for every field in AIResponseSchema.
 * Used by the normalizer when a provider returns incomplete data.
 * Also used to initialize loading states in UI components.
 */

import type {
  AIResponseSchema,
  BudgetRange,
  DemoFocus,
  ImplementationPlan,
  RecommendedSolution,
  RootCause,
  RecommendedTool,
  ExpectedBenefit,
  FollowUpQuestion,
  ImplementationPhase,
} from "./types";
import type { ProviderName } from "../types";

/* ── Primitive defaults ──────────────────────────────────────── */

export const DEFAULT_BUDGET_RANGE: Readonly<BudgetRange> = Object.freeze({
  min: 0,
  max: 0,
  currency: "USD",
});

export const DEFAULT_IMPLEMENTATION_PHASE: Readonly<ImplementationPhase> = Object.freeze({
  phase: 1,
  title: "Fase en preparación",
  description: "Los pasos detallados estarán disponibles con el análisis completo.",
  duration: "Por definir",
  actions: [],
  deliverables: [],
});

export const DEFAULT_IMPLEMENTATION_PLAN: Readonly<ImplementationPlan> = Object.freeze({
  phases: [],
  totalDuration: "Por definir",
  estimatedBudget: DEFAULT_BUDGET_RANGE,
});

export const DEFAULT_RECOMMENDED_SOLUTION: Readonly<RecommendedSolution> = Object.freeze({
  title: "Solución Estratégica Adaptada",
  description: "Diagnóstico y propuesta de automatización personalizada para la MYPE.",
  type: "otra" as const,
  estimatedROI: "Por calcular",
  timeToImplement: "Por definir",
});

/* ── Empty collections ───────────────────────────────────────── */

export const EMPTY_ROOT_CAUSES: ReadonlyArray<RootCause> = Object.freeze([]);
export const EMPTY_TOOLS: ReadonlyArray<RecommendedTool> = Object.freeze([]);
export const EMPTY_BENEFITS: ReadonlyArray<ExpectedBenefit> = Object.freeze([]);
export const EMPTY_QUESTIONS: ReadonlyArray<FollowUpQuestion> = Object.freeze([]);

/* ── Demo focus default ──────────────────────────────────────── */

/**
 * Safe default for DemoFocus — used when the AI returns no demoFocus
 * (e.g. cached results from before this field was introduced).
 */
export const DEFAULT_DEMO_FOCUS: Readonly<DemoFocus> = Object.freeze({
  mainPain: "",
  desiredOutcome: "",
  solutionOneLiner: "",
  interfaceType: "dashboard" as const,
  coreCapabilities: [],
});

/* ── Schema factory ──────────────────────────────────────────── */

/**
 * Creates a valid AIResponseSchema filled with safe defaults.
 *
 * @param provider  Provider that will be stamped on the schema (default: 'mock')
 * @param overrides Partial fields to override before returning
 *
 * @example
 * // Loading state in a React component
 * const [schema, setSchema] = useState(() => createDefaultSchema());
 *
 * @example
 * // Partially override for a specific context
 * const base = createDefaultSchema('gemini', { priority: 'Alta' });
 */
export function createDefaultSchema(
  provider: ProviderName = "mock",
  overrides: Partial<AIResponseSchema> = {},
): AIResponseSchema {
  return {
    provider,
    timestamp: new Date().toISOString(),
    confidenceScore: 0,
    summary: "",
    problemCategory: "otro",
    priority: "Media",
    rootCauses: [],
    recommendedSolution: { ...DEFAULT_RECOMMENDED_SOLUTION },
    implementationPlan: {
      ...DEFAULT_IMPLEMENTATION_PLAN,
      estimatedBudget: { ...DEFAULT_BUDGET_RANGE },
    },
    recommendedTools: [],
    expectedBenefits: [],
    followUpQuestions: [],
    demoFocus: { ...DEFAULT_DEMO_FOCUS },
    ...overrides,
  };
}

/**
 * Creates a "pending analysis" schema shown while the AI is processing.
 * Use in loading states before the real result is available.
 */
export function createPendingSchema(provider: ProviderName = "mock"): AIResponseSchema {
  return createDefaultSchema(provider, {
    summary: "Analizando tu caso…",
    problemCategory: "otro",
    priority: "Media",
  });
}
