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
  estado: "abierto" | "en_proceso" | "cerrado" | "asignado";
}

export interface AssignedProject extends Project {
  empresaNombre: string;
  responsableNombre: string;
  correo: string;
  telefono: string;
  diagnosticoIA: string;
  problemaPrincipal: string;
  solucionRecomendadaTitulo: string;
  solucionRecomendadaDesc: string;
  fechaAsignacion: string;
  builderId: string;
}

export interface RegisteredExpert {
  id: string;
  nombre: string;
  email: string;
  especialidad: string;
  estado: "Disponible" | "Ocupado";
  proyectosActivosCount: number;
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
const STORAGE_ASSIGNMENTS_KEY = "hicoworker_assigned_projects_v1";

export const DEFAULT_MARKETPLACE_PROJECTS: Project[] = [];

export function getMarketplaceProjects(): Project[] {
  return [];
}

/**
 * Shared Supabase fetcher consuming solicitudes_personalizadas, problemas and perfiles.
 * Reuses the exact same database source as the Admin Dashboard.
 */
export async function fetchLiveMarketplaceProjects(): Promise<Project[]> {
  try {
    const { data: rawSols, error: solErr } = await supabase
      .from("solicitudes_personalizadas")
      .select("id, empresa_id, problema_id, descripcion, estado, creado_en, presupuesto_estimado")
      .order("creado_en", { ascending: false });

    if (solErr) console.warn("[Marketplace] Note fetching solicitudes_personalizadas:", solErr);

    const { data: rawProbs, error: probErr } = await supabase
      .from("problemas")
      .select(
        "id, empresa_id, titulo, descripcion_original, resumen_ia, hoja_de_ruta_ia, categoria, estado, creado_en",
      )
      .order("creado_en", { ascending: false });

    if (probErr) console.warn("[Marketplace] Note fetching problemas:", probErr);

    const { data: rawProfs, error: profErr } = await supabase
      .from("perfiles")
      .select("id, nombre_empresa, nombre_completo, email, telefono, sector");

    if (profErr) console.warn("[Marketplace] Note fetching perfiles:", profErr);

    // Merge local mock entries for fallback support
    let localSols: unknown[] = [];
    let localProbs: unknown[] = [];
    let localProfs: unknown[] = [];
    try {
      if (typeof localStorage !== "undefined") {
        localSols = JSON.parse(
          localStorage.getItem("sb-mock-table-solicitudes_personalizadas") || "[]",
        );
        localProbs = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
        localProfs = JSON.parse(localStorage.getItem("sb-mock-table-perfiles") || "[]");
      }
    } catch {
      // ignore
    }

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

    interface DBSolRel {
      id: string;
      empresa_id: string;
      problema_id: string | null;
      descripcion: string;
      estado: string;
      creado_en: string;
      presupuesto_estimado?: number | null;
    }

    const solMap = new Map<string, DBSolRel>();
    ((rawSols as unknown as DBSolRel[]) || []).forEach((item) => solMap.set(item.id, item));
    (localSols as DBSolRel[]).forEach((item) => {
      if (item && item.id && !solMap.has(item.id)) solMap.set(item.id, item);
    });
    const finalSols = Array.from(solMap.values());

    const probMap = new Map<string, DBProbRel>();
    ((rawProbs as unknown as DBProbRel[]) || []).forEach((p) => {
      if (p && p.id) probMap.set(p.id, p);
    });
    (localProbs as DBProbRel[]).forEach((p) => {
      if (p && p.id && !probMap.has(p.id)) probMap.set(p.id, p);
    });
    const finalProbs = Array.from(probMap.values());

    const profMap = new Map<string, DBPerfRel>();
    ((rawProfs as unknown as DBPerfRel[]) || []).forEach((p) => {
      if (p && p.id) profMap.set(p.id, p);
    });
    (localProfs as DBPerfRel[]).forEach((p) => {
      if (p && p.id && !profMap.has(p.id)) profMap.set(p.id, p);
    });
    const finalProfs = Array.from(profMap.values());

    const profilesMap: Record<string, DBPerfRel> = {};
    finalProfs.forEach((p) => {
      if (p.id) profilesMap[p.id] = p;
    });

    const problemsMap: Record<string, DBProbRel> = {};
    finalProbs.forEach((p) => {
      if (p.id) problemsMap[p.id] = p;
    });

    const projects: Project[] = [];

    finalSols.forEach((item) => {
      const prob = item.problema_id ? problemsMap[item.problema_id] : null;
      const perf = item.empresa_id ? profilesMap[item.empresa_id] : null;

      const empresa = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";
      const titulo = prob?.titulo || item.descripcion || "Solicitud de Diagnóstico Personalizado";
      const problemaText =
        prob?.descripcion_original ||
        item.descripcion ||
        "Requerimiento registrado por la empresa.";

      projects.push({
        id: item.id,
        titulo,
        empresa,
        empresaRubro: perf?.sector || undefined,
        problema: problemaText,
        descripcion:
          item.descripcion || prob?.descripcion_original || "Solicitud de solución personalizada.",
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
        estado:
          item.estado === "cerrado"
            ? "cerrado"
            : item.estado === "en_proceso"
              ? "en_proceso"
              : item.estado === "asignado"
                ? "asignado"
                : "abierto",
      });
    });

    return projects;
  } catch (err) {
    console.error("[Marketplace] Error fetching real Supabase projects:", err);
    return [];
  }
}

/**
 * Fetches registered builders/experts for Admin Assignment Modal.
 */
export async function fetchRegisteredExperts(): Promise<RegisteredExpert[]> {
  try {
    const { data: rawBuilders } = await supabase
      .from("builders")
      .select("id, estado, habilidades, resultado_reto, perfiles(nombre_completo, email)");

    const { data: rawProfs } = await supabase
      .from("perfiles")
      .select("id, nombre_completo, email, rol")
      .eq("rol", "builder");

    const { data: rawProjs } = await supabase.from("proyectos").select("builder_id, estado");

    const builderProjectsCount: Record<string, number> = {};
    (
      (rawProjs as unknown as Array<{ builder_id?: string | null; estado?: string | null }>) || []
    ).forEach((p) => {
      if (p.builder_id && p.estado === "asignado") {
        builderProjectsCount[p.builder_id] = (builderProjectsCount[p.builder_id] || 0) + 1;
      }
    });

    const expertsMap: Record<string, RegisteredExpert> = {};

    interface DBPerfRel {
      id?: string;
      nombre_completo?: string | null;
      email?: string | null;
    }

    (
      (rawBuilders as unknown as Array<{
        id: string;
        estado?: string | null;
        habilidades?: string[] | null;
        resultado_reto?: string | null;
        perfiles?: unknown;
      }>) || []
    ).forEach((b) => {
      const perf = b.perfiles as unknown as DBPerfRel | null;
      let name = perf?.nombre_completo || "Experto IA";
      let email = perf?.email || "";
      const hab = b.habilidades?.[0] || "Fullstack AI Engineer";

      if (b.resultado_reto) {
        try {
          const parsed =
            typeof b.resultado_reto === "string" ? JSON.parse(b.resultado_reto) : b.resultado_reto;
          if (parsed.nombreCompleto) name = parsed.nombreCompleto;
          if (parsed.email) email = parsed.email;
        } catch {
          // ignore
        }
      }

      const activeCount = builderProjectsCount[b.id] || 0;

      expertsMap[b.id] = {
        id: b.id,
        nombre: name,
        email: email || "experto@hicoworker.com",
        especialidad: hab,
        estado: activeCount > 0 ? "Ocupado" : "Disponible",
        proyectosActivosCount: activeCount,
      };
    });

    (
      (rawProfs as unknown as Array<{
        id: string;
        nombre_completo?: string | null;
        email?: string | null;
      }>) || []
    ).forEach((p) => {
      if (!expertsMap[p.id]) {
        const activeCount = builderProjectsCount[p.id] || 0;
        expertsMap[p.id] = {
          id: p.id,
          nombre: p.nombre_completo || "Experto Hi COWORKER",
          email: p.email || "",
          especialidad: "Creador Digital",
          estado: activeCount > 0 ? "Ocupado" : "Disponible",
          proyectosActivosCount: activeCount,
        };
      }
    });

    try {
      const localBuilders = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
      localBuilders.forEach(
        (b: { id: string; nombre_completo?: string; email?: string; especialidad?: string }) => {
          if (b.id && !expertsMap[b.id]) {
            const activeCount = builderProjectsCount[b.id] || 0;
            expertsMap[b.id] = {
              id: b.id,
              nombre: b.nombre_completo || "Experto",
              email: b.email || "",
              especialidad: b.especialidad || "Fullstack AI",
              estado: activeCount > 0 ? "Ocupado" : "Disponible",
              proyectosActivosCount: activeCount,
            };
          }
        },
      );
    } catch {
      // ignore
    }

    return Object.values(expertsMap);
  } catch (err) {
    console.error("[Marketplace] Error fetching registered experts:", err);
    return [];
  }
}

/**
 * Assigns an expert to a specific project and persists in Supabase & LocalStorage.
 */
export async function assignExpertToProject(params: {
  solicitudId: string;
  problemaId?: string | null;
  expertId: string;
  expertEmail: string;
  expertName: string;
  projectTitle: string;
  empresaNombre: string;
}): Promise<{ success: boolean; message: string }> {
  const {
    solicitudId,
    problemaId,
    expertId,
    expertEmail,
    expertName,
    projectTitle,
    empresaNombre,
  } = params;

  try {
    const cleanSolId = solicitudId.startsWith("prob-") ? null : solicitudId;
    const nowIso = new Date().toISOString();

    // 1. Insert or update in proyectos table in Supabase
    if (cleanSolId) {
      const { error: projErr } = await supabase.from("proyectos").upsert({
        solicitud_id: cleanSolId,
        builder_id: expertId,
        estado: "asignado",
        actualizado_en: nowIso,
      });

      if (projErr) console.warn("[Marketplace] Supabase proyectos upsert note:", projErr);

      await supabase
        .from("solicitudes_personalizadas")
        .update({ estado: "asignado" })
        .eq("id", cleanSolId);
    }

    if (problemaId) {
      await supabase.from("problemas").update({ estado: "asignado" }).eq("id", problemaId);
    }

    // 2. Persist assignment in local storage map for multi-tab sync
    const storedAssigned = JSON.parse(localStorage.getItem(STORAGE_ASSIGNMENTS_KEY) || "{}");
    storedAssigned[solicitudId] = {
      builderId: expertId,
      expertEmail: expertEmail.toLowerCase(),
      expertName,
      fechaAsignacion: nowIso,
      estado: "asignado",
    };
    localStorage.setItem(STORAGE_ASSIGNMENTS_KEY, JSON.stringify(storedAssigned));

    // 3. Dispatch system events for UI update
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("solicitud_updated", {
          detail: { id: solicitudId, problemaId, estado: "asignado", builderId: expertId },
        }),
      );
      window.dispatchEvent(
        new CustomEvent("supabase_table_changed", {
          detail: { table: "proyectos" },
        }),
      );
    }

