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

export interface SolutionPreviewInput {
  solutionTitle: string;
  solutionDescription: string;
  solutionType?: string;
  businessSector?: string;
  problemSummary?: string;
  requestedDemoType?: DemoType;
}
