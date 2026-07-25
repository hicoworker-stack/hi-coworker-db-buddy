import { createExpertNotification } from "./notifications";
import { supabase } from "@/integrations/supabase/client";

export interface Project {
  id: string;
  titulo: string;
  empresa: string;
  empresaRubro?: string;
  problema: string;
  descripcion: string;
  categoria: string;
  tecnologias: string[];
  modalidad: "Remoto" | "Presencial" | "Híbrido";
  tiempoEstimado: string;
  presupuestoEstimado: string;
  fechaPublicacion: string;
  estado: "abierto" | "en_proceso" | "cerrado";
  urgencia?: "Alta" | "Media" | "Normal";
}

export interface ProjectApplication {
  id: string;
  projectId: string;
  projectTitle: string;
  empresa: string;
  builderId: string;
  builderName: string;
  builderEmail: string;
  builderScore: number;
  builderSpecialty: string;
  builderTechnologies: string[];
  estado: "postulado" | "en_evaluacion" | "seleccionado" | "desestimado";
  fechaPostulacion: string;
  mensajeExperto?: string;
}

const STORAGE_PROJECTS_KEY = "hicoworker_marketplace_projects_v1";
const STORAGE_APPLICATIONS_KEY = "hicoworker_project_applications_v1";

export const DEFAULT_MARKETPLACE_PROJECTS: Project[] = [
  {
    id: "proj-101",
    titulo: "Agente IA en WhatsApp para Catálogo y Pedidos",
    empresa: "Boutique Moda Chic MYPE",
    empresaRubro: "Retail & Moda",
    problema:
      "Pérdida del 35% de ventas nocturnas y fines de semana debido a la demora en responder consultas de stock y tallas por WhatsApp fuera del horario de atención comercial.",
    descripcion:
      "Implementación de un flujo automatizado en N8N o Node.js conectado a la API de Gemini para atender consultas en lenguaje natural, mostrar prendas disponibles y registrar solicitudes directamente en una base de datos.",
    categoria: "Automatización & IA",
    tecnologias: ["N8N", "Gemini API", "WhatsApp Webhook", "Node.js"],
    modalidad: "Remoto",
    tiempoEstimado: "2 semanas",
    presupuestoEstimado: "$500 - $750 USD",
    fechaPublicacion: "2026-07-22",
    estado: "abierto",
    urgencia: "Alta",
  },
  {
    id: "proj-102",
    titulo: "Sistema Web de Agendamiento Inteligente y Recordatorios",
    empresa: "Clínica Dental OdontoSalud",
    empresaRubro: "Salud & Bienestar",
    problema:
      "Faltas sin previo aviso a citas odontológicas (18% de ausentismo) y sobrecarga de recepción por atención telefónica manual constante.",
    descripcion:
      "Desarrollo de un portal web liviano donde los pacientes reservan su cita con sincronización en tiempo real y confirmaciones automáticas enviadas vía WhatsApp / SMS antes de la consulta.",
    categoria: "Desarrollo Web",
    tecnologias: ["React", "TypeScript", "Supabase", "Twilio"],
    modalidad: "Remoto",
    tiempoEstimado: "3 semanas",
    presupuestoEstimado: "$800 - $1,100 USD",
    fechaPublicacion: "2026-07-21",
    estado: "abierto",
    urgencia: "Media",
  },
  {
    id: "proj-103",
    titulo: "Dashboard de Control de Inventario y Predicción de Demanda",
    empresa: "Distribuidora Logística del Sur",
    empresaRubro: "Logística & Distribución",
    problema:
      "Quiebres imprevistos de stock y pérdidas económicas por compras desmedidas gestionadas manualmente en planillas Excel dispersas.",
    descripcion:
      "Panel de control administrativo interactivo con métricas clave de rotación de inventario, alertas de stock crítico y un módulo analítico que sugiere pedidos óptimos a proveedores.",
    categoria: "Fullstack AI",
    tecnologias: ["Python", "FastAPI", "React", "Recharts", "Supabase"],
    modalidad: "Remoto",
    tiempoEstimado: "4 semanas",
    presupuestoEstimado: "$1,200 - $1,600 USD",
    fechaPublicacion: "2026-07-20",
    estado: "abierto",
    urgencia: "Alta",
  },
  {
    id: "proj-104",
    titulo: "Buscador Semántico RAG para Documentos Legales y Contratos",
    empresa: "Estudio Jurídico Asesores & Co.",
    empresaRubro: "Servicios Legales",
    problema:
      "Pérdida de más de 15 horas semanales de abogados sénior buscando cláusulas específicas y antecedentes en un repositorio no estructurado de +2,000 PDFs.",
    descripcion:
      "Construcción de una arquitectura RAG utilizando Gemini API y embeddings vectoriales para consultas conversacionales precisas sobre el repositorio documental del estudio.",
    categoria: "Integraciones & APIs",
    tecnologias: ["Gemini API", "Supabase Vector", "Python", "Tailwind CSS"],
    modalidad: "Remoto",
    tiempoEstimado: "2 a 3 semanas",
    presupuestoEstimado: "$900 - $1,300 USD",
    fechaPublicacion: "2026-07-19",
    estado: "abierto",
    urgencia: "Normal",
  },
  {
    id: "proj-105",
    titulo: "Aplicación Móvil Web para Repartidores y Confirmación de Entregas",
    empresa: "Supermercado Express Vecino",
    empresaRubro: "Consumo Masivo",
    problema:
      "Falta de visibilidad sobre rutas de despacho en tiempo real y frecuentes disputas por entregas no reconocidas o recibos en papel extraviados.",
    descripcion:
      "Aplicación web progresiva (PWA) responsiva para repartidores con captura de firma digital en pantalla, foto de comprobante y geolocalización de entregas completadas.",
    categoria: "Mobile App",
    tecnologias: ["React", "TypeScript", "Google Maps Platform", "Supabase"],
    modalidad: "Remoto",
    tiempoEstimado: "3 a 4 semanas",
    presupuestoEstimado: "$1,100 - $1,500 USD",
    fechaPublicacion: "2026-07-18",
    estado: "abierto",
    urgencia: "Media",
  },
  {
    id: "proj-106",
    titulo: "Agente IA Evaluador de Cotizaciones de Proveedores",
    empresa: "Importadora Industrial Norte",
    empresaRubro: "Comercio Exterior",
    problema:
      "Proceso lento e inconsistente al comparar manualmente más de 50 propuestas semanales recibidas en diferentes formatos PDF por correo electrónico.",
    descripcion:
      "Agente inteligente de extracción con Gemini Vision y OCR que procesa los archivos adjuntos, normaliza precios a moneda local y genera una tabla comparativa automatizada.",
    categoria: "Automatización & IA",
    tecnologias: ["Gemini API", "Python", "FastAPI", "React"],
    modalidad: "Remoto",
    tiempoEstimado: "2 semanas",
    presupuestoEstimado: "$700 - $1,000 USD",
    fechaPublicacion: "2026-07-17",
    estado: "abierto",
    urgencia: "Normal",
  },
];

