/**
 * AI Engine — Type Definitions
 *
 * This file is the single source of truth for all AI-related contracts.
 * Adding a new provider ONLY requires:
 *   1. Adding its name to `ProviderName`
 *   2. Creating an adapter class that implements `AIProvider`
 *   3. Registering it in `providers/index.ts`
 *
 * The Wizard, Engine, Gateway, and Results page NEVER change.
 */

/* ── Input contract ──────────────────────────────────────────── */

/** All data the Wizard collects — passed verbatim to the AI Engine. */
export interface DiagnosticInput {
  /** Business name (Step 1) */
  nombre: string;
  /** Organization type (Step 2) */
  tipoOrganizacion: string;
  /** Industry / sector (Step 3) */
  rubro: string;
  /** Main problem description (Step 4) */
  problema: string;
  /** Optional additional context (Step 5) */
  contexto: string;
  /** Editable summary (Step 6) */
  resumen: string;
  /** Supabase `problemas.id` assigned after saving — used for linking results */
  problemId?: string;
}

/* ── Analysis output ─────────────────────────────────────────── */

export type Priority = "Alta" | "Media" | "Baja";

export type SolutionType =
  | "chatbot"
  | "automatizacion"
  | "dashboard"
  | "landing_page"
  | "crm"
  | "otra";

export type EffortLevel = "Bajo" | "Medio" | "Alto";

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  type: SolutionType;
  effort: EffortLevel;
  impact: EffortLevel;
}

export interface RoadmapPhase {
  phase: number;
  title: string;
  description: string;
  duration: string;
  actions: string[];
}

/** Structured analysis returned by any provider. */
export interface DiagnosticAnalysis {
  /** One-paragraph diagnosis summary */
  summary: string;
  /** Urgency level assigned by the AI */
  priority: Priority;
  /** Root cause identified */
  mainCause: string;
  /** Ordered list of actionable recommendations */
  recommendations: Recommendation[];
  /** Step-by-step implementation roadmap */
  roadmap: RoadmapPhase[];
}

/* ── Provider contract ───────────────────────────────────────── */

/** All supported provider identifiers.
 *  Add the name here when implementing a new adapter. */
export type ProviderName =
  | "mock"
  | "gemini"
  | "claude"
  | "deepseek"
  | "grok"
  | "openai";

/** Response envelope returned by every provider adapter. */
export interface AIProviderResponse {
  status: "success" | "error";
  provider: ProviderName;
  analysis: DiagnosticAnalysis;
  /** Wall-clock time in milliseconds for the provider call */
  durationMs: number;
  /** Populated only when status === 'error' */
  error?: string;
}

/**
 * Contract every AI provider adapter MUST implement.
 * Create a class that implements this interface, then register it
 * in `providers/index.ts`. Nothing else needs to change.
 */
export interface AIProvider {
  readonly name: ProviderName;
  analyze(input: DiagnosticInput): Promise<AIProviderResponse>;
}

/* ── Gateway config ─────────────────────────────────────────── */

export interface GatewayConfig {
  /** Which provider to use. Defaults to the VITE_AI_PROVIDER env var, or 'mock'. */
  provider?: ProviderName;
  /** Request timeout in milliseconds. Default: 30_000 */
  timeoutMs?: number;
}

/* ── Engine public API ──────────────────────────────────────── */

/** Only 'diagnostic' for now; extend the union to add new request types. */
export type AIRequestType = "diagnostic";

export interface AIEngineRequest {
  type: AIRequestType;
  payload: DiagnosticInput;
}

export interface AIEngineResponse {
  success: boolean;
  /** Present when success === true */
  result?: AIProviderResponse;
  /** Present when success === false */
  error?: string;
}

/* ── Session storage key helper ─────────────────────────────── */

/** Generates the sessionStorage key used to pass AI results to the results page. */
export function aiResultStorageKey(problemId: string): string {
  return `hi-coworker:ai-result:${problemId}`;
}
