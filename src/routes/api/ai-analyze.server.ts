/**
 * POST /api/ai-analyze — Gemini AI Analysis Server Route
 *
 * Security contract:
 *   ✅ process.env.GEMINI_API_KEY  — server only, NEVER reaches the client
 *   ❌ VITE_GEMINI_API_KEY         — NEVER used here
 *
 * This is the ONLY file in the entire codebase that knows the API key.
 * The client adapter (providers/gemini.ts) calls this endpoint.
 * The client only ever sees the normalized AIResponseSchema in response.
 *
 * Failure policy:
 *   - Any error (network, parse, timeout) → logs the error server-side
 *   - Always returns a valid JSON body with { schema: AIResponseSchema }
 *   - Never propagates a 500 error that would break the Wizard flow
 */

import { normalizeAIResponse } from "@/lib/ai/schema/normalizer";
import type { AIResponseSchema } from "@/lib/ai/schema/types";
import type { DiagnosticInput } from "@/lib/ai/types";

/* ── Config ───────────────────────────────────────────────────── */

const GEMINI_MODEL = "gemini-1.5-flash-latest";
const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";
/** Hard limit: Gemini 1.5 Flash responds in ~2-8s; 25s gives plenty of margin */
const TIMEOUT_MS = 25_000;

/* ── Gemini REST API types ────────────────────────────────────── */

interface GeminiPart {
  text: string;
}
interface GeminiContent {
  parts: GeminiPart[];
  role?: string;
}
interface GeminiCandidate {
  content: GeminiContent;
  finishReason?: string;
}
interface GeminiApiResponse {
  candidates?: GeminiCandidate[];
  error?: { message: string; code: number };
}
interface GeminiRequestBody {
  contents: { parts: GeminiPart[] }[];
  generationConfig?: {
    responseMimeType?: string;
    temperature?: number;
    maxOutputTokens?: number;
  };
}

/* ── Prompt ───────────────────────────────────────────────────── */

/**
 * Builds a structured prompt that asks Gemini to return the exact
 * AIResponseSchema JSON. Using responseMimeType:"application/json"
 * plus explicit schema in the prompt maximizes output reliability.
 */
