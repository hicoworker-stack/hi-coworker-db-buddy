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

export const DEFAULT_MARKETPLACE_PROJECTS: Project[] = [];

/**
 * Retrieves stored local projects or empty array.
 */
export function getMarketplaceProjects(): Project[] {
  try {
    const stored = localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as Project[];
  } catch {
    return [];
  }
}

/**
 * Fetches real published projects directly from Supabase (table: solicitudes_personalizadas).
 * Does not fallback to any mock, fake, or hardcoded data.
 */
export async function fetchLiveMarketplaceProjects(): Promise<Project[]> {
  try {
    const { data, error } = await supabase
      .from("solicitudes_personalizadas")
      .select(
        "id, descripcion, estado, presupuesto_estimado, creado_en, problemas(titulo, descripcion_original, categoria), perfiles(nombre_empresa, sector)",
      )
      .order("creado_en", { ascending: false });

    if (error) {
      console.warn("[Marketplace] Supabase fetch error:", error);
      return getMarketplaceProjects();
    }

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
          empresaRubro: perf?.sector || undefined,
          problema: prob?.descripcion_original || item.descripcion,
          descripcion: item.descripcion || prob?.descripcion_original || "Solicitud de desarrollo e integración.",
          categoria: prob?.categoria || "Automatización & IA",
          tecnologias: ["React", "TypeScript", "Supabase", "Gemini API"],
          modalidad: "Remoto",
          tiempoEstimado: "Por definir",
          presupuestoEstimado: item.presupuesto_estimado
            ? `$${item.presupuesto_estimado} USD`
            : "Por definir",
          fechaPublicacion: item.creado_en
            ? item.creado_en.slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          estado: (item.estado as "abierto" | "en_proceso" | "cerrado") || "abierto",
        };
      });

      return liveProjects;
    }
  } catch (e) {
    console.warn("[Marketplace] Error fetching live projects:", e);
  }
  return [];
}

/**
 * Retrieves all project applications without mock data.
 */
export function getProjectApplications(): ProjectApplication[] {
  try {
    const stored = localStorage.getItem(STORAGE_APPLICATIONS_KEY);
    if (!stored) return [];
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
    builderName: builderName || "Creador Hi COWORKER",
    builderEmail: builderEmail,
    builderScore: builderScore || 0,
    builderSpecialty: builderSpecialty || "Creador Digital",
    builderTechnologies: builderTechnologies || [],
    estado: "postulado",
    fechaPostulacion: new Date().toISOString(),
    mensajeExperto:
      mensajeExperto || "Postulación realizada a través de la Red de Creadores.",
  };

  try {
    const existingApps = getProjectApplications();
    const updatedApps = [newApp, ...existingApps];
    localStorage.setItem(STORAGE_APPLICATIONS_KEY, JSON.stringify(updatedApps));

    createExpertNotification({
      userEmail: builderEmail,
      tipo: "solicitud_revision",
      titulo: `📌 Postulación Registrada: ${project.titulo}`,
      mensaje: `Tu postulación para "${project.titulo}" de ${project.empresa} ha sido registrada con éxito.`,
      metadata: { actionUrl: "/builder/dashboard" },
    });

    return {
      success: true,
      message: "¡Postulación enviada correctamente! La empresa revisará tu perfil.",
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
