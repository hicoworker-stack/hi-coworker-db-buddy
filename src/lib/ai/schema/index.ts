/**
 * @/lib/ai/schema — Public barrel
 *
 * Import everything AI-schema-related from this path:
 *
 *   import type { AIResponseSchema, RootCause } from '@/lib/ai/schema';
 *   import { normalizeAIResponse, parseAIResponse } from '@/lib/ai/schema';
 *
 * For pages: prefer importing from '@/lib/ai' (the top-level barrel)
 * which re-exports all of the below.
 */

// ── Schema types ───────────────────────────────────────────────
export type {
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
  // Demo focus types
  DemoFocus,
  DemoCapability,
  DemoInterfaceType,
  // Re-exported primitive types
  ProviderName,
  Priority,
  SolutionType,
  EffortLevel,
} from "./types";

export { PROBLEM_CATEGORY_LABELS } from "./types";

// ── Defaults & factories ───────────────────────────────────────
export {
  createDefaultSchema,
  createPendingSchema,
  DEFAULT_BUDGET_RANGE,
  DEFAULT_IMPLEMENTATION_PLAN,
  DEFAULT_RECOMMENDED_SOLUTION,
  DEFAULT_DEMO_FOCUS,
} from "./defaults";

// ── Validators & type guards ───────────────────────────────────
export type { ValidationResult } from "./validators";
export {
  isValidAIResponseSchema,
  validateAIResponseSchema,
  isValidProvider,
  isValidPriority,
  isValidProblemCategory,
  isValidSolutionType,
  isValidEffortLevel,
  isValidConfidenceScore,
  isValidISOTimestamp,
  isNonEmptyString,
  isValidRootCause,
  isValidRecommendedSolution,
  isValidRecommendedTool,
  isValidExpectedBenefit,
  isValidFollowUpQuestion,
} from "./validators";

// ── Normalizer ─────────────────────────────────────────────────
export { normalizeAIResponse } from "./normalizer";

// ── Parser ─────────────────────────────────────────────────────
export type { SafeParseResult } from "./parser";
export {
  ParseError,
  parseAIResponse,
  safeParseAIResponse,
  parseAIResponseFromJSON,
  safeParseAIResponseFromJSON,
} from "./parser";
