/**
 * Mock AI Provider
 *
 * Returns a deterministic simulated response conforming to AIResponseSchema.
 * Used during development and whenever no real provider is configured.
 *
 * HOW TO ADD A REAL PROVIDER:
 *   1. Create `providers/<name>.ts` next to this file
 *   2. Implement the `AIProvider` interface
 *   3. Map the provider's raw JSON => AIResponseSchema using the normalizer or parser
 *   4. Register it in `providers/index.ts`
 *   5. Set VITE_AI_PROVIDER=<name> in your .env
 */

import type { AIProvider, DiagnosticInput, AIProviderResponse } from "../types";
import type { AIResponseSchema, DemoFocus, DemoInterfaceType } from "../schema/types";

/** Simulates realistic API latency so the UI feels natural in development. */
const SIMULATED_LATENCY_MS = 1_800;

/** Infer the best interface type from the client problem description. */
function inferInterfaceType(input: DiagnosticInput): DemoInterfaceType {
  const text = `${input.problema} ${input.contexto} ${input.resumen}`.toLowerCase();

  // Admin/process signals checked FIRST — they override chat signals when
  // a business problem is clearly about operations, not customer-facing support
  if (
    text.includes("gestion") ||
    text.includes("seguim") ||
    text.includes("control") ||
    text.includes("equipo") ||
    text.includes("proceso") ||
    text.includes("operac") ||
    text.includes("comprobante") ||
    text.includes("factura") ||
    text.includes("vencid") ||
    text.includes("membresia") ||
    text.includes("cobro")
  )
    return "admin";

  // Chat / messaging signals
  if (
    text.includes("chat") ||
    text.includes("whatsapp") ||
    text.includes("mensaj") ||
    text.includes("respue") ||
    text.includes("atend") ||
    text.includes("atencion")
  )
    return "chat";

  // Sales / revenue signals
  if (
    text.includes("venta") ||
    text.includes("pedido") ||
    text.includes("cotiz") ||
    text.includes("precio")
  )
    return "sales";

  // Registration / form signals
  if (
    text.includes("registro") ||
    text.includes("captura") ||
    text.includes("formulario") ||
    text.includes("solicitud") ||
    text.includes("lead")
  )
    return "form";

  return "dashboard";
}

