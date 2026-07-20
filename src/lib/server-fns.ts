import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI } from "@google/genai";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { normalizeAIResponse } from "@/lib/ai/schema/normalizer";
import type { DiagnosticInput } from "@/lib/ai/types";

function resolveGeminiApiKey() {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.VITE_GEMINI_API_KEY,
    typeof import.meta !== "undefined" ? import.meta.env?.VITE_GEMINI_API_KEY : undefined,
  ];

  return candidates.find((value): value is string => Boolean(value && String(value).trim())) || "";
}

// Setup Gemini client
const ai = new GoogleGenAI({
  apiKey: resolveGeminiApiKey(),
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

/**
 * Server function to call Gemini API, analyze the business diagnostics, and update the problems table
 */
export const aiAnalyzeFn = createServerFn({ method: "POST" })
  .validator((data: { payload: DiagnosticInput }) => data)
  .handler(async ({ data }) => {
    const { payload } = data;
    const startMs = Date.now();

    const geminiApiKey = resolveGeminiApiKey();

    if (!geminiApiKey) {
      console.warn(
        "[aiAnalyzeFn] No Gemini API key is configured. Set GEMINI_API_KEY or VITE_GEMINI_API_KEY.",
      );
      return {
        error: "No Gemini API key is configured. Set GEMINI_API_KEY or VITE_GEMINI_API_KEY.",
        schema: null,
        durationMs: 0,
      };
    }

    try {
      // 1. Construct prompt
      const prompt = `
Analiza el siguiente problema de negocio y genera un diagnóstico profesional estructurado en formato JSON.

Datos de la Empresa:
- Nombre: ${payload.nombre}
- Sector: ${payload.tipoOrganizacion} · ${payload.rubro}
- Problema central: ${payload.problema}
- Objetivo deseado: ${payload.resumen}

Genera un JSON válido que cumpla exactamente con la estructura de AIResponseSchema:
{
  "confidenceScore": (número del 0 al 100 indicando tu confianza en el análisis),
  "summary": "(Resumen ejecutivo de 1 a 3 frases del diagnóstico)",
  "problemCategory": "(Debe ser uno de: 'ventas', 'marketing', 'operaciones', 'atencion_cliente', 'finanzas', 'tecnologia', 'recursos_humanos', 'legal', 'otro')",
  "priority": "(Debe ser uno de: 'Alta', 'Media', 'Baja')",
  "rootCauses": [
    { "id": "causa-1", "description": "(Causa raíz no técnica)", "impact": "(Impacto: 'Alto', 'Medio', 'Bajo')" }
  ],
  "recommendedSolution": {
    "title": "(Título de la solución principal)",
    "description": "(Descripción detallada de la solución recomendada)",
    "type": "(Tipo: 'software', 'proceso', 'capacitacion', 'marketing', 'otra')",
    "estimatedROI": "(Retorno de inversión estimado en lenguaje claro, ej: '+20% eficiencia en 60 días')",
    "timeToImplement": "(Tiempo estimado de implementación, ej: '3-4 semanas')"
  },
  "implementationPlan": {
    "phases": [
      {
        "phase": 1,
        "title": "(Título de la fase 1)",
        "description": "(Descripción de la fase 1)",
        "duration": "(Duración, ej: 'Semana 1-2')",
        "actions": ["(Acción específica 1)", "(Acción específica 2)"],
        "deliverables": ["(Entregable medible al final de esta fase)"]
      }
    ],
    "totalDuration": "(Duración total, ej: '4-6 semanas')",
    "estimatedBudget": {
      "min": (Presupuesto mínimo, número),
      "max": (Presupuesto máximo, número),
      "currency": "USD"
    }
  },
  "recommendedTools": [
    {
      "name": "(Nombre de herramienta real disponible en el mercado)",
      "description": "(Para qué sirve y por qué se recomienda)",
      "category": "(Categoría, ej: 'CRM', 'Automatización')",
      "cost": "(Costo: 'Gratis', 'Freemium', 'Pago')"
    }
  ],
  "expectedBenefits": [
    {
      "id": "beneficio-1",
      "title": "(Título del beneficio)",
      "description": "(Detalle del beneficio esperado)",
      "metric": "(Métrica opcional, ej: '+25% en retención')",
      "timeframe": "(Cuándo se espera el beneficio, ej: '30 días')"
    }
  ],
  "followUpQuestions": [
    {
      "id": "pregunta-1",
      "question": "(Pregunta que mejoraría la precisión del diagnóstico)",
      "purpose": "(Por qué importa esta pregunta)"
    }
  ]
}

Responde ÚNICAMENTE con el objeto JSON válido. No incluyas explicaciones previas ni posteriores, ni bloques markdown de código (como \`\`\`json). Solo el JSON plano.
`;

      // 2. Query Gemini
      const response = await ai.models.generateContent({
        model: "gemini-flash-latest",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const responseText = response.text || "";
      let parsedSchema: Record<string, unknown>;
      try {
        parsedSchema = JSON.parse(responseText) as Record<string, unknown>;
      } catch (e) {
        console.error("[aiAnalyzeFn] Failed to parse JSON from Gemini response:", responseText, e);
        throw new Error("No se pudo parsear el análisis de la IA.");
      }

      // Normalize response
      const normalized = normalizeAIResponse({
        ...parsedSchema,
        provider: "gemini",
      });

      const durationMs = Date.now() - startMs;

      // 3. Update problemas table
      if (payload.problemId) {
        const { error: updateError } = await supabaseAdmin
          .from("problemas")
          .update({
            resumen_ia: normalized.summary,
            hoja_de_ruta_ia: JSON.stringify(normalized),
            categoria: normalized.problemCategory,
            estado: "completado",
            completado_en: new Date().toISOString(),
          })
          .eq("id", payload.problemId);

        if (updateError) {
          console.warn(
            "[aiAnalyzeFn] Database update from server skipped (expected if no service role key is available). " +
              "The client-side wizard will perform this update using the authenticated user session. Details:",
            updateError.message,
          );
        }
      }

      return {
        schema: normalized,
        durationMs,
      };
    } catch (error) {
      console.error("[aiAnalyzeFn] Error in analysis:", error);
      return {
        error: error instanceof Error ? error.message : String(error),
        schema: null,
        durationMs: Date.now() - startMs,
      };
    }
  });

/**
 * Server function to safely submit the diagnostic data:
 * 1. Upserts the user's profile in "perfiles" table
 * 2. Inserts the problem in "problemas" table
 *
 * Uses supabaseAdmin (service_role) if available to bypass RLS policies and function execute permissions completely,
 * preventing any database-level RLS violations or permission errors for the user.
 */
export const submitDiagnosticFn = createServerFn({ method: "POST" })
  .validator(
    (data: {
      userId: string;
      nombreCompleto: string;
      nombreEmpresa: string;
      sector: string;
      descripcionOriginal: string;
      titulo: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const hasRealServiceRole =
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY !== "your-service-role-key" &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-");

    console.log(
      `[submitDiagnosticFn] Submitting for user ${data.userId}. Has real service role: ${hasRealServiceRole}`,
    );

    if (!hasRealServiceRole) {
      console.log(
        "[submitDiagnosticFn] No real service role key available on server. Delegating to client-side fallback.",
      );
      return {
        success: false,
        error: "No real service role key available on server.",
      };
    }

    try {
      // Since we have a real service role key, we can safely perform operations bypassing RLS
      // 1. Check if profile exists
      const { data: existingProfile, error: selectError } = await supabaseAdmin
        .from("perfiles")
        .select("id")
        .eq("id", data.userId)
        .maybeSingle();

      if (selectError) {
        console.warn("[submitDiagnosticFn] Error checking profile existence:", selectError);
      }

      if (existingProfile) {
        console.log("[submitDiagnosticFn] Profile exists, updating details...");
        const { error: updateError } = await supabaseAdmin
          .from("perfiles")
          .update({
            nombre_empresa: data.nombreEmpresa,
            sector: data.sector,
          })
          .eq("id", data.userId);

        if (updateError) {
          console.error("[submitDiagnosticFn] Error updating profile:", updateError);
          throw updateError;
        }
      } else {
        console.log("[submitDiagnosticFn] Profile does not exist, creating profile...");
        const { error: insertError } = await supabaseAdmin.from("perfiles").insert({
          id: data.userId,
          nombre_completo: data.nombreCompleto || "Usuario",
          nombre_empresa: data.nombreEmpresa,
          sector: data.sector,
        });

        if (insertError) {
          console.error("[submitDiagnosticFn] Error inserting profile:", insertError);
          throw insertError;
        }
      }

      // 2. Insert problem
      const { data: insertedData, error: problemError } = await supabaseAdmin
        .from("problemas")
        .insert({
          empresa_id: data.userId,
          descripcion_original: data.descripcionOriginal,
          titulo: data.titulo,
          estado: "en_progreso",
        })
        .select("id")
        .single();

      if (problemError) {
        console.error("[submitDiagnosticFn] Error inserting problem:", problemError);
        throw new Error(problemError.message || "Error al insertar el problema.");
      }

      console.log("[submitDiagnosticFn] Problem inserted successfully:", insertedData);
      return {
        success: true,
        problemId: insertedData.id,
      };
    } catch (err) {
      console.error("[submitDiagnosticFn] Critical error:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });
