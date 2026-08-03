/**
 * AI Engine — Core Types
 *
 * Primitive types used across the AI module.
 * The canonical analysis contract lives in schema/types.ts.
 *
 * Adding a new provider ONLY requires:
 *   1. Adding its name to `ProviderName`
 *   2. Creating an adapter in providers/<name>.ts
 *   3. Registering it in providers/index.ts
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

/* ── Analysis output ──────────────────────────────────────────── */

// Primitive types kept here so schema/types.ts can import them without cycles.
export type Priority = "Alta" | "Media" | "Baja";

export type SolutionType =
  "chatbot" | "automatizacion" | "dashboard" | "landing_page" | "crm" | "otra";

export type EffortLevel = "Bajo" | "Medio" | "Alto";

/**
 * @deprecated Use AIResponseSchema from '@/lib/ai/schema' instead.
 * Kept temporarily as a compatibility alias while the migration completes.
 */
export type DiagnosticAnalysis = import("./schema/types").AIResponseSchema;

/* ── Provider contract ───────────────────────────────────────── */

/** All supported provider identifiers.
 *  Add the name here when implementing a new adapter. */
export type ProviderName = "mock" | "gemini" | "claude" | "deepseek" | "grok" | "openai";

/** Response envelope returned by every provider adapter. */
export interface AIProviderResponse {
  status: "success" | "error";
  provider: ProviderName;
  /** The canonical AI Response Schema — the official platform contract */
  schema: import("./schema/types").AIResponseSchema;
  /** Wall-clock time in milliseconds for the provider call */
  durationMs: number;
  /** Populated only when status === 'error' */
  error?: string;
  /** Optional input snapshot stored with the diagnostic result */
  inputPayload?: DiagnosticInput;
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