/** Build a context-aware DemoFocus from wizard input (no invention). */
function buildDemoFocus(input: DiagnosticInput): DemoFocus {
  const interfaceType = inferInterfaceType(input);
  const painSlice = input.problema.trim().slice(0, 200);
  const outcomeSlice = input.resumen.trim().slice(0, 160) || input.problema.trim().slice(0, 160);

  const pl = input.problema.toLowerCase();
  const cl = input.contexto.toLowerCase();
  const rl = input.resumen.toLowerCase();
  const all = `${pl} ${cl} ${rl}`;

  const caps: DemoFocus["coreCapabilities"] = [];

  /* ── Capability detection: specific patterns first, general fallbacks last ─── */

  // Messaging / WhatsApp / response problems
  if (
    all.includes("whatsapp") ||
    all.includes("mensaj") ||
    (all.includes("pedido") && all.includes("mensaje"))
  ) {
    caps.push({
      id: "cap-1",
      label: "Recibe y responde pedidos por WhatsApp automáticamente",
      relevance: `Elimina la pérdida de ventas cuando ${input.nombre} no puede atender en tiempo real`,
    });
  } else if (all.includes("respue") && (all.includes("cliente") || all.includes("consult"))) {
    caps.push({
      id: "cap-1",
      label: "Responde consultas de clientes sin intervención humana",
      relevance: `Resuelve la falta de atención inmediata en ${input.nombre}`,
    });
  }

  // Membership / gym / subscription — requires explicit membership or socios context (NOT triggered by "facturas vencidas")
  const isMembershipContext =
    all.includes("membresia") ||
    all.includes("membresía") ||
    all.includes("socio") ||
    all.includes("renovac") ||
    (all.includes("vencid") && !all.includes("factura") && !all.includes("comprobante"));
  if (isMembershipContext) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Detecta membresías próximas a vencer y genera avisos automáticos",
      relevance: `Evita que socios de ${input.nombre} lleguen al vencimiento sin ser contactados`,
    });
    if (!caps.find((c) => c.label.includes("estado"))) {
      caps.push({
        id: `cap-${caps.length + 1}`,
        label: "Centraliza el estado de membresías y pagos en un panel unificado",
        relevance: `Reemplaza la libreta o planilla manual usada actualmente en ${input.nombre}`,
      });
    }
  }

  // Invoice / voucher / SUNAT / accounting
  if (all.includes("comprobante") || all.includes("factura") || all.includes("sunat")) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Automatiza el envío de comprobantes a clientes",
      relevance: `Elimina el proceso manual que toma horas en ${input.nombre}`,
    });
  }
  // Invoice tracking: only when vencida has factura context, or seguimiento is present
  if (
    all.includes("seguim") ||
    all.includes("mora") ||
    (all.includes("factura") && all.includes("cobro")) ||
    (all.includes("vencida") && all.includes("factura"))
  ) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Hace seguimiento automático de facturas pendientes y vencidas",
      relevance: `Reduce el tiempo de gestión de cobros en ${input.nombre}`,
    });
  }

  // Excel / spreadsheet overload
  if (all.includes("excel") || all.includes("planilla") || all.includes("hoja de calculo")) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Centraliza la información en un panel en lugar de hojas de Excel",
      relevance: `Elimina la dependencia de archivos manuales y errores de actualización`,
    });
  }

  // Manual cobros / payments
  if (all.includes("cobro") && (all.includes("manual") || all.includes("tiempo"))) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Registra pagos y genera alertas de cobro pendiente",
      relevance: `Reduce la morosidad y el tiempo invertido en recordatorios manuales`,
    });
  }

  // Appointment / agenda / scheduling
  if (
    all.includes("cita") ||
    all.includes("turno") ||
    all.includes("agenda") ||
    all.includes("reserv")
  ) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Gestiona citas y disponibilidad sin llamadas ni WhatsApp manual",
      relevance: `Libera tiempo del equipo de ${input.nombre} en coordinación de agenda`,
    });
  }

  // Inventory / stock
  if (
    all.includes("inventario") ||
    all.includes("stock") ||
    (all.includes("producto") && all.includes("control"))
  ) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Controla el stock y genera alertas de reabastecimiento",
      relevance: `Evita quiebres de stock o excesos que afectan la operación de ${input.nombre}`,
    });
  }

  // Lost sales / missed orders
  if (
    (all.includes("pierdo") || all.includes("pierd")) &&
    (all.includes("venta") || all.includes("pedido") || all.includes("cliente"))
  ) {
    caps.push({
      id: `cap-${caps.length + 1}`,
      label: "Captura pedidos automáticamente sin que el dueño esté disponible",
      relevance: `Recupera ventas perdidas fuera del horario de atención de ${input.nombre}`,
    });
  }

  // Out-of-hours / 24/7 — only if chat interface and no specific cap yet
  if (
    interfaceType === "chat" &&
    (all.includes("horario") ||
      all.includes("fuera") ||
      all.includes("24") ||
      all.includes("noche"))
  ) {
    if (!caps.find((c) => c.label.toLowerCase().includes("24"))) {
      caps.push({
        id: `cap-${caps.length + 1}`,
        label: "Atiende pedidos y consultas fuera del horario de negocio",
        relevance: `Resuelve el problema de perder clientes cuando ${input.nombre} no puede responder`,
      });
    }
  }

  // Reporting / visibility — only if admin/dashboard and no visibility cap yet
  if (
    (interfaceType === "admin" || interfaceType === "dashboard") &&
    !caps.find(
      (c) =>
        c.label.toLowerCase().includes("panel") ||
        c.label.toLowerCase().includes("estado") ||
        c.label.toLowerCase().includes("centraliz"),
    )
  ) {
    if (all.includes("control") || all.includes("seguim") || all.includes("reporte")) {
      caps.push({
        id: `cap-${caps.length + 1}`,
        label: "Muestra el estado operativo en tiempo real desde un panel central",
        relevance: `Permite a ${input.nombre} tomar decisiones sin revisar múltiples fuentes`,
      });
    }
  }

  // Fallback: derive from the raw pain text — never invented
  if (caps.length === 0) {
    const verbMatch = pl.match(
      /\b(automatiz|reduci|contro|gestiona|centraliz|simplific|digit|elimin|evita)/,
    );
    const verb = verbMatch ? verbMatch[0] + "a" : "resuelve";
    caps.push({
      id: "cap-1",
      label: `${verb.charAt(0).toUpperCase() + verb.slice(1)} el problema principal de ${input.nombre}`,
      relevance: `Derivado directamente del diagnóstico: "${painSlice.slice(0, 90)}"`,
    });
  }

  // Derive solutionOneLiner from outcome, not raw problem text
  const verbOutcome = outcomeSlice.toLowerCase().trimStart();
  const oneLiner =
    verbOutcome.length > 10
      ? `${input.tipoOrganizacion} de ${input.rubro}: ${outcomeSlice.charAt(0).toUpperCase() + outcomeSlice.slice(1)}`
      : `Solución de IA para ${input.tipoOrganizacion} de ${input.rubro} que resuelve: ${painSlice.slice(0, 80)}`;

  return {
    mainPain: painSlice,
    desiredOutcome: outcomeSlice,
    solutionOneLiner: oneLiner.slice(0, 180),
    interfaceType,
    coreCapabilities: caps.slice(0, 3),
  };
}

