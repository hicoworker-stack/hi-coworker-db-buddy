import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchAdminBuildersFn,
  updateBuilderStatusFn,
  type BuilderEvaluationResult,
} from "@/lib/server-fns";
import {
  Users,
  Search,
  RefreshCw,
  Award,
  ExternalLink,
  Mail,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Briefcase,
  Code2,
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  UserCheck,
  AlertCircle,
  ShieldCheck,
  UserX,
} from "lucide-react";

export interface ExpertItem {
  id: string;
  nombreCompleto: string;
  email: string;
  estadoEvaluacion: string; // "pendiente_revision" | "aprobado" | "rechazado" | etc
  disponibilidad: "Disponible" | "Ocupado" | "Pendiente";
  habilidades: string[];
  portafolioUrl?: string;
  motivacion?: string;
  puntajeReto?: number;
  resultadoReto?: string | BuilderEvaluationResult;
  creadoEn: string;
  aprobadoEn?: string;
  proyectosAsignadosCount: number;
  proyectosAsignadosTitulos: string[];
}

export function GestionExpertosAdmin() {
  const [experts, setExperts] = useState<ExpertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDisp, setFilterDisp] = useState<"todos" | "disponibles" | "ocupados" | "pendientes">(
    "todos",
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchExperts = async () => {
    setLoading(true);
    try {
      let rawBuilders: Array<{
        id: string;
        estado: string;
        habilidades?: string[];
        portafolioUrl?: string;
        motivacion?: string;
        puntajeReto?: number;
        resultadoReto?: unknown;
        creadoEn?: string;
        aprobadoEn?: string;
        nombreCompleto?: string;
        email?: string;
        telefono?: string;
        pais?: string;
      }> = [];
      let rawProyectos: Array<{
        id?: string;
        builder_id?: string | null;
        titulo?: string | null;
        estado?: string | null;
      }> = [];

      try {
        const res = await fetchAdminBuildersFn();
        if (res && res.success) {
          rawBuilders = res.builders || [];
          rawProyectos = res.proyectos || [];
        }
      } catch (err) {
        console.warn("[GestionExpertosAdmin] Server fn warning, using client fallback:", err);
      }

      if (rawBuilders.length === 0) {
        const [bRes, pRes, proysRes] = await Promise.all([
          supabase
            .from("builders")
            .select(
              "id, estado, habilidades, portafolio_url, motivacion, puntaje_reto, resultado_reto, creado_en, aprobado_en",
            )
            .order("creado_en", { ascending: false }),
          supabase.from("perfiles").select("id, nombre_completo, rol, telefono, pais"),
          supabase.from("proyectos").select("id, builder_id, titulo, estado"),
        ]);

        const dbBuilders = bRes.data || [];
        const perfiles = pRes.data || [];
        rawProyectos = proysRes.data || [];

        const perfilesMap: Record<string, (typeof perfiles)[number]> = {};
        perfiles.forEach((p) => {
          if (p && p.id) perfilesMap[p.id] = p;
        });

        // Strict filter: ONLY users whose role in perfiles is 'builder' or builders with matching/missing profile
        const builderIdsSet = new Set<string>();
        perfiles.forEach((p) => {
          if (p && (p.rol || "").toLowerCase() === "builder") {
            builderIdsSet.add(p.id);
          }
        });

        dbBuilders.forEach((b) => {
          if (b && b.id) {
            const perf = perfilesMap[b.id];
            if (!perf || (perf.rol || "").toLowerCase() === "builder") {
              builderIdsSet.add(b.id);
            }
          }
        });

        const dbBuildersMap: Record<string, (typeof dbBuilders)[number]> = {};
        dbBuilders.forEach((b) => {
          if (b && b.id) dbBuildersMap[b.id] = b;
        });

        rawBuilders = Array.from(builderIdsSet)
          .filter((id) => {
            const perf = perfilesMap[id];
            if (perf && (perf.rol || "").toLowerCase() !== "builder") {
              return false;
            }
            return true;
          })
          .map((id) => {
            const b = dbBuildersMap[id];
            const perf = perfilesMap[id];
            return {
              id,
              estado: b?.estado || (perf?.rol === "builder" ? "aprobado" : "pendiente_revision"),
              habilidades: b?.habilidades || [],
              portafolioUrl: b?.portafolio_url || null,
              motivacion: b?.motivacion || null,
              puntajeReto: b?.puntaje_reto || null,
              resultadoReto: b?.resultado_reto || null,
              creadoEn: b?.creado_en || new Date().toISOString(),
              aprobadoEn: b?.aprobado_en || null,
              nombreCompleto: perf?.nombre_completo || "Experto sin nombre",
              email: perf?.nombre_completo?.includes("@")
                ? perf.nombre_completo
                : "contacto@hicoworker.pe",
              telefono: perf?.telefono || "No especificado",
              pais: perf?.pais || "Perú",
            };
          });
      }

      // Build mapping of builder_id -> assigned project titles
      const assignedMap: Record<string, string[]> = {};

      (rawProyectos || []).forEach((p: { builder_id?: string; titulo?: string }) => {
        if (p.builder_id) {
          if (!assignedMap[p.builder_id]) assignedMap[p.builder_id] = [];
          if (p.titulo) assignedMap[p.builder_id].push(p.titulo);
        }
      });

      // Also check local mock storage / metadata for assigned projects
      try {
        if (typeof localStorage !== "undefined") {
          const localAssigned = JSON.parse(localStorage.getItem("assigned_experts_map") || "{}");
          Object.keys(localAssigned).forEach((builderId) => {
            if (!assignedMap[builderId]) assignedMap[builderId] = [];
            const projTitle = localAssigned[builderId].projectTitle || "Proyecto Asignado";
            if (!assignedMap[builderId].includes(projTitle)) {
              assignedMap[builderId].push(projTitle);
            }
          });
        }
      } catch {
        // ignore
      }

      const items: ExpertItem[] = rawBuilders.map((row) => {
        const assignedTitles = assignedMap[row.id] || [];
        const isAprobado = row.estado === "aprobado";

        let disp: "Disponible" | "Ocupado" | "Pendiente" = "Pendiente";
        if (isAprobado) {
          disp = assignedTitles.length > 0 ? "Ocupado" : "Disponible";
        }

        return {
          id: row.id,
          nombreCompleto: row.nombreCompleto || "Experto sin nombre",
          email: row.email || "Contacto Builder",
          estadoEvaluacion: row.estado || "pendiente_revision",
          disponibilidad: disp,
          habilidades: row.habilidades || [],
          portafolioUrl: row.portafolioUrl || undefined,
          motivacion: row.motivacion || undefined,
          puntajeReto: row.puntajeReto || undefined,
          resultadoReto: row.resultadoReto || undefined,
          creadoEn: row.creadoEn || new Date().toISOString(),
          aprobadoEn: row.aprobadoEn || undefined,
          proyectosAsignadosCount: assignedTitles.length,
          proyectosAsignadosTitulos: assignedTitles,
        };
      });

      setExperts(items);
    } catch (err) {
      console.error("[GestionExpertosAdmin] Error in fetchExperts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperts();
  }, []);

  const handleUpdateStatus = async (builderId: string, nuevoEstado: "aprobado" | "rechazado") => {
    setProcessingId(builderId);
    setStatusError(null);
    try {
      const result = await updateBuilderStatusFn({
        data: {
          builderId,
          nuevoEstado,
        },
      });

      if (result && !result.success) {
        setStatusError(result.message || "No se pudo actualizar el estado del Experto.");
        return;
      }

      setExperts((prev) =>
        prev.map((e) => {
          if (e.id === builderId) {
            return {
              ...e,
              estadoEvaluacion: nuevoEstado,
              disponibilidad:
                nuevoEstado === "aprobado"
                  ? e.proyectosAsignadosCount > 0
                    ? "Ocupado"
                    : "Disponible"
                  : "Pendiente",
              aprobadoEn: nuevoEstado === "aprobado" ? new Date().toISOString() : undefined,
            };
          }
          return e;
        }),
      );
    } catch (err) {
      console.error("[GestionExpertosAdmin] Error updating expert status:", err);
      setStatusError("Error al actualizar el estado. Inténtalo nuevamente.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredExperts = experts.filter((exp) => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      exp.nombreCompleto.toLowerCase().includes(search) ||
      exp.email.toLowerCase().includes(search) ||
      exp.habilidades.some((h) => h.toLowerCase().includes(search));

    let matchesFilter = true;
    if (filterDisp === "disponibles") matchesFilter = exp.disponibilidad === "Disponible";
    if (filterDisp === "ocupados") matchesFilter = exp.disponibilidad === "Ocupado";
    if (filterDisp === "pendientes")
      matchesFilter = exp.disponibilidad === "Pendiente" || exp.estadoEvaluacion !== "aprobado";

    return matchesSearch && matchesFilter;
  });

  const countDisponibles = experts.filter((e) => e.disponibilidad === "Disponible").length;
  const countOcupados = experts.filter((e) => e.disponibilidad === "Ocupado").length;
  const countPendientes = experts.filter(
    (e) => e.disponibilidad === "Pendiente" || e.estadoEvaluacion !== "aprobado",
  ).length;

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("es-PE", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Total Expertos</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">{experts.length}</h3>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Disponibles</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {countDisponibles}
            </h3>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Ocupados en Proyectos</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">{countOcupados}</h3>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Pendientes de Evaluación</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">{countPendientes}</h3>
          </div>
        </div>
      </div>

      {statusError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-medium text-red-600 dark:text-red-400">
          {statusError}
        </div>
      )}

      {/* Controls Bar */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por nombre, correo o habilidades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 rounded-full border border-border bg-background pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {(
              [
                { key: "todos", label: `Todos (${experts.length})` },
                { key: "disponibles", label: `Disponibles (${countDisponibles})` },
                { key: "ocupados", label: `Ocupados (${countOcupados})` },
                { key: "pendientes", label: `Pendientes (${countPendientes})` },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                onClick={() => setFilterDisp(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  filterDisp === item.key
                    ? "bg-foreground text-background font-semibold"
                    : "border border-border bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              onClick={fetchExperts}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium hover:bg-muted cursor-pointer transition-colors shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Experts List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center space-y-3 bg-card border border-border rounded-2xl">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Cargando gestión de expertos...</p>
          </div>
        ) : filteredExperts.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-card border border-border rounded-2xl">
            <Users className="h-8 w-8 text-muted-foreground mx-auto" />
            <h3 className="font-semibold text-sm">No se encontraron expertos</h3>
            <p className="text-xs text-muted-foreground">
              Prueba cambiando los filtros de búsqueda.
            </p>
          </div>
        ) : (
          filteredExperts.map((exp) => {
            const isExpanded = expandedId === exp.id;
            const isProcessing = processingId === exp.id;

            return (
              <div
                key={exp.id}
                className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs hover:border-primary/30 transition-all"
              >
                {/* Expert Summary Header */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {exp.nombreCompleto.substring(0, 2).toUpperCase()}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-foreground">{exp.nombreCompleto}</h3>

                        {/* Availability Badge */}
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            exp.disponibilidad === "Disponible"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                              : exp.disponibilidad === "Ocupado"
                                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              exp.disponibilidad === "Disponible"
                                ? "bg-emerald-500"
                                : exp.disponibilidad === "Ocupado"
                                  ? "bg-blue-500"
                                  : "bg-amber-500"
                            }`}
                          />
                          {exp.disponibilidad}
                        </span>

                        {/* Evaluation Badge */}
                        <span className="text-[10px] text-muted-foreground capitalize">
                          ({exp.estadoEvaluacion.replace("_", " ")})
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-primary" />
                          {exp.email}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Ingreso: {formatDate(exp.creadoEn)}
                        </span>
                        {exp.puntajeReto !== undefined && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                              <Award className="h-3.5 w-3.5" />
                              Reto: {exp.puntajeReto}/100
                            </span>
                          </>
                        )}
                      </div>

                      {/* Skills Badges */}
                      {exp.habilidades.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          {exp.habilidades.slice(0, 5).map((h, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-medium"
                            >
                              {h}
                            </span>
                          ))}
                          {exp.habilidades.length > 5 && (
                            <span className="text-[10px] text-muted-foreground font-medium">
                              +{exp.habilidades.length - 5} más
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & Toggle */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {exp.estadoEvaluacion !== "aprobado" && (
                      <button
                        onClick={() => handleUpdateStatus(exp.id, "aprobado")}
                        disabled={isProcessing}
                        className="inline-flex h-8 items-center gap-1 px-3 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Aprobar
                      </button>
                    )}

                    {exp.estadoEvaluacion !== "rechazado" && (
                      <button
                        onClick={() => handleUpdateStatus(exp.id, "rechazado")}
                        disabled={isProcessing}
                        className="inline-flex h-8 items-center gap-1 px-3 rounded-full border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Rechazar
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : exp.id)}
                      className="inline-flex h-8 items-center gap-1 px-3 rounded-full border border-border bg-background text-xs font-medium hover:bg-muted transition-colors cursor-pointer"
                    >
                      <span>{isExpanded ? "Ocultar Informe" : "Ver Detalle / IA"}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Detail (Portafolio, Reto, Gemini Report, Assigned Projects) */}
                {isExpanded && (
                  <div className="border-t border-border bg-muted/30 p-5 space-y-4 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Portafolio & Motivación */}
                      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
                        <h4 className="font-bold text-foreground flex items-center gap-1.5">
                          <Code2 className="h-4 w-4 text-primary" />
                          Portafolio y Requerimientos
                        </h4>

                        {exp.portafolioUrl ? (
                          <a
                            href={exp.portafolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline"
                          >
                            <span>Ver Portafolio / GitHub / LinkedIn</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <p className="text-muted-foreground">No registró enlace a portafolio.</p>
                        )}

                        {exp.motivacion && (
                          <div className="space-y-1">
                            <span className="text-muted-foreground block text-[11px] font-semibold">
                              Motivación / Experiencia:
                            </span>
                            <p className="text-foreground/90 leading-relaxed italic">
                              "{exp.motivacion}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Proyectos Asignados */}
                      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
                        <h4 className="font-bold text-foreground flex items-center gap-1.5">
                          <Briefcase className="h-4 w-4 text-indigo-500" />
                          Proyectos Asignados ({exp.proyectosAsignadosCount})
                        </h4>

                        {exp.proyectosAsignadosTitulos.length === 0 ? (
                          <p className="text-muted-foreground">
                            Actualmente no tiene proyectos en desarrollo asignados.
                          </p>
                        ) : (
                          <ul className="space-y-1.5">
                            {exp.proyectosAsignadosTitulos.map((title, idx) => (
                              <li
                                key={idx}
                                className="flex items-center gap-2 p-2 rounded-lg bg-muted text-foreground font-semibold text-xs"
                              >
                                <span className="h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                                <span>{title}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Gemini Evaluation Report */}
                    {exp.resultadoReto && (
                      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
                        <div className="flex items-center gap-2 text-primary font-bold">
                          <BrainCircuit className="h-4 w-4" />
                          <span>Informe de Evaluación Inteligente (Gemini IA)</span>
                        </div>

                        {typeof exp.resultadoReto === "string" ? (
                          <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed">
                            {exp.resultadoReto}
                          </p>
                        ) : (
                          <div className="space-y-2 text-foreground/90">
                            <p className="font-semibold">{exp.resultadoReto.resumenEjecutivo}</p>
                            {exp.resultadoReto.puntosFuertes && (
                              <div>
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  Puntos Fuertes:
                                </span>
                                <ul className="list-disc pl-5 space-y-0.5 mt-1">
                                  {exp.resultadoReto.puntosFuertes.map((pt, i) => (
                                    <li key={i}>{pt}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