/**
 * Retrieves all available marketplace projects.
 */
export function getMarketplaceProjects(): Project[] {
  try {
    const stored = localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(DEFAULT_MARKETPLACE_PROJECTS));
      return DEFAULT_MARKETPLACE_PROJECTS;
    }
    const parsed: Project[] = JSON.parse(stored);
    return parsed.length > 0 ? parsed : DEFAULT_MARKETPLACE_PROJECTS;
  } catch {
    return DEFAULT_MARKETPLACE_PROJECTS;
  }
}

/**
 * Async fetcher that merges live solicitudes_personalizadas from Supabase DB into the marketplace projects.
 */
export async function fetchLiveMarketplaceProjects(): Promise<Project[]> {
  const localList = getMarketplaceProjects();
  try {
    const { data } = await supabase
      .from("solicitudes_personalizadas")
      .select(
        "id, descripcion, estado, presupuesto_estimado, creado_en, problemas(titulo, descripcion_original, categoria), perfiles(nombre_empresa, sector)",
      )
      .order("creado_en", { ascending: false });

    interface DBProblemRel {
      titulo?: string | null;
      descripcion_original?: string;
      categoria?: string | null;
    }
    interface DBPerfilRel {
      nombre_empresa?: string | null;
      sector?: string | null;
    }

    if (data && data.length > 0) {
      const liveProjects: Project[] = data.map((item: (typeof data)[number]) => {
        const prob = item.problemas as unknown as DBProblemRel | null;
        const perf = item.perfiles as unknown as DBPerfilRel | null;
        return {
          id: item.id,
          titulo: prob?.titulo || "Solicitud de Solución Personalizada",
          empresa: perf?.nombre_empresa || "Empresa MYPE",
          empresaRubro: perf?.sector || "General",
          problema: prob?.descripcion_original || item.descripcion,
          descripcion:
            item.descripcion || prob?.descripcion_original || "Solicitud de implementación",
          categoria: prob?.categoria || "Automatización & IA",
          tecnologias: ["React", "TypeScript", "Supabase", "Gemini API"],
          modalidad: "Remoto",
          tiempoEstimado: "2 a 3 semanas",
          presupuestoEstimado: item.presupuesto_estimado
            ? `$${item.presupuesto_estimado} USD`
            : "$500 - $1,000 USD",
          fechaPublicacion: item.creado_en
            ? item.creado_en.slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          estado: "abierto",
          urgencia: "Alta",
        };
      });

      const existingIds = new Set(liveProjects.map((p) => p.id));
      const filteredLocal = localList.filter((p) => !existingIds.has(p.id));
      return [...liveProjects, ...filteredLocal];
    }
  } catch (e) {
    console.warn("[Marketplace] Live DB fetch warning:", e);
  }
  return localList;
}

