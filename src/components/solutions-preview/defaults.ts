import type { DemoPreviewConfig, DemoType, SolutionPreviewInput } from "./types";

export function getDefaultDemoConfig(
  input: SolutionPreviewInput,
  requestedType?: DemoType,
): DemoPreviewConfig {
  const type: DemoType =
    requestedType ||
    inferDemoType(input.solutionType, input.solutionTitle, input.solutionDescription);
  const title = input.solutionTitle || "Solución Personalizada";
  const desc =
    input.solutionDescription ||
    "Demostración interactiva de la solución recomendada para tu negocio.";

  switch (type) {
    case "chatbot":
      return {
        tipo_demo: "chatbot",
        titulo: `Asistente Virtual IA — ${title}`,
        descripcion: desc,
        colores: {
          primario: "#3b82f6",
          secundario: "#10b981",
          fondo: "slate",
        },
        bloques: [
          {
            id: "b-1",
            titulo: "Hola 👋",
            contenido: `¡Bienvenido! Soy el asistente virtual configurado para ${input.businessSector || "tu empresa"}. ¿En qué puedo ayudarte hoy?`,
          },
          {
            id: "b-2",
            titulo: "Consulta Frecuente",
            contenido:
              "Puedo ayudarte a cotizar servicios, agendar citas o resolver dudas de soporte en tiempo real 24/7.",
          },
          {
            id: "b-3",
            titulo: "Captura de Leads",
            contenido:
              "Déjame tus datos de contacto y un especialista te llamará en menos de 15 minutos.",
          },
        ],
        textos_ejemplo: [
          "¿Cuáles son sus precios y planes?",
          "Quiero agendar una asesoría",
          "¿Cómo funciona la integración?",
        ],
      };

    case "landing_page":
      return {
        tipo_demo: "landing_page",
        titulo: `Portal Digital — ${title}`,
        descripcion: desc,
        colores: {
          primario: "#6366f1",
          secundario: "#ec4899",
          fondo: "dark",
        },
        bloques: [
          {
            id: "b-1",
            titulo: "Transforma tu Operación hoy mismo",
            subtitulo: "Solución integral automatizada para tu sector",
            contenido:
              "Optimiza procesos, automatiza tareas repetitivas y aumenta la satisfacción de tus clientes.",
            icono: "zap",
          },
          {
            id: "b-2",
            titulo: "Integración Directa con tus Sistemas",
            subtitulo: "Sin fricción ni código complejo",
            contenido: "Conecta tus flujos en minutos y obtén reportes analíticos automatizados.",
            icono: "shield",
          },
          {
            id: "b-3",
            titulo: "Atención Inmediata 24/7",
            subtitulo: "Respuesta en segundos",
            contenido:
              "Garantiza un tiempo de respuesta de 0 segundos para cada solicitud recibida.",
            icono: "star",
          },
        ],
        textos_ejemplo: [
          "Solicitar Demo en Vivo",
          "Ver Casos de Éxito",
          "Comenzar Prueba Gratuita",
        ],
      };

    case "dashboard":
      return {
        tipo_demo: "dashboard",
        titulo: `Panel de Control — ${title}`,
        descripcion: desc,
        colores: {
          primario: "#0ea5e9",
          secundario: "#8b5cf6",
          fondo: "dark",
        },
        bloques: [
          {
            id: "b-1",
            titulo: "Eficiencia Operativa",
            valor: "94.8%",
            cambio: "+18.2% vs mes anterior",
            icono: "trending",
          },
          {
            id: "b-2",
            titulo: "Solicitudes Atendidas",
            valor: "1,420",
            cambio: "+320 esta semana",
            icono: "check",
          },
          {
            id: "b-3",
            titulo: "Ahorro Estimado",
            valor: "$4,250 USD",
            cambio: "ROI positivo",
            icono: "dollar",
          },
          {
            id: "b-4",
            titulo: "Tiempo Medio de Respuesta",
            valor: "1.2 min",
            cambio: "-75% de reducción",
            icono: "clock",
          },
        ],
        textos_ejemplo: ["Exportar Reporte PDF", "Filtrar por Fecha", "Configurar Alertas"],
      };

    case "formulario":
    default:
      return {
        tipo_demo: "formulario",
        titulo: `Formulario Inteligente — ${title}`,
        descripcion: desc,
        colores: {
          primario: "#10b981",
          secundario: "#3b82f6",
          fondo: "light",
        },
        bloques: [
          {
            id: "b-1",
            titulo: "Datos Básicos del Cliente",
            etiqueta: "Nombre Completo",
            tipo_campo: "texto",
          },
          {
            id: "b-2",
            titulo: "Correo Corporativo",
            etiqueta: "Correo Electrónico",
            tipo_campo: "email",
          },
          {
            id: "b-3",
            titulo: "Tipo de Requerimiento",
            etiqueta: "Selecciona una opción",
            tipo_campo: "opcion",
            opciones: ["Cotización", "Soporte Técnico", "Consultoría Personalizada", "Otro"],
          },
        ],
        textos_ejemplo: ["Enviar Solicitud", "Calcular Cotización", "Validación con IA"],
      };
  }
}

function inferDemoType(
  solutionType?: string,
  title: string = "",
  description: string = "",
): DemoType {
  const text = `${solutionType || ""} ${title} ${description}`.toLowerCase();
  if (
    text.includes("chat") ||
    text.includes("bot") ||
    text.includes("atencion") ||
    text.includes("asistente")
  ) {
    return "chatbot";
  }
  if (
    text.includes("landing") ||
    text.includes("web") ||
    text.includes("sitio") ||
    text.includes("pagina") ||
    text.includes("portal")
  ) {
    return "landing_page";
  }
  if (
    text.includes("dash") ||
    text.includes("panel") ||
    text.includes("reporte") ||
    text.includes("metrica") ||
    text.includes("kpi") ||
    text.includes("crm")
  ) {
    return "dashboard";
  }
  if (
    text.includes("form") ||
    text.includes("encuesta") ||
    text.includes("registro") ||
    text.includes("solicitud")
  ) {
    return "formulario";
  }
  return "chatbot";
}
