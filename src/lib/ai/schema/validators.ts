/**
 * AI Response Schema — Validators & Type Guards
 *
 * Two validation modes:
 *
 * 1. STRICT (type guards): Fast boolean checks — use when you trust the source.
 *    isValidAIResponseSchema(raw)  → raw is AIResponseSchema
 *
 * 2. DETAILED (ValidationResult): Returns all errors — use for user-facing diagnostics.
 *    validateAIResponseSchema(raw) → { valid, errors[] }
 *
 * These validators are the single source of truth for "what counts as valid".
 * The parser and normalizer both delegate here.
 */

import type {
  AIResponseSchema,
  ProblemCategory,
  RootCause,
  RecommendedSolution,
  ImplementationPlan,
  ImplementationPhase,
  BudgetRange,
  RecommendedTool,
  ExpectedBenefit,
  FollowUpQuestion,
  ToolCost,
} from "./types";
import type { ProviderName, Priority, SolutionType, EffortLevel } from "../types";

/* ── Allowed value sets ──────────────────────────────────────── */

const VALID_PROVIDERS = new Set<ProviderName>([
  "mock", "gemini", "claude", "deepseek", "grok", "openai",
]);

const VALID_PRIORITIES = new Set<Priority>(["Alta", "Media", "Baja"]);

const VALID_CATEGORIES = new Set<ProblemCategory>([
  "ventas", "marketing", "operaciones", "atencion_cliente",
  "finanzas", "tecnologia", "recursos_humanos", "legal", "otro",
]);

const VALID_SOLUTION_TYPES = new Set<SolutionType>([
  "chatbot", "automatizacion", "dashboard", "landing_page", "crm", "otra",
]);

const VALID_EFFORT_LEVELS = new Set<EffortLevel>(["Bajo", "Medio", "Alto"]);

const VALID_TOOL_COSTS = new Set<ToolCost>(["Gratis", "Freemium", "Pago"]);

/* ── Primitive type guards ───────────────────────────────────── */

export function isValidProvider(v: unknown): v is ProviderName {
  return typeof v === "string" && VALID_PROVIDERS.has(v as ProviderName);
}

export function isValidPriority(v: unknown): v is Priority {
  return typeof v === "string" && VALID_PRIORITIES.has(v as Priority);
}

export function isValidProblemCategory(v: unknown): v is ProblemCategory {
  return typeof v === "string" && VALID_CATEGORIES.has(v as ProblemCategory);
}

export function isValidSolutionType(v: unknown): v is SolutionType {
  return typeof v === "string" && VALID_SOLUTION_TYPES.has(v as SolutionType);
}

export function isValidEffortLevel(v: unknown): v is EffortLevel {
  return typeof v === "string" && VALID_EFFORT_LEVELS.has(v as EffortLevel);
}

export function isValidToolCost(v: unknown): v is ToolCost {
  return typeof v === "string" && VALID_TOOL_COSTS.has(v as ToolCost);
}

export function isValidConfidenceScore(v: unknown): v is number {
  return (
    typeof v === "number" &&
    !Number.isNaN(v) &&
    v >= 0 &&
    v <= 100
  );
}

export function isValidISOTimestamp(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const d = new Date(v);
  return !Number.isNaN(d.getTime());
}

export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

/* ── Compound type guards ────────────────────────────────────── */

export function isValidRootCause(v: unknown): v is RootCause {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    isNonEmptyString(o.id) &&
    isNonEmptyString(o.description) &&
    isValidEffortLevel(o.impact)
  );
}

export function isValidBudgetRange(v: unknown): v is BudgetRange {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.min === "number" &&
    typeof o.max === "number" &&
    typeof o.currency === "string"
  );
}

export function isValidImplementationPhase(v: unknown): v is ImplementationPhase {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.phase === "number" &&
    isNonEmptyString(o.title) &&
    isNonEmptyString(o.description) &&
    isNonEmptyString(o.duration) &&
    Array.isArray(o.actions) &&
    Array.isArray(o.deliverables)
  );
}

export function isValidImplementationPlan(v: unknown): v is ImplementationPlan {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    Array.isArray(o.phases) &&
    isNonEmptyString(o.totalDuration) &&
    isValidBudgetRange(o.estimatedBudget)
  );
}

export function isValidRecommendedSolution(v: unknown): v is RecommendedSolution {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    isNonEmptyString(o.title) &&
    isNonEmptyString(o.description) &&
    isValidSolutionType(o.type) &&
    typeof o.estimatedROI === "string" &&
    typeof o.timeToImplement === "string"
  );
}

export function isValidRecommendedTool(v: unknown): v is RecommendedTool {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    isNonEmptyString(o.name) &&
    isNonEmptyString(o.description) &&
    isNonEmptyString(o.category) &&
    isValidToolCost(o.cost)
  );
}

