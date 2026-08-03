import type { AIResponseSchema } from "@/lib/ai";

export interface ProposalCategoryInfo {
  category: string;
  investmentText: string;
  complexity: "Baja" | "Media" | "Alta";
  timeToImplement: string;
  solutionTitle: string;
  includes: string[];
}

export function computeEconomicProposal(
  schema?: AIResponseSchema | Record<string, unknown> | null,
): ProposalCategoryInfo {
  const typedSchema = schema as AIResponseSchema | null | undefined;
  const title = typedSchema?.recommendedSolution?.title || "Solución Recomendada con IA";
  const cat = typedSchema?.problemCategory || "";
  const time =
    typedSchema?.recommendedSolution?.timeToImplement ||
    typedSchema?.implementationPlan?.totalDuration ||
    "2 a 3 semanas";

  const lowerTitle = title.toLowerCase();
  const phasesCount = typedSchema?.implementationPlan?.phases?.length || 0;
  const toolsCount = typedSchema?.recommendedTools?.length || 0;

  // 1. Sistema Personalizado
  if (
    cat === "innovacion_escala" ||
    phasesCount >= 5 ||
    toolsCount >= 5 ||
    lowerTitle.includes("personalizado") ||
    lowerTitle.includes("plataforma") ||
    lowerTitle.includes("multi-sucursal") ||
    lowerTitle.includes("erp") ||
    lowerTitle.includes("saas")
  ) {
    return {
      category: "Sistema Personalizado",
      investmentText: "Desde S/ 12,000",
      complexity: "Alta",
      timeToImplement: time || "4 a 6 semanas",
      solutionTitle: title,
      includes: [
        "Diseño & arquitectura a medida",
        "Desarrollo de módulos avanzados",
        "Integración de APIs y agentes IA",
        "Capacitación y soporte extendido",
      ],
    };
  }

  // 2. Gestión Interna del Negocio
  if (
    cat === "gestion_administracion" ||
    lowerTitle.includes("gestion") ||
    lowerTitle.includes("gestión") ||
    lowerTitle.includes("inventario") ||
    lowerTitle.includes("operacio") ||
    lowerTitle.includes("dashboard") ||
    lowerTitle.includes("almacen") ||
    lowerTitle.includes("recursos") ||
    lowerTitle.includes("control")
  ) {
    return {
      category: "Gestión Interna del Negocio",
      investmentText: "S/ 5,000 – S/ 10,000",
      complexity: phasesCount > 3 ? "Alta" : "Media",
      timeToImplement: time || "3 a 4 semanas",
      solutionTitle: title,
      includes: [
        "Módulos de administración interna",
        "Base de datos y reportes en tiempo real",
        "Gestión de roles y permisos",
        "Capacitación operativa al personal",
      ],
    };
  }

  // 3. Ventas y Gestión de Clientes
  if (
    cat === "ventas_atencion" ||
    lowerTitle.includes("venta") ||
    lowerTitle.includes("crm") ||
    lowerTitle.includes("cliente") ||
    lowerTitle.includes("whatsapp") ||
    lowerTitle.includes("prospecto") ||
    lowerTitle.includes("lead") ||
    lowerTitle.includes("cotizad") ||
    lowerTitle.includes("funnel") ||
    lowerTitle.includes("tienda")
  ) {
    return {
      category: "Ventas y Gestión de Clientes",
      investmentText: "S/ 3,000 – S/ 6,000",
      complexity: "Media",
      timeToImplement: time || "2 a 3 semanas",
      solutionTitle: title,
      includes: [
        "Pipeline de ventas y gestión de leads",
        "Integración con WhatsApp y canales",
        "Automatización de respuestas e historial",
        "Capacitación del equipo comercial",
      ],
    };
  }

  // 4. Automatización Básica
  if (
    cat === "procesos_operativos" ||
    lowerTitle.includes("automatiz") ||
    lowerTitle.includes("bot") ||
    lowerTitle.includes("flujo") ||
    lowerTitle.includes("captura") ||
    lowerTitle.includes("notificac") ||
    lowerTitle.includes("formulario")
  ) {
    return {
      category: "Automatización Básica",
      investmentText: "S/ 1,500 – S/ 3,000",
      complexity: "Media",
      timeToImplement: time || "1 a 2 semanas",
      solutionTitle: title,
      includes: [
        "Configuración de flujos automáticos",
        "Conexión con herramientas existentes",
        "Validación y pruebas de funcionamiento",
        "Guía básica de administración",
      ],
    };
  }

  // 5. Presencia Digital (Default)
  return {
    category: "Presencia Digital",
    investmentText: "S/ 900 – S/ 1,800",
    complexity: "Baja",
    timeToImplement: time || "1 a 2 semanas",
    solutionTitle: title,
    includes: [
      "Diseño responsive y moderno",
      "Estructura enfocada en conversión",
      "Formularios e integración de contacto",
      "Despliegue inicial y configuración",
    ],
  };
}
