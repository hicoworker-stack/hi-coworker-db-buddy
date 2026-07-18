/**
 * @/lib/ai — Public barrel export
 *
 * This is the ONLY import path pages should use:
 *
 *   import { aiEngine, AIEngine } from '@/lib/ai';
 *   import type { DiagnosticInput, AIEngineResponse } from '@/lib/ai';
 *
 * Internal modules (gateway, providers/*) are NOT re-exported here intentionally.
 * If a page needs them, that's an architecture smell — route the call through the Engine.
 */

// ── Engine (use this in pages) ────────────────────────────────
export { aiEngine, AIEngine } from "./engine";

// ── Public types ──────────────────────────────────────────────
export type {
  // Input
  DiagnosticInput,
  // Engine API
  AIEngineRequest,
  AIEngineResponse,
  AIRequestType,
  // Analysis output
  DiagnosticAnalysis,
  Recommendation,
  RoadmapPhase,
  Priority,
  SolutionType,
  EffortLevel,
  // Provider metadata
  AIProviderResponse,
  ProviderName,
} from "./types";

// ── Utilities ─────────────────────────────────────────────────
export { aiResultStorageKey } from "./types";