function buildPrompt(input: DiagnosticInput): string {
  return `Eres un experto consultor de negocios para Hi COWORKER, plataforma que ayuda a emprendedores y PYMEs de Latinoamérica a resolver sus problemas operativos mediante soluciones tecnológicas prácticas y accesibles.

INFORMACIÓN DEL NEGOCIO A DIAGNOSTICAR:
- Nombre del negocio: ${input.nombre}
- Tipo de organización: ${input.tipoOrganizacion}
- Rubro / sector: ${input.rubro}
- Problema principal: ${input.problema}
- Contexto adicional: ${input.contexto?.trim() || "No especificado"}
- Resumen elaborado por el usuario: ${input.resumen}

TAREA:
Analiza este caso y genera un diagnóstico empresarial completo. Responde ÚNICAMENTE con un objeto JSON válido que siga EXACTAMENTE la estructura indicada. Sin texto adicional, sin markdown, sin explicaciones fuera del JSON.

ESTRUCTURA JSON REQUERIDA:
{
  "summary": "Resumen ejecutivo del diagnóstico en 2-3 oraciones. Describe el problema central, su impacto y la dirección de la solución.",
  "problemCategory": "EXACTAMENTE uno de: ventas | marketing | operaciones | atencion_cliente | finanzas | tecnologia | recursos_humanos | legal | otro",
  "priority": "EXACTAMENTE uno de: Alta | Media | Baja",
  "confidenceScore": 80,
  "rootCauses": [
    {
      "id": "cause-1",
      "description": "Causa raíz específica y concreta (no genérica)",
      "impact": "EXACTAMENTE uno de: Alto | Medio | Bajo"
    },
    {
      "id": "cause-2",
      "description": "Segunda causa raíz",
      "impact": "Alto | Medio | Bajo"
    }
  ],
  "recommendedSolution": {
    "title": "Nombre conciso de la solución principal recomendada",
    "description": "Descripción detallada de la solución. Explica qué es, cómo resuelve el problema y por qué es la mejor opción para este negocio específico.",
    "type": "EXACTAMENTE uno de: chatbot | automatizacion | dashboard | landing_page | crm | otra",
    "estimatedROI": "Estimación concreta del beneficio, ej: +35% en conversiones en los primeros 60 días",
    "timeToImplement": "Tiempo realista de implementación, ej: 3-4 semanas"
  },
  "implementationPlan": {
    "phases": [
      {
        "phase": 1,
        "title": "Nombre de la fase 1",
        "description": "Qué se hace y por qué en esta fase",
        "duration": "Ej: Semana 1-2",
        "actions": [
          "Acción específica y accionable 1",
          "Acción específica y accionable 2",
          "Acción específica y accionable 3"
        ],
        "deliverables": [
          "Entregable concreto al finalizar esta fase 1",
          "Entregable concreto al finalizar esta fase 2"
        ]
      },
      {
        "phase": 2,
        "title": "Nombre de la fase 2",
        "description": "Qué se hace en la segunda fase",
        "duration": "Ej: Semana 3-4",
        "actions": ["Acción 1", "Acción 2"],
        "deliverables": ["Entregable 1"]
      },
      {
        "phase": 3,
        "title": "Nombre de la fase 3",
        "description": "Implementación y lanzamiento",
        "duration": "Ej: Semana 5-6",
        "actions": ["Acción 1", "Acción 2"],
        "deliverables": ["Entregable final"]
      }
    ],
    "totalDuration": "Duración total del proyecto, ej: 6-8 semanas",
    "estimatedBudget": {
      "min": 0,
      "max": 500,
      "currency": "USD"
    }
  },
  "recommendedTools": [
    {
      "name": "Nombre de la herramienta específica",
      "description": "Para qué sirve y cómo ayuda a este negocio en particular",
      "category": "Categoría, ej: CRM | Automatización | Comunicación | E-commerce | Analítica",
      "url": "https://url-real-de-la-herramienta.com",
      "cost": "EXACTAMENTE uno de: Gratis | Freemium | Pago"
    },
    {
      "name": "Segunda herramienta",
      "description": "Descripción",
      "category": "Categoría",
      "url": "https://url.com",
      "cost": "Gratis | Freemium | Pago"
    },
    {
      "name": "Tercera herramienta",
      "description": "Descripción",
      "category": "Categoría",
      "url": "https://url.com",
      "cost": "Gratis | Freemium | Pago"
    }
  ],
  "expectedBenefits": [
    {
      "id": "benefit-1",
      "title": "Nombre del beneficio principal",
      "description": "Descripción de cómo se materializa este beneficio",
      "metric": "Métrica concreta, ej: +40% en ventas recurrentes",
      "timeframe": "Cuándo se espera, ej: En los primeros 30 días"
    },
    {
      "id": "benefit-2",
      "title": "Segundo beneficio",
      "description": "Descripción",
      "timeframe": "Periodo de tiempo"
    },
    {
      "id": "benefit-3",
      "title": "Tercer beneficio",
      "description": "Descripción",
      "timeframe": "Periodo de tiempo"
    }
  ],
  "followUpQuestions": [
    {
      "id": "q-1",
      "question": "Pregunta específica para refinar el diagnóstico",
      "purpose": "Por qué esta información mejoraría el análisis"
    },
    {
      "id": "q-2",
      "question": "Segunda pregunta de seguimiento",
      "purpose": "Propósito de esta pregunta"
    },
    {
      "id": "q-3",
      "question": "Tercera pregunta de seguimiento",
      "purpose": "Propósito de esta pregunta"
    }
  ]
}

REGLAS CRÍTICAS:
1. Responde SOLO con el JSON. Cero texto fuera del objeto JSON.
2. Usa español latinoamericano natural y profesional.
3. Sé específico al negocio descrito — evita respuestas genéricas.
4. Las herramientas deben ser reales y tener URLs reales.
5. El presupuesto debe ser realista para una PYME latinoamericana.
6. El confidenceScore debe reflejar qué tan específico y completo fue el análisis (0-100).`;
}

/* ── Gemini API caller ────────────────────────────────────────── */

/**
 * Makes the HTTP request to the Gemini API with a timeout guard.
 * Returns the raw text content from Gemini's first candidate.
 */
async function callGeminiREST(apiKey: string, prompt: string): Promise<string> {
  const url = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const body: GeminiRequestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      // Tells Gemini to return valid JSON (prevents markdown wrapping in most cases)
      responseMimeType: "application/json",
      temperature: 0.4, // Lower = more deterministic / structured
      maxOutputTokens: 2_048,
    },
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }

  const responseText = await response.text();

  if (!response.ok) {
    // Parse Gemini's error JSON if possible for better error messages
    try {
      const errJson = JSON.parse(responseText) as GeminiApiResponse;
      throw new Error(
        `Gemini ${response.status}: ${errJson.error?.message ?? responseText.slice(0, 200)}`,
      );
    } catch {
      throw new Error(`Gemini HTTP ${response.status}: ${responseText.slice(0, 200)}`);
    }
  }

  const data = JSON.parse(responseText) as GeminiApiResponse;
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    const reason = data?.candidates?.[0]?.finishReason ?? "unknown";
    throw new Error(`Gemini returned empty response (finishReason: ${reason})`);
  }

  return text;
}

