/** @deprecated Solo conservado para compatibilidad con los archivos de demo legacy. */
export type DemoType = "chatbot" | "landing_page" | "dashboard" | "formulario";

export interface DemoContentBlock {
  id: string;
  titulo?: string;
  subtitulo?: string;
  contenido?: string;
  icono?: string;
  valor?: string;
  cambio?: string;
  etiqueta?: string;
  tipo_campo?: "texto" | "email" | "opcion" | "numero";
  opciones?: string[];
}

/** @deprecated Usado solo por los componentes de demo legacy. */
export interface DemoPreviewConfig {
  tipo_demo: DemoType;
  titulo: string;
  descripcion: string;
  colores: { primario: string; secundario: string; fondo: string };
  bloques: DemoContentBlock[];
  textos_ejemplo: string[];
}

/* ── Datos del diagnostico IA pasados a la demostracion ── */

export interface DiagBenefit {
  id: string;
  title: string;
  description: string;
  metric?: string;
  timeframe: string;
}

export interface DiagPhase {
  phase: number;
  title: string;
  description: string;
  duration: string;
  actions: string[];
}

export interface DiagRootCause {
  id: string;
  description: string;
  impact: string;
}

export interface DiagTool {
  name: string;
  description: string;
  category: string;
  cost: string;
}

/* ── Brief maestro del diagnostico IA ── */

export interface DemoCapability {
  id: string;
  /** Que hace esta capacidad: verbo + resultado concreto. */
  label: string;
  /** Por que resuelve directamente el dolor del cliente. */
  relevance: string;
}

export type DemoInterfaceType = "chat" | "dashboard" | "form" | "sales" | "admin";

export interface DemoFocus {
  /** El dolor principal del cliente en sus propias palabras. */
  mainPain: string;
  /** El resultado que el cliente declaro querer lograr. */
  desiredOutcome: string;
  /** La solucion completa en una sola frase comercialmente clara. */
  solutionOneLiner: string;
  /** Tipo de interfaz minima necesaria para demostrar el valor. */
  interfaceType: DemoInterfaceType;
  /** Maximo 3 capacidades, estrictamente necesarias. */
  coreCapabilities: DemoCapability[];
}

/* ── Prop que recibe DemoRenderer ── */

export interface SolutionPreviewInput {
  solutionTitle: string;
  solutionDescription: string;
  solutionType?: string;
  businessName?: string;
  organizationType?: string;
  businessSector?: string;
  problemSummary?: string;
  /** @deprecated No se utiliza en el nuevo flujo de demostracion unificada. */
  requestedDemoType?: DemoType;
  /* ── Campos extendidos del diagnostico IA ── */
  expectedBenefits?: DiagBenefit[];
  implementationPlan?: {
    phases: DiagPhase[];
    totalDuration: string;
  };
  rootCauses?: DiagRootCause[];
  recommendedTools?: DiagTool[];
  estimatedROI?: string;
  timeToImplement?: string;
  /**
   * Brief maestro generado por el diagnostico IA.
   * Cuando esta presente, DemoRenderer usa este campo como fuente de verdad
   * para el tipo de interfaz y el contenido de la demo.
   */
  demoFocus?: DemoFocus;
}
