/**
 * AI Response Schema — Normalizer
 *
 * Converts partial, malformed, or unknown provider output into a fully
 * valid AIResponseSchema by filling every missing/invalid field with a
 * safe typed default.
 *
 * Use the normalizer when:
 *   • You receive output from a real AI provider that may omit fields
 *   • You're migrating from an older schema version
 *   • You need a guaranteed-valid object even when the provider partially fails
 *
 * Use the parser (parser.ts) when:
 *   • You expect the input to already be valid and want it to fail loudly
 *
 * The normalizer NEVER throws — it always returns a valid AIResponseSchema.
 */

import type {
  AIResponseSchema,
  RootCause,
  RecommendedSolution,
  ImplementationPlan,
  ImplementationPhase,
  BudgetRange,
  RecommendedTool,
  ExpectedBenefit,
  FollowUpQuestion,
  DemoFocus,
  DemoCapability,
  DemoInterfaceType,
} from "./types";
import { createDefaultSchema } from "./defaults";
import {
  isValidProvider,
  isValidISOTimestamp,
  isValidConfidenceScore,
  isValidProblemCategory,
  isValidPriority,
  isValidSolutionType,
  isValidEffortLevel,
  isValidToolCost,
  isNonEmptyString,
} from "./validators";

/* ── Field-level normalizers ─────────────────────────────────── */