/* ── JSON extractor ───────────────────────────────────────────── */

/**
 * Extracts and parses JSON from Gemini's text response.
 * Handles edge cases where JSON may be wrapped in markdown code blocks.
 */
function extractJSON(raw: string): unknown {
  // Attempt 1: direct parse (works when responseMimeType:"application/json" is honored)
  try {
    return JSON.parse(raw);
  } catch {
    // noop — try stripping markdown
  }

  // Attempt 2: strip ```json ... ``` or ``` ... ``` wrappers
  const stripped = raw
    .replace(/^```(?:json)?\s*/im, "")
    .replace(/```\s*$/im, "")
    .trim();

  try {
    return JSON.parse(stripped);
  } catch {
    // noop — try extracting the first { ... } block
  }

  // Attempt 3: find the first balanced { ... } block in the response
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(raw.slice(start, end + 1));
    } catch {
      // noop
    }
  }

  throw new Error("Could not extract valid JSON from Gemini response");
}

/* ── Fallback schema builder ─────────────────────────────────── */

function buildFallbackSchema(reason: string): AIResponseSchema {
  return normalizeAIResponse({
    provider: "gemini",
    timestamp: new Date().toISOString(),
    confidenceScore: 0,
    summary:
      "El análisis inteligente no pudo completarse en este momento. " +
      "Tu diagnóstico fue guardado y puedes intentarlo nuevamente.",
    problemCategory: "otro",
    priority: "Media",
    rootCauses: [
      {
        id: "fallback-1",
        description: `Análisis pendiente (${reason.slice(0, 80)})`,
        impact: "Medio",
      },
    ],
  });
}

/* ══════════════════════════════════════════════════════════════════
   POST handler — The only entry point
   ══════════════════════════════════════════════════════════════════ */

export async function POST(request: Request): Promise<Response> {
  const startMs = Date.now();

  const jsonResponse = (body: object, status = 200): Response =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  /* ── 1. API key guard (server-side only) ── */
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("[ai-analyze] ⛔ GEMINI_API_KEY is not set in the environment");
    // Return a fallback so the Wizard flow never breaks
    return jsonResponse({
      schema: buildFallbackSchema("GEMINI_API_KEY not configured"),
      durationMs: Date.now() - startMs,
      error: "GEMINI_API_KEY not configured on server",
    });
  }

  /* ── 2. Parse request body ── */
  let input: DiagnosticInput;
  try {
    const body = (await request.json()) as { payload?: DiagnosticInput };
    if (!body?.payload?.problema) {
      return jsonResponse({ error: "Missing payload.problema" }, 400);
    }
    input = body.payload;
  } catch {
    return jsonResponse({ error: "Invalid request body — expected JSON" }, 400);
  }

  /* ── 3. Build prompt ── */
  const prompt = buildPrompt(input);

  /* ── 4. Call Gemini API ── */
  let rawText: string;
  try {
    rawText = await callGeminiREST(apiKey, prompt);
  } catch (err) {
    const msg = (err as Error)?.message ?? String(err);
    console.error("[ai-analyze] ❌ Gemini API call failed:", msg);
    // Graceful fallback — log but never crash the Wizard
    return jsonResponse({
      schema: buildFallbackSchema(msg),
      durationMs: Date.now() - startMs,
      error: msg,
    });
  }

  /* ── 5. Parse Gemini's JSON response ── */
  let parsed: unknown;
  try {
    parsed = extractJSON(rawText);
  } catch {
    console.error(
      "[ai-analyze] ❌ JSON extraction failed. Raw (first 400 chars):",
      rawText.slice(0, 400),
    );
    // Normalizer will fill in all missing/invalid fields
    parsed = { summary: rawText.slice(0, 500) };
  }

  /* ── 6. Normalize → guaranteed-valid AIResponseSchema ── */
  //    The normalizer never throws. Any missing or invalid field from
  //    Gemini is silently replaced with a safe typed default.
  const schema: AIResponseSchema = normalizeAIResponse({
    ...(parsed as object),
    provider: "gemini", // Always stamp the correct provider
    timestamp: new Date().toISOString(),
  });

  /* ── 7. Logging (dev only) ── */
  if (process.env.NODE_ENV !== "production") {
    const durationMs = Date.now() - startMs;
    console.info(
      `[ai-analyze] ✅ Completed — provider:gemini confidence:${schema.confidenceScore} duration:${durationMs}ms`,
    );
  }

  /* ── 8. Return the schema ── */
  return jsonResponse({
    schema,
    durationMs: Date.now() - startMs,
  });
}