export function isValidExpectedBenefit(v: unknown): v is ExpectedBenefit {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    isNonEmptyString(o.id) &&
    isNonEmptyString(o.title) &&
    isNonEmptyString(o.description) &&
    isNonEmptyString(o.timeframe)
  );
}

export function isValidFollowUpQuestion(v: unknown): v is FollowUpQuestion {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    isNonEmptyString(o.id) &&
    isNonEmptyString(o.question) &&
    isNonEmptyString(o.purpose)
  );
}

/* ── Top-level schema type guard ─────────────────────────────── */

/**
 * Fast type guard — returns true if `raw` satisfies AIResponseSchema.
 * Does NOT deep-validate array items for performance.
 * Use validateAIResponseSchema() when you need full error details.
 */
export function isValidAIResponseSchema(raw: unknown): raw is AIResponseSchema {
  if (!raw || typeof raw !== "object") return false;
  const o = raw as Record<string, unknown>;

  return (
    isValidProvider(o.provider) &&
    isValidISOTimestamp(o.timestamp) &&
    isValidConfidenceScore(o.confidenceScore) &&
    typeof o.summary === "string" &&
    isValidProblemCategory(o.problemCategory) &&
    isValidPriority(o.priority) &&
    Array.isArray(o.rootCauses) &&
    isValidRecommendedSolution(o.recommendedSolution) &&
    isValidImplementationPlan(o.implementationPlan) &&
    Array.isArray(o.recommendedTools) &&
    Array.isArray(o.expectedBenefits) &&
    Array.isArray(o.followUpQuestions)
  );
}

/* ── Detailed validation result ──────────────────────────────── */

export interface ValidationResult {
  valid: boolean;
  /** All errors found — empty when valid === true */
  errors: string[];
  /** Fields that were present but had invalid values */
  invalidFields: string[];
}

/**
 * Detailed validation — collects ALL errors in a single pass.
 * Use when you need user-facing diagnostics or debugging.
 */
export function validateAIResponseSchema(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const invalidFields: string[] = [];

  function addError(field: string, message: string) {
    errors.push(`${field}: ${message}`);
    invalidFields.push(field);
  }

  if (!raw || typeof raw !== "object") {
    return {
      valid: false,
      errors: ["Response is not an object"],
      invalidFields: ["(root)"],
    };
  }

  const o = raw as Record<string, unknown>;

  if (!isValidProvider(o.provider))
    addError("provider", `"${String(o.provider)}" is not a known ProviderName`);

  if (!isValidISOTimestamp(o.timestamp))
    addError("timestamp", "Must be a valid ISO 8601 string");

  if (!isValidConfidenceScore(o.confidenceScore))
    addError("confidenceScore", `Must be a number 0–100, got ${String(o.confidenceScore)}`);

  if (typeof o.summary !== "string")
    addError("summary", "Must be a string");

  if (!isValidProblemCategory(o.problemCategory))
    addError("problemCategory", `"${String(o.problemCategory)}" is not a valid ProblemCategory`);

  if (!isValidPriority(o.priority))
    addError("priority", `"${String(o.priority)}" must be Alta | Media | Baja`);

  if (!Array.isArray(o.rootCauses)) {
    addError("rootCauses", "Must be an array");
  } else {
    o.rootCauses.forEach((item, i) => {
      if (!isValidRootCause(item))
        addError(`rootCauses[${i}]`, "Invalid RootCause shape");
    });
  }

  if (!isValidRecommendedSolution(o.recommendedSolution))
    addError("recommendedSolution", "Missing or invalid RecommendedSolution");

  if (!isValidImplementationPlan(o.implementationPlan))
    addError("implementationPlan", "Missing or invalid ImplementationPlan");

  if (!Array.isArray(o.recommendedTools)) {
    addError("recommendedTools", "Must be an array");
  } else {
    o.recommendedTools.forEach((item, i) => {
      if (!isValidRecommendedTool(item))
        addError(`recommendedTools[${i}]`, "Invalid RecommendedTool shape");
    });
  }

  if (!Array.isArray(o.expectedBenefits)) {
    addError("expectedBenefits", "Must be an array");
  } else {
    o.expectedBenefits.forEach((item, i) => {
      if (!isValidExpectedBenefit(item))
        addError(`expectedBenefits[${i}]`, "Invalid ExpectedBenefit shape");
    });
  }

  if (!Array.isArray(o.followUpQuestions)) {
    addError("followUpQuestions", "Must be an array");
  } else {
    o.followUpQuestions.forEach((item, i) => {
      if (!isValidFollowUpQuestion(item))
        addError(`followUpQuestions[${i}]`, "Invalid FollowUpQuestion shape");
    });
  }

  return { valid: errors.length === 0, errors, invalidFields };
}
