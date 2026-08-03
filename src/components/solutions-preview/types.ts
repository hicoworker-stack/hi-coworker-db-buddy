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
  colores: {
    primario: string;
    secundario: string;
    fondo: string;
  };
  bloques: DemoContentBlock[];
  textos_ejemplo: string[];
}

/* ── Datos del diagnóstico IA pasados a la demostración ── */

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

export interface SolutionPreviewInput {
  solutionTitle: string;
  solutionDescription: string;
  solutionType?: string;
  businessName?: string;
  organizationType?: string;
  businessSector?: string;
  problemSummary?: string;
  /** @deprecated No se utiliza en el nuevo flujo de demostración unificada. */
  requestedDemoType?: DemoType;
  /* ── Campos extendidos del diagnóstico IA ── */
  expectedBenefits?: DiagBenefit[];
  implementationPlan?: {
    phases: DiagPhase[];
    totalDuration: string;
  };
  rootCauses?: DiagRootCause[];
  recommendedTools?: DiagTool[];
  estimatedROI?: string;
  timeToImplement?: string;
}
