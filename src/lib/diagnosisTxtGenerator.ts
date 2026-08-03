import type { AIResponseSchema } from "@/lib/ai/schema/types";
import { computeEconomicProposal } from "@/lib/economicProposal";

export interface DiagnosisTxtMeta {
  empresaNombre?: string;
  fecha?: string;
  problemaPrincipal?: string;
  resumenEjecutivo?: string;
  solucionTitulo?: string;
  solucionDescripcion?: string;
}

/**
 * Generates a clean, human-readable plain text (TXT) summary of an AI Diagnosis.
 * Does NOT contain raw JSON, code, or internal technical tags.
 */
export function generateDiagnosisTxt(
  schema: AIResponseSchema | Record<string, unknown> | null | undefined,
  meta?: DiagnosisTxtMeta,
): string {
  const empresa =
    meta?.empresaNombre ||
    ((schema as Record<string, unknown>)?.empresaNombre as string) ||
    "Empresa MYPE";
  const rawDate =
    meta?.fecha ||
    ((schema as Record<string, unknown>)?.timestamp as string) ||
    new Date().toISOString();

  let formattedDate = rawDate;
  try {
    formattedDate = new Date(rawDate).toLocaleDateString("es-PE", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    formattedDate = new Date().toLocaleDateString("es-PE");
  }

  const problema =
    meta?.problemaPrincipal ||
    ((schema as Record<string, unknown>)?.descripcion_original as string) ||
    ((schema as Record<string, unknown>)?.problemaPrincipal as string) ||
    schema?.summary ||
    "Diagnóstico estratégico de procesos y tecnología.";

  const resumen =
    meta?.resumenEjecutivo ||
    schema?.summary ||
    "Diagnóstico generado para evaluación e implementación tecnológica.";

  const recSol = schema?.recommendedSolution as
    | { title?: string; description?: string; estimatedTimeline?: string; keyFeatures?: string[] }
    | undefined;

  const solucionTitulo =
    meta?.solucionTitulo || recSol?.title || "Solución Tecnológica e Integración con IA";

  const solucionDesc =
    meta?.solucionDescripcion ||
    recSol?.description ||
    "Propuesta de transformación digital y automatización de procesos clave.";

  const lines: string[] = [];

  lines.push("===============================================================================");
  lines.push("                    RESUMEN DE DIAGNÓSTICO ESTRATÉGICO IA                      ");
  lines.push("                                Hi COWORKER                                    ");
  lines.push("===============================================================================\n");

  lines.push(`EMPRESA / NEGOCIO: ${empresa}`);
  lines.push(`FECHA DE PUBLICACIÓN: ${formattedDate}`);
  lines.push(`CATEGORÍA DEL PROBLEMA: ${schema?.problemCategory || "Transformación Digital"}`);
  lines.push(`NIVEL DE PRIORIDAD: ${schema?.priority || "Alta"}\n`);

  lines.push("-------------------------------------------------------------------------------");
  lines.push("1. PROBLEMA PRINCIPAL");
  lines.push("-------------------------------------------------------------------------------");
  lines.push(`${problema}\n`);

  lines.push("-------------------------------------------------------------------------------");
  lines.push("2. RESUMEN EJECUTIVO");
  lines.push("-------------------------------------------------------------------------------");
  lines.push(`${resumen}\n`);

  lines.push("-------------------------------------------------------------------------------");
  lines.push("3. OBJETIVOS ESTRATÉGICOS");
  lines.push("-------------------------------------------------------------------------------");
  if (schema?.rootCauses && Array.isArray(schema.rootCauses) && schema.rootCauses.length > 0) {
    schema.rootCauses.forEach((rc: { title?: string; description?: string }, idx: number) => {
      lines.push(
        `- Objetivo ${idx + 1}: ${rc.title || rc.description || "Resolver ineficiencias operativas"}`,
      );
    });
  } else {
    lines.push("- Digitalizar y automatizar la gestión operativa principal.");
    lines.push("- Optimizar tiempos de respuesta y atención a clientes.");
    lines.push("- Escalar la capacidad comercial mediante soluciones de software inteligentes.");
  }
  lines.push("");

  lines.push("-------------------------------------------------------------------------------");
  lines.push("4. SOLUCIÓN PROPUESTA");
  lines.push("-------------------------------------------------------------------------------");
  lines.push(`Título: ${solucionTitulo}`);
  lines.push(`Descripción: ${solucionDesc}`);
  if (recSol?.estimatedTimeline) {
    lines.push(`Tiempo Estimado: ${recSol.estimatedTimeline}`);
  }
  lines.push("");

  lines.push("-------------------------------------------------------------------------------");
  lines.push("5. FUNCIONALIDADES RECOMENDADAS");
  lines.push("-------------------------------------------------------------------------------");
  if (recSol?.keyFeatures && Array.isArray(recSol.keyFeatures) && recSol.keyFeatures.length > 0) {
    recSol.keyFeatures.forEach((feat: string, idx: number) => {
      lines.push(`${idx + 1}. ${feat}`);
    });
  } else {
    lines.push("1. Panel interactivo de gestión y monitoreo.");
    lines.push("2. Automatización de flujos de trabajo repetitivos.");
    lines.push("3. Asistente inteligente para atención y soporte.");
    lines.push("4. Generación automática de reportes de gestión.");
  }
  lines.push("");

  lines.push("-------------------------------------------------------------------------------");
  lines.push("6. BENEFICIOS ESPERADOS");
  lines.push("-------------------------------------------------------------------------------");
  if (
    schema?.expectedBenefits &&
    Array.isArray(schema.expectedBenefits) &&
    schema.expectedBenefits.length > 0
  ) {
    schema.expectedBenefits.forEach(
      (b: { title?: string; metric?: string; description?: string }) => {
        lines.push(`- ${b.title || b.metric || "Impacto"}: ${b.description || ""}`);
      },
    );
  } else {
    lines.push("- Reducción de costos operativos y optimización de recursos.");
    lines.push("- Incremento en la productividad del equipo de trabajo.");
    lines.push("- Mayor visibilidad y control de indicadores clave del negocio.");
  }
  lines.push("");

  lines.push("-------------------------------------------------------------------------------");
  lines.push("7. INVERSIÓN ESTIMADA (PROPUESTA ECONÓMICA IA)");
  lines.push("-------------------------------------------------------------------------------");
  try {
    const proposal = computeEconomicProposal(schema as AIResponseSchema | null);
    lines.push(`Categoría: ${proposal.category}`);
    lines.push(`Solución Recomendada: ${proposal.solutionTitle}`);
    lines.push(`Complejidad: ${proposal.complexity}`);
    lines.push(`Tiempo Estimado de Implementación: ${proposal.timeToImplement}`);
    lines.push(`Inversión Estimada: ${proposal.investmentText}`);
    lines.push("Incluye:");
    proposal.includes.forEach((item) => {
      lines.push(`  ✓ ${item}`);
    });
    lines.push(
      "Nota: Estimación inicial basada en el diagnóstico realizado por la IA. El alcance final se ajustará según requerimientos específicos.",
    );
  } catch {
    lines.push("Inversión preliminar sujeta a evaluación técnica previa.");
  }
  lines.push("");

  lines.push("-------------------------------------------------------------------------------");
  lines.push("8. OBSERVACIONES RELEVANTES");
  lines.push("-------------------------------------------------------------------------------");
  lines.push(
    "- Diagnóstico listo para ser evaluado por la red de consultores e ingenieros de HiCOWORKER.",
  );
  lines.push(
    "- Se recomienda reunión de alineamiento para definir alcance técnico del desarrollo.",
  );
  lines.push("- Arquitectura diseñada para escalabilidad, alta disponibilidad y seguridad.");
  lines.push("");

  lines.push("===============================================================================");
  lines.push("              Documento oficial generado por HiCOWORKER IA Platform            ");
  lines.push("===============================================================================");

  return lines.join("\n");
}

export function saveDiagnosisTxtToStorage(key: string, content: string) {
  try {
    if (!key || !content) return;
    localStorage.setItem(`hicoworker_txt_${key}`, content);

    const storedStr = localStorage.getItem("hicoworker_all_diagnostics_txt") || "{}";
    const map = JSON.parse(storedStr);
    map[key] = content;
    localStorage.setItem("hicoworker_all_diagnostics_txt", JSON.stringify(map));
  } catch (err) {
    console.warn("Could not store TXT diagnosis content:", err);
  }
}

export function getDiagnosisTxtFromStorage(key: string): string | null {
  try {
    if (!key) return null;
    const item = localStorage.getItem(`hicoworker_txt_${key}`);
    if (item) return item;

    const storedStr = localStorage.getItem("hicoworker_all_diagnostics_txt") || "{}";
    const map = JSON.parse(storedStr);
    if (map[key]) return map[key];
  } catch (err) {
    console.warn("Could not read TXT diagnosis content:", err);
  }
  return null;
}

export function downloadTxtFile(filename: string, text: string) {
  const element = document.createElement("a");
  const file = new Blob([text], { type: "text/plain;charset=utf-8" });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
