import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAdminProjectsFn } from "@/lib/server-fns";
import {
  Building2,
  Calendar,
  Clock,
  FileText,
  Search,
  RefreshCw,
  User,
  Mail,
  Phone,
  Sparkles,
  HelpCircle,
  Lightbulb,
  X,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  UserCheck,
  Send,
  Kanban,
  List,
  Check,
  Activity,
  ArrowRight,
  Play,
  Download,
} from "lucide-react";
import {
  fetchRegisteredExperts,
  assignExpertToProject,
  type RegisteredExpert,
} from "@/lib/marketplace";
import {
  getDiagnosisTxtFromStorage,
  generateDiagnosisTxt,
  downloadTxtFile,
} from "@/lib/diagnosisTxtGenerator";

export interface SolicitudProyecto {
  id: string;
  empresaId: string;
  problemaId: string | null;
  empresaNombre: string;
  responsableNombre: string;
  correo: string;
  telefono: string;
  tituloProyecto: string;
  fechaSolicitud: string;
  estado: string;
  descripcionSolicitud: string;
  diagnosticoIA: string;
  problemaPrincipal: string;
  solucionRecomendadaTitulo: string;
  solucionRecomendadaDesc: string;
  presupuestoEstimado?: number | null;
}

export function ProyectosSolicitadosAdmin() {
  const [solicitudes, setSolicitudes] = useState<SolicitudProyecto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEstado, setFilterEstado] = useState("todos");
  const [viewMode, setViewMode] = useState<"pipeline" | "lista">("pipeline");
  const [selectedSolicitud, setSelectedSolicitud] = useState<SolicitudProyecto | null>(null);

  // Assignment Modal States
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [expertsList, setExpertsList] = useState<RegisteredExpert[]>([]);
  const [selectedExpert, setSelectedExpert] = useState<RegisteredExpert | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [assignFeedback, setAssignFeedback] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleDownloadDiagnosis = (sol: SolicitudProyecto) => {
    let content = getDiagnosisTxtFromStorage(sol.id);
    if (!content && sol.problemaId) {
      content = getDiagnosisTxtFromStorage(sol.problemaId);
    }
    if (!content && sol.empresaId) {
      content = getDiagnosisTxtFromStorage(sol.empresaId);
    }

    if (!content) {
      content = generateDiagnosisTxt(null, {
        empresaNombre: sol.empresaNombre,
        fecha: sol.fechaSolicitud,
        problemaPrincipal: sol.problemaPrincipal,
        resumenEjecutivo: sol.diagnosticoIA,
        solucionTitulo: sol.solucionRecomendadaTitulo,
        solucionDescripcion: sol.solucionRecomendadaDesc,
      });
    }

    const cleanName = (sol.empresaNombre || "Empresa").replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `Diagnostico_IA_${cleanName}_${sol.id.slice(0, 8)}.txt`;
    downloadTxtFile(filename, content);
  };

  const fetchSolicitudes = async () => {
    setLoading(true);

    try {
      let rawSols: Array<Record<string, unknown>> = [];
      let rawProbs: Array<Record<string, unknown>> = [];
      let rawProys: Array<Record<string, unknown>> = [];
      let rawProfs: Array<Record<string, unknown>> = [];

      // 1. Primary data source: Fetch directly via server function bypassing client RLS
      try {
        const serverRes = await fetchAdminProjectsFn();
        if (serverRes && serverRes.success) {
          rawSols = serverRes.solicitudes || [];
          rawProbs = serverRes.problemas || [];
          rawProys = serverRes.proyectos || [];
          rawProfs = serverRes.perfiles || [];
        }
      } catch (srvErr) {
        console.warn(
          "[ProyectosSolicitadosAdmin] Server fn warning, trying client fallback:",
          srvErr,
        );
      }

      // 2. Client fallback if server function returned empty or failed
      if (rawSols.length === 0 && rawProbs.length === 0) {
        const { data: solsData } = await supabase
          .from("solicitudes_personalizadas")
          .select(
            "id, empresa_id, problema_id, descripcion, estado, creado_en, presupuesto_estimado",
          )
          .order("creado_en", { ascending: false });
        if (solsData) rawSols = solsData;

        const { data: probsData } = await supabase
          .from("problemas")
          .select(
            "id, empresa_id, titulo, descripcion_original, resumen_ia, hoja_de_ruta_ia, categoria, estado, creado_en",
          )
          .order("creado_en", { ascending: false });
        if (probsData) rawProbs = probsData;

        const { data: proysData } = await supabase
          .from("proyectos")
          .select("id, solicitud_id, builder_id, estado, notas_admin, fecha_limite, creado_en")
          .order("creado_en", { ascending: false });
        if (proysData) rawProys = proysData;

        const { data: profsData } = await supabase
          .from("perfiles")
          .select("id, nombre_empresa, nombre_completo, telefono, sector");
        if (profsData) rawProfs = profsData;
      }

      interface DBPerfRel {
        id?: string;
        nombre_empresa?: string | null;
        nombre_completo?: string | null;
        email?: string | null;
        telefono?: string | null;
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

      interface DBProyRel {
        id: string;
        solicitud_id?: string | null;
        builder_id?: string | null;
        estado?: string | null;
        notas_admin?: string | null;
        fecha_limite?: string | null;
        creado_en?: string | null;
      }

      const profilesMap: Record<string, DBPerfRel> = {};
      (rawProfs as DBPerfRel[]).forEach((p) => {
        if (p && p.id) profilesMap[p.id] = p;
      });

      const problemsMap: Record<string, DBProbRel> = {};
      (rawProbs as DBProbRel[]).forEach((p) => {
        if (p && p.id) problemsMap[p.id] = p;
      });

      const proysBySolId: Record<string, DBProyRel> = {};
      const proysById: Record<string, DBProyRel> = {};
      (rawProys as DBProyRel[]).forEach((pr) => {
        if (pr) {
          if (pr.id) proysById[pr.id] = pr;
          if (pr.solicitud_id) proysBySolId[pr.solicitud_id] = pr;
        }
      });

      let localAssignedMap: Record<
        string,
        { builderId?: string; expertEmail?: string; estado?: string }
      > = {};
      try {
        if (typeof localStorage !== "undefined") {
          localAssignedMap = JSON.parse(localStorage.getItem("sb-project-assignments-v1") || "{}");
        }
      } catch {
        // ignore
      }

      const determineEffectiveState = (
        explicitItemState: string | null | undefined,
        proyRecord: DBProyRel | undefined,
        probRecord: DBProbRel | undefined,
        localAssignment: { builderId?: string; estado?: string } | undefined,
      ): string => {
        const lowerExplicit = (explicitItemState || "").toLowerCase().trim();
        const lowerProy = (proyRecord?.estado || "").toLowerCase().trim();
        const lowerProb = (probRecord?.estado || "").toLowerCase().trim();
        const lowerLocal = (localAssignment?.estado || "").toLowerCase().trim();

        // 1. Check for delivered / completed
        if (
          ["entregado", "completado", "finalizado", "delivered", "completed"].includes(lowerProy) ||
          ["entregado", "completado", "finalizado", "delivered", "completed"].includes(
            lowerExplicit,
          ) ||
          ["entregado", "completado", "finalizado", "delivered", "completed"].includes(
            lowerLocal,
          ) ||
          ["entregado", "completado", "finalizado", "delivered", "completed"].includes(lowerProb)
        ) {
          return "entregado";
        }

        // 2. Check for in development
        if (
          ["en_desarrollo", "en_proceso", "en_progreso", "desarrollo", "in_progress"].includes(
            lowerProy,
          ) ||
          ["en_desarrollo", "en_proceso", "en_progreso", "desarrollo", "in_progress"].includes(
            lowerExplicit,
          ) ||
          ["en_desarrollo", "en_proceso", "en_progreso", "desarrollo", "in_progress"].includes(
            lowerLocal,
          ) ||
          ["en_desarrollo", "en_proceso", "en_progreso", "desarrollo", "in_progress"].includes(
            lowerProb,
          )
        ) {
          return "en_desarrollo";
        }

        // 3. Check for assigned
        const hasBuilder =
          Boolean(proyRecord?.builder_id) ||
          Boolean(localAssignment?.builderId) ||
          lowerProy === "asignado" ||
          lowerExplicit === "asignado" ||
          lowerLocal === "asignado" ||
          lowerProb === "asignado";

        if (hasBuilder) {
          return "asignado";
        }

        return "recibido";
      };

      const mapped: SolicitudProyecto[] = [];

      // Process solicitudes_personalizadas
      (rawSols as DBSolRel[]).forEach((item) => {
        const prob = item.problema_id ? problemsMap[item.problema_id] : null;
        const perf = item.empresa_id ? profilesMap[item.empresa_id] : null;
        const proy = proysBySolId[item.id] || proysById[item.id];
        const local =
          localAssignedMap[item.id] ||
          (item.problema_id ? localAssignedMap[item.problema_id] : undefined) ||
          (item.problema_id ? localAssignedMap["prob-" + item.problema_id] : undefined);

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

        const empresa = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";
        const responsable = perf?.nombre_completo || "Responsable de Empresa";
        const telefono = perf?.telefono || "No especificado";
        const correo = perf?.nombre_completo?.includes("@")
          ? perf.nombre_completo
          : "Contacto MYPE";

        const titulo = prob?.titulo || item.descripcion || "Solicitud de Diagnóstico Personalizado";

        type RecSolType = { title?: string; description?: string };
        const recSol = parsedRoadmap?.recommendedSolution as RecSolType | undefined;

        const effectiveState = determineEffectiveState(item.estado, proy, prob || undefined, local);

        mapped.push({
          id: item.id,
          empresaId: item.empresa_id,
          problemaId: item.problema_id,
          empresaNombre: empresa,
          responsableNombre: responsable,
          correo,
          telefono,
          tituloProyecto: titulo,
          fechaSolicitud: item.creado_en || new Date().toISOString(),
          estado: effectiveState,
          descripcionSolicitud: item.descripcion,
          diagnosticoIA:
            prob?.resumen_ia ||
            (parsedRoadmap?.summary as string) ||
            "Diagnóstico generado por la IA de HiCoworker.",
          problemaPrincipal:
            prob?.descripcion_original || "Problema no especificado en el formulario.",
          solucionRecomendadaTitulo: recSol?.title || prob?.categoria || "Solución a Medida con IA",
          solucionRecomendadaDesc:
            recSol?.description ||
            item.descripcion ||
            "Propuesta técnica de implementación generada tras análisis de requerimientos.",
          presupuestoEstimado: item.presupuesto_estimado,
        });
      });

      // Process standalone problemas (diagnostics created by MYPEs)
      const existingProblemIds = new Set(mapped.map((m) => m.problemaId).filter(Boolean));
      (rawProbs as DBProbRel[]).forEach((prob) => {
        if (prob.id && !existingProblemIds.has(prob.id)) {
          const perf = prob.empresa_id ? profilesMap[prob.empresa_id] : null;
          const proy =
            proysBySolId[prob.id] || proysBySolId["prob-" + prob.id] || proysById[prob.id];
          const local = localAssignedMap["prob-" + prob.id] || localAssignedMap[prob.id];

          let parsedRoadmap: Record<string, unknown> | null = null;
          if (prob.hoja_de_ruta_ia) {
            try {
              parsedRoadmap =
                typeof prob.hoja_de_ruta_ia === "string"
                  ? JSON.parse(prob.hoja_de_ruta_ia)
                  : (prob.hoja_de_ruta_ia as Record<string, unknown>);
            } catch {
              // ignore
            }
          }

          const empresa = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";
          const responsable = perf?.nombre_completo || "Responsable de Empresa";
          const telefono = perf?.telefono || "No especificado";
          const correo = perf?.nombre_completo?.includes("@")
            ? perf.nombre_completo
            : "Contacto MYPE";

          const titulo = prob.titulo || "Solicitud de Diagnóstico Personalizado";
          type RecSolType = { title?: string; description?: string };
          const recSol = parsedRoadmap?.recommendedSolution as RecSolType | undefined;

          const effectiveState = determineEffectiveState(prob.estado, proy, prob, local);

          mapped.push({
            id: "prob-" + prob.id,
            empresaId: prob.empresa_id || "",
            problemaId: prob.id,
            empresaNombre: empresa,
            responsableNombre: responsable,
            correo,
            telefono,
            tituloProyecto: titulo,
            fechaSolicitud: prob.creado_en || new Date().toISOString(),
            estado: effectiveState,
            descripcionSolicitud:
              prob.descripcion_original || "Diagnóstico publicado para cotización.",
            diagnosticoIA:
              prob.resumen_ia ||
              (parsedRoadmap?.summary as string) ||
              "Diagnóstico generado por la IA de HiCoworker.",
            problemaPrincipal: prob.descripcion_original || "Problema no especificado.",
            solucionRecomendadaTitulo:
              recSol?.title || prob.categoria || "Solución a Medida con IA",
            solucionRecomendadaDesc:
              recSol?.description || "Propuesta técnica de implementación generada tras análisis.",
          });
        }
      });

      // Process standalone proyectos table rows
      const mappedIds = new Set(mapped.map((m) => m.id));
      (rawProys as DBProyRel[]).forEach((pr) => {
        if (
          pr &&
          pr.id &&
          !mappedIds.has(pr.id) &&
          (!pr.solicitud_id || !mappedIds.has(pr.solicitud_id))
        ) {
          const local =
            localAssignedMap[pr.id] ||
            (pr.solicitud_id ? localAssignedMap[pr.solicitud_id] : undefined);
          const effectiveState = determineEffectiveState(pr.estado, pr, undefined, local);

          mapped.push({
            id: pr.id,
            empresaId: "",
            problemaId: null,
            empresaNombre: "Empresa MYPE",
            responsableNombre: "Responsable de Empresa",
            correo: "Contacto MYPE",
            telefono: "No especificado",
            tituloProyecto: pr.notas_admin || "Proyecto en Desarrollo",
            fechaSolicitud: pr.creado_en || new Date().toISOString(),
            estado: effectiveState,
            descripcionSolicitud: "Proyecto registrado en la plataforma.",
            diagnosticoIA: "Diagnóstico de IA disponible para desarrollo.",
            problemaPrincipal: "Proyecto asignado a experto.",
            solucionRecomendadaTitulo: "Desarrollo y Solución con IA",
            solucionRecomendadaDesc: "Proyecto en ejecución por la red de expertos.",
          });
        }
      });

      setSolicitudes(mapped);
    } catch (err) {
      console.error("[ProyectosSolicitadosAdmin] Error in fetchSolicitudes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolicitudes();

    const handleRefresh = () => {
      fetchSolicitudes();
    };

    window.addEventListener("solicitud_created", handleRefresh);
    window.addEventListener("solicitud_updated", handleRefresh);
    window.addEventListener("supabase_table_changed", handleRefresh);

    let channelObj: ReturnType<typeof supabase.channel> | null = null;
    try {
      if (typeof supabase.channel === "function") {
        channelObj = supabase
          .channel("public:solicitudes_and_problemas:proyectos")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "solicitudes_personalizadas" },
            () => {
              fetchSolicitudes();
            },
          )
          .on("postgres_changes", { event: "*", schema: "public", table: "problemas" }, () => {
            fetchSolicitudes();
          })
          .subscribe();
      }
    } catch (e) {
      console.warn("[ProyectosSolicitadosAdmin] Realtime channel warning:", e);
    }

    return () => {
      window.removeEventListener("solicitud_created", handleRefresh);
      window.removeEventListener("solicitud_updated", handleRefresh);
      window.removeEventListener("supabase_table_changed", handleRefresh);
      if (channelObj && typeof channelObj.unsubscribe === "function") {
        channelObj.unsubscribe();
      }
    };
  }, []);

  const handleOpenAssignModal = async () => {
    setAssignFeedback(null);
    setSelectedExpert(null);
    setAssignModalOpen(true);
    const experts = await fetchRegisteredExperts();
    setExpertsList(experts);
  };

  const handleConfirmAssignment = async () => {
    if (!selectedSolicitud || !selectedExpert) return;
    setAssigning(true);
    setAssignFeedback(null);

    const res = await assignExpertToProject({
      solicitudId: selectedSolicitud.id,
      problemaId: selectedSolicitud.problemaId,
      expertId: selectedExpert.id,
      expertEmail: selectedExpert.email,
      expertName: selectedExpert.nombre,
      projectTitle: selectedSolicitud.tituloProyecto,
      empresaNombre: selectedSolicitud.empresaNombre,
    });

    if (res.success) {
      setAssignFeedback(res.message);
      const updated: SolicitudProyecto = { ...selectedSolicitud, estado: "asignado" };
      setSelectedSolicitud(updated);
      setSolicitudes((prev) => prev.map((s) => (s.id === selectedSolicitud.id ? updated : s)));
      setTimeout(() => {
        setAssignModalOpen(false);
        setAssigning(false);
      }, 1200);
    } else {
      setAssignFeedback(res.message);
      setAssigning(false);
    }
  };

  // Explicit Status Change Action
  const handleUpdateProjectStatus = async (
    sol: SolicitudProyecto,
    nuevoEstado: "recibido" | "asignado" | "en_desarrollo" | "entregado",
  ) => {
    setUpdatingId(sol.id);
    try {
      const cleanSolId = sol.id.startsWith("prob-") ? null : sol.id;

      // Map UI state to valid DB enum values for solicitudes_personalizadas:
      // "recibido" | "en_revision" | "asignado" | "en_progreso" | "entregado" | "cancelado"
      const solDbEstado = nuevoEstado === "en_desarrollo" ? "en_progreso" : nuevoEstado;

      if (cleanSolId) {
        const { error: solErr } = await supabase
          .from("solicitudes_personalizadas")
          .update({ estado: solDbEstado as Database["public"]["Enums"]["estado_solicitud"] })
          .eq("id", cleanSolId);
        if (solErr) {
          console.warn(
            "[ProyectosSolicitadosAdmin] DB update warning for solicitud:",
            solErr.message,
          );
          // Fallback update in local storage mock if table update fails or RLS applies
          try {
            const raw = localStorage.getItem("sb-mock-table-solicitudes_personalizadas");
            if (raw) {
              const list = JSON.parse(raw);
              const idx = list.findIndex((x: { id: string }) => x.id === cleanSolId);
              if (idx !== -1) {
                list[idx].estado = solDbEstado;
                localStorage.setItem(
                  "sb-mock-table-solicitudes_personalizadas",
                  JSON.stringify(list),
                );
              }
            }
          } catch {
            // ignore
          }
        }
      }

      if (sol.problemaId) {
        // Map UI state to valid DB enum values for problemas:
        // "en_progreso" | "completado" | "abandonado" | "publicado"
        const probEstado = nuevoEstado === "entregado" ? "completado" : "en_progreso";
        const { error: probErr } = await supabase
          .from("problemas")
          .update({ estado: probEstado as Database["public"]["Enums"]["estado_diagnostico"] })
          .eq("id", sol.problemaId);
        if (probErr) {
          console.warn(
            "[ProyectosSolicitadosAdmin] DB update warning for problema:",
            probErr.message,
          );
          try {
            const raw = localStorage.getItem("sb-mock-table-problemas");
            if (raw) {
              const list = JSON.parse(raw);
              const idx = list.findIndex((x: { id: string }) => x.id === sol.problemaId);
              if (idx !== -1) {
                list[idx].estado = probEstado;
                localStorage.setItem("sb-mock-table-problemas", JSON.stringify(list));
              }
            }
          } catch {
            // ignore
          }
        }
      }

      const updated: SolicitudProyecto = { ...sol, estado: nuevoEstado };
      if (selectedSolicitud && selectedSolicitud.id === sol.id) {
        setSelectedSolicitud(updated);
      }
      setSolicitudes((prev) => prev.map((s) => (s.id === sol.id ? updated : s)));

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("solicitud_updated", {
            detail: { id: sol.id, problemaId: sol.problemaId, estado: nuevoEstado },
          }),
        );
        window.dispatchEvent(
          new CustomEvent("supabase_table_changed", {
            detail: { table: "solicitudes_personalizadas" },
          }),
        );
      }
    } catch (err) {
      console.error("[ProyectosSolicitadosAdmin] Error updating project status:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const getPipelineColumnKey = (
    estado: string,
  ): "recibido" | "asignado" | "en_desarrollo" | "entregado" => {
    const e = (estado || "").toLowerCase();
    if (e === "asignado" || e === "seleccionado") return "asignado";
    if (
      e === "en_desarrollo" ||
      e === "en_proceso" ||
      e === "en_evaluacion" ||
      e === "en_revision" ||
      e === "en_progreso"
    )
      return "en_desarrollo";
    if (e === "entregado" || e === "finalizado") return "entregado";
    return "recibido";
  };

  const filteredSolicitudes = solicitudes.filter((sol) => {
    const matchesSearch =
      sol.empresaNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sol.tituloProyecto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sol.responsableNombre.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesEstado =
      filterEstado === "todos" ||
      sol.estado === filterEstado ||
      getPipelineColumnKey(sol.estado) === filterEstado;

    return matchesSearch && matchesEstado;
  });

  const PIPELINE_COLUMNS: Array<{
    key: "recibido" | "asignado" | "en_desarrollo" | "entregado";
    label: string;
    description: string;
    badgeBg: string;
    badgeText: string;
    borderColor: string;
  }> = [
    {
      key: "recibido",
      label: "Recibido",
      description: "Diagnósticos e ingresos recientes",
      badgeBg: "bg-amber-500/10",
      badgeText: "text-amber-600 dark:text-amber-400",
      borderColor: "border-amber-500/30",
    },
    {
      key: "asignado",
      label: "Asignado",
      description: "Experto o Builder asignado",
      badgeBg: "bg-blue-500/10",
      badgeText: "text-blue-600 dark:text-blue-400",
      borderColor: "border-blue-500/30",
    },
    {
      key: "en_desarrollo",
      label: "En Desarrollo",
      description: "Fase de construcción activa",
      badgeBg: "bg-indigo-500/10",
      badgeText: "text-indigo-600 dark:text-indigo-400",
      borderColor: "border-indigo-500/30",
    },
    {
      key: "entregado",
      label: "Entregado",
      description: "Proyecto finalizado y entregado",
      badgeBg: "bg-emerald-500/10",
      badgeText: "text-emerald-600 dark:text-emerald-400",
      borderColor: "border-emerald-500/30",
    },
  ];

  const getStatusBadge = (estado: string) => {
    switch (getPipelineColumnKey(estado)) {
      case "recibido":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Clock className="h-3 w-3" />
            Recibido
          </span>
        );
      case "asignado":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <UserCheck className="h-3 w-3" />
            Asignado
          </span>
        );
      case "en_desarrollo":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <RefreshCw className="h-3 w-3 animate-spin" />
            En Desarrollo
          </span>
        );
      case "entregado":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="h-3 w-3" />
            Entregado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground border border-border">
            {estado}
          </span>
        );
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("es-PE", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card border border-border p-4 rounded-2xl shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold tracking-tight">Pipeline de Proyectos</h2>
            <p className="text-xs text-muted-foreground">
              Flujo operativo de solicitudes de empresas MYPE y proyectos asignados.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Switcher */}
          <div className="flex items-center p-1 rounded-full border border-border bg-background">
            <button
              onClick={() => setViewMode("pipeline")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === "pipeline"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Pipeline</span>
            </button>
            <button
              onClick={() => setViewMode("lista")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === "lista"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Lista</span>
            </button>
          </div>

          <button
            onClick={fetchSolicitudes}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-background px-4 text-xs font-medium hover:bg-muted cursor-pointer shrink-0 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar por empresa, responsable o título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 rounded-full border border-border bg-card pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {["todos", "recibido", "asignado", "en_desarrollo", "entregado"].map((est) => (
            <button
              key={est}
              onClick={() => setFilterEstado(est)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap capitalize ${
                filterEstado === est
                  ? "bg-foreground text-background font-semibold"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              {est === "todos"
                ? `Todos (${solicitudes.length})`
                : est === "en_desarrollo"
                  ? "En Desarrollo"
                  : est.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground space-y-3 bg-card rounded-2xl border border-border">
          <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          <p className="text-xs">Cargando pipeline de proyectos desde Supabase...</p>
        </div>
      ) : filteredSolicitudes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center bg-card rounded-2xl border border-border p-6">
          <ShieldAlert className="h-10 w-10 text-muted-foreground/60 mb-3" />
          <h3 className="text-sm font-semibold">No se encontraron proyectos</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            {searchTerm
              ? "No existen solicitudes que coincidan con los filtros de búsqueda."
              : "Las solicitudes ingresadas por empresas aparecerán automáticamente en el Pipeline."}
          </p>
        </div>
      ) : viewMode === "pipeline" ? (
        /* MÓDULO 2: VISUAL KANBAN PIPELINE */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {PIPELINE_COLUMNS.map((col) => {
            const colProjects = filteredSolicitudes.filter(
              (s) => getPipelineColumnKey(s.estado) === col.key,
            );

            return (
              <div
                key={col.key}
                className="flex flex-col rounded-2xl border border-border bg-card/60 p-4 space-y-4 min-h-[500px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-border/80">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-foreground">{col.label}</h3>
                      <span
                        className={`inline-flex items-center justify-center h-5 px-2 rounded-full text-xs font-extrabold ${col.badgeBg} ${col.badgeText} border ${col.borderColor}`}
                      >
                        {colProjects.length}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{col.description}</p>
                  </div>
                </div>

                {/* Column Cards Container */}
                <div className="flex-1 space-y-3 overflow-y-auto max-h-[650px] pr-1">
                  {colProjects.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-border/70 rounded-xl space-y-1 my-auto">
                      <p className="text-xs font-medium text-muted-foreground">Sin proyectos</p>
                      <p className="text-[10px] text-muted-foreground/70">En esta columna</p>
                    </div>
                  ) : (
                    colProjects.map((sol) => (
                      <div
                        key={sol.id}
                        className="group relative rounded-xl border border-border bg-card p-4 hover:border-primary/50 hover:shadow-md transition-all space-y-3"
                      >
                        {/* Empresa Name & Status */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary truncate">
                            <Building2 className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{sol.empresaNombre}</span>
                          </div>
                          {getStatusBadge(sol.estado)}
                        </div>

                        {/* Title & Description */}
                        <div
                          onClick={() => setSelectedSolicitud(sol)}
                          className="cursor-pointer space-y-1"
                        >
                          <h4 className="text-xs font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                            {sol.tituloProyecto}
                          </h4>
                          <p className="text-[11px] text-muted-foreground line-clamp-2">
                            {sol.descripcionSolicitud}
                          </p>
                        </div>

                        {/* Date & Details Action */}
                        <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 shrink-0" />
                            {formatDate(sol.fechaSolicitud)}
                          </span>

                          <button
                            type="button"
                            onClick={() => setSelectedSolicitud(sol)}
                            className="font-bold text-primary flex items-center gap-0.5 hover:underline cursor-pointer"
                          >
                            Ver Detalle
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Explicit Status Action Controls */}
                        <div className="pt-2 border-t border-border/40 flex items-center justify-between gap-1">
                          <span className="text-[10px] font-medium text-muted-foreground">
                            Mover a:
                          </span>
                          <select
                            value={getPipelineColumnKey(sol.estado)}
                            onChange={(e) =>
                              handleUpdateProjectStatus(
                                sol,
                                e.target.value as
                                  "recibido" | "asignado" | "en_desarrollo" | "entregado",
                              )
                            }
                            disabled={updatingId === sol.id}
                            className="h-7 rounded-lg border border-border bg-background px-2 text-[10px] font-semibold text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/40"
                          >
                            <option value="recibido">1. Recibido</option>
                            <option value="asignado">2. Asignado</option>
                            <option value="en_desarrollo">3. En Desarrollo</option>
                            <option value="entregado">4. Entregado</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VISTA LISTA GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSolicitudes.map((sol) => (
            <div
              key={sol.id}
              onClick={() => setSelectedSolicitud(sol)}
              className="group relative rounded-2xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                    <Building2 className="h-4 w-4 shrink-0" />
                    <span className="truncate max-w-[180px]">{sol.empresaNombre}</span>
                  </div>
                  {getStatusBadge(sol.estado)}
                </div>

                <div>
                  <h3 className="text-sm font-bold tracking-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {sol.tituloProyecto}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {sol.descripcionSolicitud}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>{formatDate(sol.fechaSolicitud)}</span>
                </div>
                <span className="flex items-center gap-1 font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                  Ver Detalle
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail View with MÓDULO 4: ACTIVIDAD DEL PROYECTO */}
      {selectedSolicitud && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl space-y-6 my-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border/80 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    Solicitud de Proyecto
                  </span>
                  {getStatusBadge(selectedSolicitud.estado)}
                </div>
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  {selectedSolicitud.tituloProyecto}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  ID: <span className="font-mono">{selectedSolicitud.id}</span>
                </p>
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => handleDownloadDiagnosis(selectedSolicitud)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs shadow-xs hover:opacity-90 transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Descargar Diagnóstico</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSelectedSolicitud(null)}
                className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Datos de Contacto de la Empresa */}
            <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-primary" />
                Información de la Empresa
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Empresa / Negocio</span>
                  <span className="font-semibold text-foreground">
                    {selectedSolicitud.empresaNombre}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">Responsable</span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <User className="h-3 w-3 text-muted-foreground" />
                    {selectedSolicitud.responsableNombre}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Correo Electrónico
                  </span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {selectedSolicitud.correo}
                  </span>
                </div>

                <div>
                  <span className="text-muted-foreground block text-[11px]">Teléfono</span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <Phone className="h-3 w-3 text-muted-foreground" />
                    {selectedSolicitud.telefono}
                  </span>
                </div>

                <div className="sm:col-span-2">
                  <span className="text-muted-foreground block text-[11px]">
                    Fecha de Solicitud
                  </span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    {formatDate(selectedSolicitud.fechaSolicitud)}
                  </span>
                </div>
              </div>
            </div>

            {/* Diagnóstico e Inteligencia Artificial */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span>Problema Principal Identificado</span>
                </div>
                <p className="text-xs text-foreground/90 leading-relaxed pl-6">
                  {selectedSolicitud.problemaPrincipal}
                </p>
              </div>

              <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xs">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>Diagnóstico Generado por la IA</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadDiagnosis(selectedSolicitud)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Descargar Diagnóstico (.TXT)</span>
                  </button>
                </div>
                <p className="text-xs text-foreground/90 leading-relaxed pl-6">
                  {selectedSolicitud.diagnosticoIA}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                  <Lightbulb className="h-4 w-4 shrink-0" />
                  <span>Solución Recomendada por la IA</span>
                </div>
                <div className="pl-6 space-y-1">
                  <h4 className="text-xs font-bold text-foreground">
                    {selectedSolicitud.solucionRecomendadaTitulo}
                  </h4>
                  <p className="text-xs text-foreground/90 leading-relaxed">
                    {selectedSolicitud.solucionRecomendadaDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* MÓDULO 4: ACTIVIDAD DEL PROYECTO (Historial / Timeline Real) */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-wider">
                <Activity className="h-4 w-4 text-primary" />
                <span>Actividad del Proyecto (Línea de Tiempo)</span>
              </div>

              <div className="relative pl-6 space-y-4 border-l-2 border-border/80">
                {/* Event 1: Solicitud creada */}
                <div className="relative space-y-0.5">
                  <div className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500 flex items-center justify-center text-[10px] font-bold">
                    <Clock className="h-2.5 w-2.5" />
                  </div>
                  <h5 className="text-xs font-bold text-foreground">Solicitud creada</h5>
                  <p className="text-[11px] text-muted-foreground">
                    Empresa {selectedSolicitud.empresaNombre} registró la necesidad inicial.
                  </p>
                  <span className="text-[10px] text-muted-foreground/70 font-mono">
                    {formatDate(selectedSolicitud.fechaSolicitud)}
                  </span>
                </div>

                {/* Event 2: Diagnóstico IA generado */}
                {selectedSolicitud.diagnosticoIA && (
                  <div className="relative space-y-0.5">
                    <div className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500 flex items-center justify-center text-[10px] font-bold">
                      <Sparkles className="h-2.5 w-2.5" />
                    </div>
                    <h5 className="text-xs font-bold text-foreground">Diagnóstico IA generado</h5>
                    <p className="text-[11px] text-muted-foreground">
                      Análisis de requerimientos y propuesta técnica procesada automáticamente.
                    </p>
                    <span className="text-[10px] text-muted-foreground/70 font-mono">
                      {formatDate(selectedSolicitud.fechaSolicitud)}
                    </span>
                  </div>
                )}

                {/* Event 3: Solicitud publicada */}
                <div className="relative space-y-0.5">
                  <div className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-primary/20 text-primary border border-primary flex items-center justify-center text-[10px] font-bold">
                    <Send className="h-2.5 w-2.5" />
                  </div>
                  <h5 className="text-xs font-bold text-foreground">
                    Solicitud publicada en Marketplace
                  </h5>
                  <p className="text-[11px] text-muted-foreground">
                    Proyecto habilitado para revisión y postulación de expertos.
                  </p>
                  <span className="text-[10px] text-muted-foreground/70 font-mono">
                    {formatDate(selectedSolicitud.fechaSolicitud)}
                  </span>
                </div>

                {/* Event 4: Experto Asignado */}
                {(selectedSolicitud.estado === "asignado" ||
                  selectedSolicitud.estado === "en_desarrollo" ||
                  selectedSolicitud.estado === "entregado") && (
                  <div className="relative space-y-0.5">
                    <div className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500 flex items-center justify-center text-[10px] font-bold">
                      <UserCheck className="h-2.5 w-2.5" />
                    </div>
                    <h5 className="text-xs font-bold text-foreground">Experto asignado</h5>
                    <p className="text-[11px] text-muted-foreground">
                      El administrador asignó un creador calificado al proyecto.
                    </p>
                  </div>
                )}

                {/* Event 5: En desarrollo */}
                {(selectedSolicitud.estado === "en_desarrollo" ||
                  selectedSolicitud.estado === "entregado") && (
                  <div className="relative space-y-0.5">
                    <div className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500 flex items-center justify-center text-[10px] font-bold">
                      <Play className="h-2.5 w-2.5" />
                    </div>
                    <h5 className="text-xs font-bold text-foreground">Construcción en progreso</h5>
                    <p className="text-[11px] text-muted-foreground">
                      El experto está desarrollando la solución solicitada.
                    </p>
                  </div>
                )}

                {/* Event 6: Entregado */}
                {selectedSolicitud.estado === "entregado" && (
                  <div className="relative space-y-0.5">
                    <div className="absolute -left-[31px] top-0.5 h-4 w-4 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500 flex items-center justify-center text-[10px] font-bold">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                    </div>
                    <h5 className="text-xs font-bold text-foreground">Proyecto entregado</h5>
                    <p className="text-[11px] text-muted-foreground">
                      Solución completada y entregada con éxito a la empresa.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/60">
              <div className="flex flex-wrap items-center gap-2">
                {/* BOTÓN ASIGNAR EXPERTO */}
                <button
                  type="button"
                  onClick={handleOpenAssignModal}
                  className="inline-flex h-9 px-4 items-center gap-2 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition-all cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Asignar Experto</span>
                </button>

                {/* Mover estado rápido */}
                <div className="flex items-center gap-1.5 bg-muted/60 px-3 py-1 rounded-full border border-border text-xs font-medium">
                  <span className="text-muted-foreground text-[11px]">Estado:</span>
                  <select
                    value={getPipelineColumnKey(selectedSolicitud.estado)}
                    onChange={(e) =>
                      handleUpdateProjectStatus(
                        selectedSolicitud,
                        e.target.value as "recibido" | "asignado" | "en_desarrollo" | "entregado",
                      )
                    }
                    disabled={updatingId === selectedSolicitud.id}
                    className="bg-transparent font-bold text-foreground focus:outline-none cursor-pointer"
                  >
                    <option value="recibido">1. Recibido</option>
                    <option value="asignado">2. Asignado</option>
                    <option value="en_desarrollo">3. En Desarrollo</option>
                    <option value="entregado">4. Entregado</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSolicitud(null)}
                className="h-9 px-5 rounded-full bg-foreground text-background text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-MODAL ASIGNACIÓN DE EXPERTO */}
      {assignModalOpen && selectedSolicitud && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-card p-6 space-y-5 shadow-2xl my-auto">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="absolute top-4 right-4 h-8 w-8 rounded-full border border-border bg-muted/40 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  <UserCheck className="h-3 w-3" /> Asignación de Proyecto
                </span>
              </div>
              <h3 className="text-lg font-bold text-foreground">
                Asignar Experto a: {selectedSolicitud.empresaNombre}
              </h3>
              <p className="text-xs text-muted-foreground">
                Selecciona un creador registrado para asignarle el desarrollo de{" "}
                {selectedSolicitud.tituloProyecto}.
              </p>
            </div>

            {/* EXPERTS LIST */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {expertsList.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground border border-border rounded-2xl">
                  No hay expertos registrados en la red.
                </div>
              ) : (
                expertsList.map((exp) => {
                  const isSelected = selectedExpert?.id === exp.id;

                  return (
                    <div
                      key={exp.id}
                      onClick={() => setSelectedExpert(exp)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? "border-primary bg-primary/10 ring-2 ring-primary/40 shadow-xs"
                          : "border-border/80 bg-background/50 hover:bg-muted/40"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-foreground">{exp.nombre}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              exp.estado === "Disponible"
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                            }`}
                          >
                            {exp.estado}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{exp.email}</p>
                        <p className="text-[10px] font-mono text-primary font-medium">
                          {exp.especialidad}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {assignFeedback && (
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold text-center">
                {assignFeedback}
              </div>
            )}

            {/* CONFIRMATION ACTIONS */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-border/60">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 rounded-full border border-border text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!selectedExpert || assigning}
                onClick={handleConfirmAssignment}
                className="inline-flex h-9 px-6 items-center gap-2 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-md hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
              >
                {assigning ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Asignando...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Confirmar Asignación
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
