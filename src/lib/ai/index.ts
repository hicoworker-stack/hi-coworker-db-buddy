/**
 * @/lib/ai — Public barrel export
 *
 * This is the ONLY import path pages and components should use:
 *
 *   import { aiEngine } from '@/lib/ai';
 *   import type { AIResponseSchema, DiagnosticInput } from '@/lib/ai';
 *
 * Internal modules (gateway, providers/*, schema/*) are intentionally
 * NOT re-exported here. If a page tries to import them directly, that
 * is an architecture violation — route everything through the Engine.
 */

// ── Engine (use this in pages) ─────────────────────────────────
export { aiEngine, AIEngine } from "./engine";

// ── Engine request/response types ──────────────────────────────
export type {
  DiagnosticInput,
  AIEngineRequest,
  AIEngineResponse,
  AIRequestType,
  AIProviderResponse,
  ProviderName,
  Priority,
  SolutionType,
  EffortLevel,
} from "./types";

// ── Canonical AI Response Schema ───────────────────────────────
// Pages import these types to consume AI results.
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
  SafeParseResult,
  ValidationResult,
} from "./schema";

export {
  // Labels
  PROBLEM_CATEGORY_LABELS,
  // Factories
  createDefaultSchema,
  createPendingSchema,
  // Validators
  isValidAIResponseSchema,
  validateAIResponseSchema,
  // Normalizer
  normalizeAIResponse,
  // Parser
  ParseError,
  parseAIResponse,
  safeParseAIResponse,
  safeParseAIResponseFromJSON,
} from "./schema";

// ── Session storage helper ─────────────────────────────────────
export { aiResultStorageKey } from "./types";