/**
 * Retrieves all project applications.
 */
export function getProjectApplications(): ProjectApplication[] {
  try {
    const stored = localStorage.getItem(STORAGE_APPLICATIONS_KEY);
    if (!stored) {
      // Seed default mock application for admin testing
      const mockApplication: ProjectApplication = {
        id: "app-mock-1",
        projectId: "proj-101",
        projectTitle: "Agente IA en WhatsApp para Catálogo y Pedidos",
        empresa: "Boutique Moda Chic MYPE",
        builderId: "builder-carlos-123",
        builderName: "Carlos Mendoza",
        builderEmail: "carlos.mendoza@gmail.com",
        builderScore: 92,
        builderSpecialty: "Fullstack AI Engineer",
        builderTechnologies: ["React", "TypeScript", "Node.js", "Gemini API", "N8N"],
        estado: "postulado",
        fechaPostulacion: new Date(Date.now() - 3600000 * 5).toISOString(),
        mensajeExperto:
          "Tengo amplia experiencia construyendo agentes conversacionales en WhatsApp con N8N y Gemini API para retail.",
      };
      const initial = [mockApplication];
      localStorage.setItem(STORAGE_APPLICATIONS_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

/**
 * Checks if a builder email has already applied to a specific project.
 */
export function hasUserAppliedToProject(projectId: string, userEmail: string): boolean {
  if (!userEmail) return false;
  const applications = getProjectApplications();
  return applications.some(
    (app) =>
      app.projectId === projectId && app.builderEmail.toLowerCase() === userEmail.toLowerCase(),
  );
}

/**
 * Register a new application from an approved expert.
 */
export function applyToMarketplaceProject(params: {
  project: Project;
  builderId: string;
  builderName: string;
  builderEmail: string;
  builderScore: number;
  builderSpecialty: string;
  builderTechnologies: string[];
  mensajeExperto?: string;
}): { success: boolean; message: string; application?: ProjectApplication } {
  const {
    project,
    builderId,
    builderName,
    builderEmail,
    builderScore,
    builderSpecialty,
    builderTechnologies,
    mensajeExperto,
  } = params;

  if (hasUserAppliedToProject(project.id, builderEmail)) {
    return {
      success: false,
      message: "Ya te has postulado previamente a este proyecto.",
    };
  }

  const newApp: ProjectApplication = {
    id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    projectId: project.id,
    projectTitle: project.titulo,
    empresa: project.empresa,
    builderId: builderId || `user_${Date.now()}`,
    builderName: builderName || "Experto Hi COWORKER",
    builderEmail: builderEmail,
    builderScore: builderScore || 85,
    builderSpecialty: builderSpecialty || "Fullstack AI Developer",
    builderTechnologies: builderTechnologies || [],
    estado: "postulado",
    fechaPostulacion: new Date().toISOString(),
    mensajeExperto:
      mensajeExperto || "Postulación realizada a través del Marketplace de Hi COWORKER.",
  };

  try {
    const existingApps = getProjectApplications();
    const updatedApps = [newApp, ...existingApps];
    localStorage.setItem(STORAGE_APPLICATIONS_KEY, JSON.stringify(updatedApps));

    // Send notification
    createExpertNotification({
      userEmail: builderEmail,
      tipo: "solicitud_revision",
      titulo: `📌 Postulación Registrada: ${project.titulo}`,
      mensaje: `Tu postulación para "${project.titulo}" de la empresa ${project.empresa} ha sido registrada con éxito. Estado actual: Postulado.`,
      metadata: { actionUrl: "/builder/dashboard" },
    });

    return {
      success: true,
      message:
        "¡Postulación enviada correctamente! La empresa y administradores revisarán tu perfil.",
      application: newApp,
    };
  } catch (err) {
    console.error("[Marketplace] Error saving application:", err);
    return {
      success: false,
      message: "Ocurrió un error al guardar tu postulación. Intenta nuevamente.",
    };
  }
}

/**
 * Updates application status from Admin Panel.
 */
export function updateProjectApplicationStatus(
  applicationId: string,
  nuevoEstado: "postulado" | "en_evaluacion" | "seleccionado" | "desestimado",
): boolean {
  try {
    const applications = getProjectApplications();
    const updated = applications.map((app) => {
      if (app.id === applicationId) {
        return { ...app, estado: nuevoEstado };
      }
      return app;
    });
    localStorage.setItem(STORAGE_APPLICATIONS_KEY, JSON.stringify(updated));
    return true;
  } catch (err) {
    console.error("[Marketplace] Error updating application status:", err);
    return false;
  }
}
