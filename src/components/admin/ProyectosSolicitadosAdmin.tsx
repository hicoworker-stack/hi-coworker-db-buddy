import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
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
} from "lucide-react";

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
  const [selectedSolicitud, setSelectedSolicitud] = useState<SolicitudProyecto | null>(null);

  const fetchSolicitudes = async () => {
    setLoading(true);

    try {
      // ── 1. Query solicitudes_personalizadas from Supabase ──
      const { data: rawSols, error: solErr } = await supabase
        .from("solicitudes_personalizadas")
        .select("id, empresa_id, problema_id, descripcion, estado, creado_en, presupuesto_estimado")
        .order("creado_en", { ascending: false });

      if (solErr) {
        console.error("[ProyectosSolicitadosAdmin] Error fetching solicitudes_personalizadas:", solErr);
      }

      // ── 2. Query problemas from Supabase ──
      const { data: rawProbs, error: probErr } = await supabase
        .from("problemas")
        .select("id, empresa_id, titulo, descripcion_original, resumen_ia, hoja_de_ruta_ia, categoria, estado, creado_en")
        .order("creado_en", { ascending: false });

      if (probErr) {
        console.error("[ProyectosSolicitadosAdmin] Error fetching problemas:", probErr);
      }

      // ── 3. Query perfiles from Supabase ──
      const { data: rawProfs, error: profErr } = await supabase
        .from("perfiles")
        .select("id, nombre_empresa, nombre_completo, email, telefono");

      if (profErr) {
        console.error("[ProyectosSolicitadosAdmin] Error fetching perfiles:", profErr);
      }

      // Build lookup maps for perfiles and problemas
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

      const profilesMap: Record<string, DBPerfRel> = {};
      ((rawProfs as unknown as DBPerfRel[]) || []).forEach((p) => {
        if (p.id) profilesMap[p.id] = p;
      });

      const problemsMap: Record<string, DBProbRel> = {};
      ((rawProbs as unknown as DBProbRel[]) || []).forEach((p) => {
        if (p.id) problemsMap[p.id] = p;
      });

      const mapped: SolicitudProyecto[] = [];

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

        let parsedRoadmap: Record<string, unknown> | null = null;
        if (prob?.hoja_de_ruta_ia) {
          try {
            parsedRoadmap =
              typeof prob.hoja_de_ruta_ia === "string"
                ? JSON.parse(prob.hoja_de_ruta_ia)
                : (prob.hoja_de_ruta_ia as Record<string, unknown>);
          } catch {
            // ignore parse errors
          }
        }

        const empresa = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";
        const responsable = perf?.nombre_completo || "Responsable de Empresa";
        const telefono = perf?.telefono || "No especificado";
        const correo = perf?.email || "No especificado";

        const titulo = prob?.titulo || item.descripcion || "Solicitud de Diagnóstico Personalizado";

        type RecSolType = { title?: string; description?: string };
        const recSol = parsedRoadmap?.recommendedSolution as RecSolType | undefined;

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
          estado: item.estado || "recibido",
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

      // Merge historical problemas not already mapped via solicitudes_personalizadas
      const existingProblemIds = new Set(mapped.map((m) => m.problemaId).filter(Boolean));
      ((rawProbs as unknown as DBProbRel[]) || []).forEach((prob) => {
        if (prob.id && !existingProblemIds.has(prob.id)) {
          const perf = prob.empresa_id ? profilesMap[prob.empresa_id] : null;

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
          const correo = perf?.email || "No especificado";

          const titulo = prob.titulo || "Solicitud de Diagnóstico Personalizado";
          type RecSolType = { title?: string; description?: string };
          const recSol = parsedRoadmap?.recommendedSolution as RecSolType | undefined;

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
            estado: prob.estado === "publicado" ? "recibido" : prob.estado || "recibido",
            descripcionSolicitud: prob.descripcion_original || "Diagnóstico publicado para cotización.",
            diagnosticoIA:
              prob.resumen_ia ||
              (parsedRoadmap?.summary as string) ||
              "Diagnóstico generado por la IA de HiCoworker.",
            problemaPrincipal: prob.descripcion_original || "Problema no especificado.",
            solucionRecomendadaTitulo: recSol?.title || prob.categoria || "Solución a Medida con IA",
            solucionRecomendadaDesc:
              recSol?.description || "Propuesta técnica de implementación generada tras análisis.",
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
      window.removeEventListener("supabase_table_changed", handleRefresh);
      if (channelObj && typeof channelObj.unsubscribe === "function") {
        channelObj.unsubscribe();
      }
    };
  }, []);

  const filteredSolicitudes = solicitudes.filter((sol) => {
    const matchesSearch =
      sol.empresaNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sol.tituloProyecto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sol.responsableNombre.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesEstado = filterEstado === "todos" || sol.estado === filterEstado;
    return matchesSearch && matchesEstado;
  });

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case "recibido":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Clock className="h-3 w-3" />
            Recibido
          </span>
        );
      case "en_evaluacion":
      case "en_revision":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <RefreshCw className="h-3 w-3 animate-spin" />
            En Evaluación
          </span>
        );
      case "aprobado":
      case "seleccionado":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            Aprobado
          </span>
        );
      case "rechazado":
      case "desestimado":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
            Desestimado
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
      return new Date(dateStr).toLocaleDateString("es-ES", {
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

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleMarkAsReviewed = async (sol: SolicitudProyecto) => {
    setUpdatingId(sol.id);
    try {
      const cleanSolId = sol.id.startsWith("prob-") ? null : sol.id;

      if (cleanSolId) {
        const { error: solErr } = await supabase
          .from("solicitudes_personalizadas")
          .update({ estado: "en_revision" })
          .eq("id", cleanSolId);
        if (solErr) console.error("[ProyectosSolicitadosAdmin] Error updating solicitud:", solErr);
      }

      if (sol.problemaId) {
        const { error: probErr } = await supabase
          .from("problemas")
          .update({ estado: "completado" })
          .eq("id", sol.problemaId);
        if (probErr) console.error("[ProyectosSolicitadosAdmin] Error updating problema:", probErr);
      }

      const updated: SolicitudProyecto = { ...sol, estado: "en_revision" };
      setSelectedSolicitud(updated);
      setSolicitudes((prev) => prev.map((s) => (s.id === sol.id ? updated : s)));

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("solicitud_updated", {
            detail: { id: sol.id, problemaId: sol.problemaId, estado: "en_revision" },
          }),
        );
        window.dispatchEvent(
          new CustomEvent("supabase_table_changed", {
            detail: { table: "solicitudes_personalizadas" },
          }),
        );
      }
    } catch (err) {
      console.error("[ProyectosSolicitadosAdmin] Error marking request as reviewed:", err);
    } finally {
      setUpdatingId(null);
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
            <h2 className="text-base font-bold tracking-tight">Proyectos Solicitados</h2>
            <p className="text-xs text-muted-foreground">
              Solicitudes generadas automáticamente por empresas tras recibir su diagnóstico de IA.
            </p>
          </div>
        </div>

        <button
          onClick={fetchSolicitudes}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-background px-4 text-xs font-medium hover:bg-muted cursor-pointer shrink-0 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
          <span>Actualizar Solicitudes</span>
        </button>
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
          {["todos", "recibido", "en_evaluacion", "aprobado", "rechazado"].map((est) => (
            <button
              key={est}
              onClick={() => setFilterEstado(est)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap capitalize ${
                filterEstado === est
                  ? "bg-foreground text-background font-semibold"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted"
              }`}
            >
              {est === "todos" ? `Todos (${solicitudes.length})` : est.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Cards List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground space-y-3 bg-card rounded-2xl border border-border">
          <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          <p className="text-xs">Cargando proyectos solicitados desde Supabase...</p>
        </div>
      ) : filteredSolicitudes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center bg-card rounded-2xl border border-border p-6">
          <ShieldAlert className="h-10 w-10 text-muted-foreground/60 mb-3" />
          <h3 className="text-sm font-semibold">No se encontraron solicitudes</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            {searchTerm
              ? "No existen solicitudes que coincidan con los filtros de búsqueda."
              : "Las empresas que completen el diagnóstico e ingresen una solicitud aparecerán automáticamente aquí."}
          </p>
        </div>
      ) : (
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

      {/* Modal Detail View */}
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
              {/* Problema Principal Identificado */}
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span>Problema Principal Identificado</span>
                </div>
                <p className="text-xs text-foreground/90 leading-relaxed pl-6">
                  {selectedSolicitud.problemaPrincipal}
                </p>
              </div>

              {/* Diagnóstico Generado por IA */}
              <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xs">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>Diagnóstico Generado por la IA</span>
                </div>
                <p className="text-xs text-foreground/90 leading-relaxed pl-6">
                  {selectedSolicitud.diagnosticoIA}
                </p>
              </div>

              {/* Solución Recomendada por la IA */}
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

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-border/60">
              {selectedSolicitud.estado !== "en_revision" && selectedSolicitud.estado !== "aprobado" ? (
                <button
                  type="button"
                  onClick={() => handleMarkAsReviewed(selectedSolicitud)}
                  disabled={updatingId === selectedSolicitud.id}
                  className="inline-flex h-9 px-4 items-center gap-2 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer disabled:opacity-50"
                >
                  {updatingId === selectedSolicitud.id ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      Actualizando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Marcar como revisada
                    </>
                  )}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Solicitud Revisada
                </span>
              )}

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
    </div>
  );
}
