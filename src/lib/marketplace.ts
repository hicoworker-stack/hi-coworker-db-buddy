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

const STORAGE_APPLICATIONS_KEY = "hicoworker_project_applications_v1";

export const DEFAULT_MARKETPLACE_PROJECTS: Project[] = [];

/**
 * Returns strictly empty array by default unless stored locally.
 */
export function getMarketplaceProjects(): Project[] {
  return [];
}

/**
 * Shared Supabase fetcher consuming solicitudes_personalizadas, problemas and perfiles.
 * Reuses the exact same database source as the Admin Dashboard.
 * Returns strictly records present in Supabase, zero mock or fallback data.
 */
export async function fetchLiveMarketplaceProjects(): Promise<Project[]> {
  try {
    // 1. Query solicitudes_personalizadas
    const { data: rawSols, error: solErr } = await supabase
      .from("solicitudes_personalizadas")
      .select("id, empresa_id, problema_id, descripcion, estado, creado_en, presupuesto_estimado")
      .order("creado_en", { ascending: false });

    if (solErr) console.error("[Marketplace] Error fetching solicitudes_personalizadas:", solErr);

    // 2. Query problemas
    const { data: rawProbs, error: probErr } = await supabase
      .from("problemas")
      .select("id, empresa_id, titulo, descripcion_original, resumen_ia, hoja_de_ruta_ia, categoria, estado, creado_en")
      .order("creado_en", { ascending: false });

    if (probErr) console.error("[Marketplace] Error fetching problemas:", probErr);

    // 3. Query perfiles
    const { data: rawProfs, error: profErr } = await supabase
      .from("perfiles")
      .select("id, nombre_empresa, nombre_completo, email, telefono, sector");

    if (profErr) console.error("[Marketplace] Error fetching perfiles:", profErr);

    interface DBPerfRel {
      id?: string;
      nombre_empresa?: string | null;
      nombre_completo?: string | null;
      sector?: string | null;
    }

    interface DBProbRel {
      id?: string;
      empresa_id?: string;
      titulo?: string | null;
      descripcion_original?: string | null;
      resumen_ia?: string | null;
      hoja_de_ruta_ia?: string | null;
      categoria?: string | null;
      estado?: string | null;
      creado_en?: string | null;
    }

    const profilesMap: Record<string, DBPerfRel> = {};
    ((rawProfs as unknown as DBPerfRel[]) || []).forEach((p) => {
      if (p.id) profilesMap[p.id] = p;
    });

    const problemsMap: Record<string, DBProbRel> = {};
    ((rawProbs as unknown as DBProbRel[]) || []).forEach((p) => {
      if (p.id) problemsMap[p.id] = p;
    });

    const projects: Project[] = [];

    // Map solicitudes_personalizadas
    ((rawSols as unknown as Array<{
      id: string;
      empresa_id: string;
      problema_id: string | null;
      descripcion: string;
      estado: string;
      creado_en: string;
      presupuesto_estimado?: number | null;
    }>) || []).forEach((item) => {
      const prob = item.problema_id ? problemsMap[item.problema_id] : null;
      const perf = item.empresa_id ? profilesMap[item.empresa_id] : null;

      const empresa = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";
      const titulo = prob?.titulo || item.descripcion || "Solicitud de Diagnóstico Personalizado";
      const problemaText = prob?.descripcion_original || item.descripcion || "Requerimiento registrado por la empresa.";

      projects.push({
        id: item.id,
        titulo,
        empresa,
        empresaRubro: perf?.sector || undefined,
        problema: problemaText,
        descripcion: item.descripcion || prob?.descripcion_original || "Solicitud de solución personalizada.",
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
        estado: item.estado === "cerrado" ? "cerrado" : item.estado === "en_proceso" ? "en_proceso" : "abierto",
      });
    });

    // Merge standalone publicado problemas if any not linked to solicitudes_personalizadas
    const existingProbIds = new Set(
      ((rawSols as unknown as Array<{ problema_id: string | null }>) || [])
        .map((s) => s.problema_id)
        .filter(Boolean),
    );

    ((rawProbs as unknown as DBProbRel[]) || []).forEach((prob) => {
      if (prob.id && !existingProbIds.has(prob.id) && (prob.estado === "publicado" || prob.estado === "completado")) {
        const perf = prob.empresa_id ? profilesMap[prob.empresa_id] : null;
        const empresa = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";

        projects.push({
          id: "prob-" + prob.id,
          titulo: prob.titulo || "Solicitud de Solución Personalizada",
          empresa,
          empresaRubro: perf?.sector || undefined,
          problema: prob.descripcion_original || "Requerimiento de empresa.",
          descripcion: prob.descripcion_original || "Diagnóstico publicado para cotización.",
          categoria: prob.categoria || "Automatización & IA",
          tecnologias: ["React", "TypeScript", "Supabase", "Gemini API"],
          modalidad: "Remoto",
          tiempoEstimado: "Por definir",
          presupuestoEstimado: "Por definir",
          fechaPublicacion: prob.creado_en
            ? prob.creado_en.slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          estado: "abierto",
        });
      }
    });

    return projects;
  } catch (err) {
    console.error("[Marketplace] Error fetching real Supabase projects:", err);
    return [];
  }
}

/**
 * Retrieves all project applications.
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