function normalizeRootCause(raw: unknown, index: number): RootCause {
  if (!raw || typeof raw !== "object") {
    return {
      id: `root-cause-${index}`,
      description: "Causa identificada (detalle no disponible)",
      impact: "Medio",
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    id: isNonEmptyString(o.id) ? o.id : `root-cause-${index}`,
    description: isNonEmptyString(o.description)
      ? o.description
      : "Causa identificada (detalle no disponible)",
    impact: isValidEffortLevel(o.impact) ? o.impact : "Medio",
  };
}

function normalizeBudgetRange(raw: unknown): BudgetRange {
  if (!raw || typeof raw !== "object") return { min: 0, max: 0, currency: "USD" };
  const o = raw as Record<string, unknown>;
  return {
    min: typeof o.min === "number" && !Number.isNaN(o.min) ? o.min : 0,
    max: typeof o.max === "number" && !Number.isNaN(o.max) ? o.max : 0,
    currency: isNonEmptyString(o.currency) ? o.currency : "USD",
  };
}

function normalizeImplementationPhase(raw: unknown, index: number): ImplementationPhase {
  if (!raw || typeof raw !== "object") {
    return {
      phase: index + 1,
      title: `Fase ${index + 1}`,
      description: "Descripción por definir.",
      duration: "Por definir",
      actions: [],
      deliverables: [],
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    phase: typeof o.phase === "number" ? o.phase : index + 1,
    title: isNonEmptyString(o.title) ? o.title : `Fase ${index + 1}`,
    description: isNonEmptyString(o.description) ? o.description : "Descripción por definir.",
    duration: isNonEmptyString(o.duration) ? o.duration : "Por definir",
    actions: Array.isArray(o.actions)
      ? o.actions.filter((a): a is string => typeof a === "string")
      : [],
    deliverables: Array.isArray(o.deliverables)
      ? o.deliverables.filter((d): d is string => typeof d === "string")
      : [],
  };
}

function normalizeImplementationPlan(raw: unknown): ImplementationPlan {
  if (!raw || typeof raw !== "object") {
    return {
      phases: [],
      totalDuration: "Por definir",
      estimatedBudget: { min: 0, max: 0, currency: "USD" },
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    phases: Array.isArray(o.phases)
      ? o.phases.map((p, i) => normalizeImplementationPhase(p, i))
      : [],
    totalDuration: isNonEmptyString(o.totalDuration) ? o.totalDuration : "Por definir",
    estimatedBudget: normalizeBudgetRange(o.estimatedBudget),
  };
}

function normalizeRecommendedSolution(raw: unknown): RecommendedSolution {
  if (!raw || typeof raw !== "object") {
    return {
      title: "Solución Estratégica Adaptada",
      description: "Diagnóstico y propuesta de automatización personalizada para la MYPE.",
      type: "otra",
      estimatedROI: "Por calcular",
      timeToImplement: "Por definir",
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    title: isNonEmptyString(o.title) ? o.title : "Solución Estratégica Adaptada",
    description: isNonEmptyString(o.description)
      ? o.description
      : "Diagnóstico y propuesta de automatización personalizada para la MYPE.",
    type: isValidSolutionType(o.type) ? o.type : "otra",
    estimatedROI: isNonEmptyString(o.estimatedROI) ? o.estimatedROI : "Por calcular",
    timeToImplement: isNonEmptyString(o.timeToImplement) ? o.timeToImplement : "Por definir",
  };
}

function normalizeRecommendedTool(raw: unknown, index: number): RecommendedTool {
  if (!raw || typeof raw !== "object") {
    return {
      name: `Herramienta ${index + 1}`,
      description: "Descripción no disponible.",
      category: "General",
      cost: "Gratis",
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    name: isNonEmptyString(o.name) ? o.name : `Herramienta ${index + 1}`,
    description: isNonEmptyString(o.description) ? o.description : "Descripción no disponible.",
    category: isNonEmptyString(o.category) ? o.category : "General",
    url: isNonEmptyString(o.url) ? o.url : undefined,
    cost: isValidToolCost(o.cost) ? o.cost : "Gratis",
  };
}

function normalizeExpectedBenefit(raw: unknown, index: number): ExpectedBenefit {
  if (!raw || typeof raw !== "object") {
    return {
      id: `benefit-${index}`,
      title: `Beneficio ${index + 1}`,
      description: "Descripción no disponible.",
      timeframe: "Por definir",
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    id: isNonEmptyString(o.id) ? o.id : `benefit-${index}`,
    title: isNonEmptyString(o.title) ? o.title : `Beneficio ${index + 1}`,
    description: isNonEmptyString(o.description) ? o.description : "Descripción no disponible.",
    metric: isNonEmptyString(o.metric) ? o.metric : undefined,
    timeframe: isNonEmptyString(o.timeframe) ? o.timeframe : "Por definir",
  };
}

function normalizeFollowUpQuestion(raw: unknown, index: number): FollowUpQuestion {
  if (!raw || typeof raw !== "object") {
    return {
      id: `question-${index}`,
      question: "Pregunta de seguimiento",
      purpose: "Refinar el diagnóstico",
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    id: isNonEmptyString(o.id) ? o.id : `question-${index}`,
    question: isNonEmptyString(o.question) ? o.question : "Pregunta de seguimiento",
    purpose: isNonEmptyString(o.purpose) ? o.purpose : "Refinar el diagnóstico",
  };
}

/* ── DemoFocus normalizer ────────────────────────────────────── */

const VALID_INTERFACE_TYPES = new Set<DemoInterfaceType>([
  "chat",
  "dashboard",
  "form",
  "sales",
  "admin",
]);

function isValidInterfaceType(v: unknown): v is DemoInterfaceType {
  return typeof v === "string" && VALID_INTERFACE_TYPES.has(v as DemoInterfaceType);
}

function normalizeDemoCapability(raw: unknown, index: number): DemoCapability {
  if (!raw || typeof raw !== "object") {
    return {
      id: `cap-${index + 1}`,
      label: `Capacidad ${index + 1}`,
      relevance: "",
    };
  }
  const o = raw as Record<string, unknown>;
  return {
    id: isNonEmptyString(o.id) ? o.id : `cap-${index + 1}`,
    label: isNonEmptyString(o.label) ? o.label : `Capacidad ${index + 1}`,
    relevance: isNonEmptyString(o.relevance) ? o.relevance : "",
  };
}

/**
 * Normalizes the raw demoFocus block from the AI response.
 *
 * Returns `undefined` (not a default object) when the raw value is completely
 * absent — so consumers can distinguish "AI did not generate this yet" from
 * "AI generated it but with minimal data".
 *
 * Enforces the 3-capability cap — any extras are silently dropped.
 */
function normalizeDemoFocus(raw: unknown): DemoFocus | undefined {
  // If the field is absent, return undefined to signal "not yet generated"
  if (raw === undefined || raw === null) return undefined;

  // If present but not an object, return a minimal valid object
  if (typeof raw !== "object") {
    return {
      mainPain: "",
      desiredOutcome: "",
      solutionOneLiner: "",
      interfaceType: "dashboard",
      coreCapabilities: [],
    };
  }

  const o = raw as Record<string, unknown>;

  // Enforce max 3 capabilities — no extras allowed
  const rawCaps = Array.isArray(o.coreCapabilities) ? o.coreCapabilities.slice(0, 3) : [];

  return {
    mainPain: isNonEmptyString(o.mainPain) ? o.mainPain : "",
    desiredOutcome: isNonEmptyString(o.desiredOutcome) ? o.desiredOutcome : "",
    solutionOneLiner: isNonEmptyString(o.solutionOneLiner) ? o.solutionOneLiner : "",
    interfaceType: isValidInterfaceType(o.interfaceType) ? o.interfaceType : "dashboard",
    coreCapabilities: rawCaps.map((cap, i) => normalizeDemoCapability(cap, i)),
  };
}

/* ── Top-level normalizer ─────────────────────────────────────── */

/**
 * Normalizes any unknown value into a fully valid AIResponseSchema.
 *
 * Field resolution order:
 *   1. Use the raw value if it passes the corresponding validator
 *   2. Fall back to the typed default
 *
 * @param raw  Any value — typically the raw JSON from a provider
 * @returns    A valid, fully-typed AIResponseSchema. NEVER throws.
 */
export function normalizeAIResponse(raw: unknown): AIResponseSchema {
  const defaults = createDefaultSchema();

  if (!raw || typeof raw !== "object") return defaults;
  const o = raw as Record<string, unknown>;

  return {
    provider: isValidProvider(o.provider) ? o.provider : defaults.provider,
    timestamp: isValidISOTimestamp(o.timestamp) ? o.timestamp : defaults.timestamp,
    confidenceScore: isValidConfidenceScore(o.confidenceScore)
      ? (o.confidenceScore as number)
      : defaults.confidenceScore,
    summary: isNonEmptyString(o.summary) ? o.summary : defaults.summary,
    problemCategory: isValidProblemCategory(o.problemCategory)
      ? o.problemCategory
      : defaults.problemCategory,
    priority: isValidPriority(o.priority) ? o.priority : defaults.priority,
    rootCauses: Array.isArray(o.rootCauses)
      ? o.rootCauses.map((item, i) => normalizeRootCause(item, i))
      : defaults.rootCauses,
    recommendedSolution: normalizeRecommendedSolution(o.recommendedSolution),
    implementationPlan: normalizeImplementationPlan(o.implementationPlan),
    recommendedTools: Array.isArray(o.recommendedTools)
      ? o.recommendedTools.map((item, i) => normalizeRecommendedTool(item, i))
      : defaults.recommendedTools,
    expectedBenefits: Array.isArray(o.expectedBenefits)
      ? o.expectedBenefits.map((item, i) => normalizeExpectedBenefit(item, i))
      : defaults.expectedBenefits,
    followUpQuestions: Array.isArray(o.followUpQuestions)
      ? o.followUpQuestions.map((item, i) => normalizeFollowUpQuestion(item, i))
      : defaults.followUpQuestions,
    demoFocus: normalizeDemoFocus(o.demoFocus),
  };
}