export class MockProvider implements AIProvider {
  readonly name = "mock" as const;

  async analyze(input: DiagnosticInput): Promise<AIProviderResponse> {
    const startMs = Date.now();
    await new Promise<void>((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS));
    const durationMs = Date.now() - startMs;
    const schema = this.buildSchema(input);
    return { status: "success", provider: "mock", durationMs, schema };
  }

  private buildSchema(input: DiagnosticInput): AIResponseSchema {
    const now = new Date().toISOString();
    return {
      provider: "mock",
      timestamp: now,
      confidenceScore: 85,
      summary: `Analisis de eficiencia para ${input.nombre}: Se evaluo la situacion en ${input.rubro} y se estructuro una hoja de ruta con soluciones de automatizacion.`,
      problemCategory: "operaciones",
      priority: "Alta",
      rootCauses: [
        {
          id: "mock-cause-1",
          description: `Sobrecarga operativa y tareas manuales en ${input.nombre} (${input.tipoOrganizacion} - ${input.rubro}).`,
          impact: "Alto",
        },
      ],
      recommendedSolution: {
        title: `Sistema Integrado de Automatizacion e IA para ${input.nombre}`,
        description: `Implementacion de flujos de trabajo automatizados para resolver: ${input.problema.slice(0, 150)}...`,
        type: "automatizacion" as const,
        estimatedROI: "+30% de productividad operativa en 30 dias",
        timeToImplement: "2-3 semanas",
      },
      implementationPlan: {
        phases: [
          {
            phase: 1,
            title: "Revision y Arquitectura de la Solucion",
            description: "Definicion de flujos y requerimientos especificos de la MYPE.",
            duration: "Semana 1",
            actions: ["Modelado de procesos operativos", "Seleccion de componentes de IA"],
            deliverables: ["Estructura funcional aprobada"],
          },
        ],
        totalDuration: "3 semanas",
        estimatedBudget: { min: 350, max: 950, currency: "USD" },
      },
      recommendedTools: [
        {
          name: "Herramientas por definir",
          description:
            "El analisis IA identificara las herramientas mas adecuadas para tu sector y tipo de negocio.",
          category: "General",
          cost: "Gratis",
        },
      ],
      expectedBenefits: [
        {
          id: "mock-benefit-1",
          title: "Beneficios estimados pendientes",
          description:
            "Los beneficios esperados se calcularan basandose en tu sector, problema especifico y solucion recomendada.",
          timeframe: "Tras activar analisis real",
        },
      ],
      followUpQuestions: [
        {
          id: "mock-q-1",
          question: "Cuantas personas forman tu equipo actualmente?",
          purpose: "Permite dimensionar correctamente la solucion segun la escala del negocio.",
        },
        {
          id: "mock-q-2",
          question: "Has intentado alguna solucion digital anteriormente?",
          purpose:
            "Ayuda a evitar repetir enfoques que ya no funcionaron y a priorizar opciones nuevas.",
        },
        {
          id: "mock-q-3",
          question: "Cual es tu presupuesto aproximado para resolver este problema?",
          purpose:
            "Permite recomendar herramientas y soluciones dentro del rango economico disponible.",
        },
      ],
      demoFocus: buildDemoFocus(input),
    };
  }
}