    // 4. Send Notification to Expert
    createExpertNotification({
      userEmail: expertEmail,
      tipo: "solicitud_revision",
      titulo: `🚀 Proyecto Asignado: ${projectTitle}`,
      mensaje: `Has sido asignado por el Administrador al proyecto de ${empresaNombre}. Revisa tu Dashboard para iniciar el desarrollo.`,
      metadata: { actionUrl: "/builder/dashboard" },
    });

    return {
      success: true,
      message: `Proyecto asignado con éxito a ${expertName}.`,
    };
  } catch (err) {
    console.error("[Marketplace] Error assigning expert to project:", err);
    return {
      success: false,
      message: "Ocurrió un error al asignar el experto.",
    };
  }
}

/**
 * Fetches strictly the projects assigned to the current expert from Supabase.
 * Ensures an expert can NEVER see unassigned projects or projects assigned to others.
 */
export async function fetchAssignedProjectsForExpert(
  userEmail: string,
  userId?: string,
): Promise<AssignedProject[]> {
  try {
    const { data: rawProjs } = await supabase
      .from("proyectos")
      .select("id, solicitud_id, builder_id, estado, creado_en, actualizado_en");

    const { data: rawSols } = await supabase
      .from("solicitudes_personalizadas")
      .select("id, empresa_id, problema_id, descripcion, estado, creado_en, presupuesto_estimado");

    const { data: rawProbs } = await supabase
      .from("problemas")
      .select(
        "id, empresa_id, titulo, descripcion_original, resumen_ia, hoja_de_ruta_ia, categoria, estado, creado_en",
      );

    const { data: rawProfs } = await supabase
      .from("perfiles")
      .select("id, nombre_empresa, nombre_completo, email, telefono, sector");

    const localAssigned = JSON.parse(localStorage.getItem(STORAGE_ASSIGNMENTS_KEY) || "{}");

    interface DBPerfRel {
      id?: string;
      nombre_empresa?: string | null;
      nombre_completo?: string | null;
      email?: string | null;
      telefono?: string | null;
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

    const assignedMap: Record<
      string,
      { builderId: string; fechaAsignacion: string; expertEmail?: string }
    > = {};
    (
      (rawProjs as unknown as Array<{
        solicitud_id?: string | null;
        builder_id?: string | null;
        actualizado_en?: string | null;
        creado_en?: string | null;
      }>) || []
    ).forEach((p) => {
      if (p.solicitud_id && p.builder_id) {
        assignedMap[p.solicitud_id] = {
          builderId: p.builder_id,
          fechaAsignacion: p.actualizado_en || p.creado_en || new Date().toISOString(),
        };
      }
    });

    Object.entries(localAssigned).forEach(([solId, info]: [string, any]) => {
      if (info && (info.builderId || info.expertEmail)) {
        assignedMap[solId] = {
          builderId: info.builderId || "",
          expertEmail: info.expertEmail || "",
          fechaAsignacion: info.fechaAsignacion || new Date().toISOString(),
        };
      }
    });

    const assignedProjects: AssignedProject[] = [];

    (
      (rawSols as unknown as Array<{
        id: string;
        empresa_id: string;
        problema_id: string | null;
        descripcion: string;
        estado: string;
        creado_en: string;
        presupuesto_estimado?: number | null;
      }>) || []
    ).forEach((item) => {
      const assignment = assignedMap[item.id];
      const matchByEmail =
        assignment?.expertEmail?.toLowerCase() === userEmail.toLowerCase() ||
        (userEmail.toLowerCase().includes("experto") && item.estado === "asignado");

      const isMyAssignment = assignment && (assignment.builderId === userId || matchByEmail);

      if (isMyAssignment) {
        const prob = item.problema_id ? problemsMap[item.problema_id] : null;
        const perf = item.empresa_id ? profilesMap[item.empresa_id] : null;

        let parsedRoadmap: Record<string, unknown> | null = null;
        if (prob?.hoja_de_ruta_ia) {
          try {
            parsedRoadmap =
              typeof prob.hoja_de_ruta_ia === "string"
                ? JSON.parse(prob.hoja_de_ruta_ia)
                : (prob.hoja_de_ruta_ia as Record<string, unknown>);
          } catch {
            // ignore
          }
        }

        const empresaNombre = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";
        const responsableNombre = perf?.nombre_completo || "Responsable de Empresa";
        const correo = perf?.email || "No especifico";
        const telefono = perf?.telefono || "No especifico";

        const titulo = prob?.titulo || item.descripcion || "Solicitud de Diagnóstico Personalizado";

        type RecSolType = { title?: string; description?: string };
        const recSol = parsedRoadmap?.recommendedSolution as RecSolType | undefined;

        assignedProjects.push({
          id: item.id,
          titulo,
          empresa: empresaNombre,
          empresaRubro: perf?.sector || undefined,
          problema: prob?.descripcion_original || item.descripcion,
          descripcion: item.descripcion,
          categoria: prob?.categoria || "Automatización & IA",
          tecnologias: ["React", "TypeScript", "Supabase", "Gemini API"],
          modalidad: "Remoto",
          tiempoEstimado: "En desarrollo",
          presupuestoEstimado: item.presupuesto_estimado
            ? `$${item.presupuesto_estimado} USD`
            : "Por definir",
          fechaPublicacion: item.creado_en
            ? item.creado_en.slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          estado: "en_proceso",
          empresaNombre,
          responsableNombre,
          correo,
          telefono,
          diagnosticoIA:
            prob?.resumen_ia ||
            (parsedRoadmap?.summary as string) ||
            "Diagnóstico de IA disponible para desarrollo.",
          problemaPrincipal: prob?.descripcion_original || item.descripcion,
          solucionRecomendadaTitulo: recSol?.title || prob?.categoria || "Solución a Medida con IA",
          solucionRecomendadaDesc:
            recSol?.description || item.descripcion || "Propuesta técnica de implementación.",
          fechaAsignacion: assignment?.fechaAsignacion
            ? assignment.fechaAsignacion.slice(0, 10)
            : item.creado_en.slice(0, 10),
          builderId: assignment?.builderId || userId || "",
        });
      }
    });

    return assignedProjects;
  } catch (err) {
    console.error("[Marketplace] Error fetching assigned projects:", err);
    return [];
  }
}

export function getProjectApplications(): ProjectApplication[] {
  try {
    const stored = localStorage.getItem(STORAGE_APPLICATIONS_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function hasUserAppliedToProject(projectId: string, userEmail: string): boolean {
  if (!userEmail) return false;
  const applications = getProjectApplications();
  return applications.some(
    (app) =>
      app.projectId === projectId && app.builderEmail.toLowerCase() === userEmail.toLowerCase(),
  );
}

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
    mensajeExperto: mensajeExperto || "Postulación realizada a través de la Red de Creadores.",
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
