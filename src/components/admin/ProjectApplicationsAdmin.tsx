import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Briefcase,
  Search,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  UserCheck,
  Send,
  FileText,
  BadgeCheck,
  Filter,
} from "lucide-react";
import {
  getProjectApplications,
  updateProjectApplicationStatus,
  type ProjectApplication,
} from "@/lib/marketplace";

export function ProjectApplicationsAdmin() {
  const [applications, setApplications] = useState<ProjectApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const localApps = getProjectApplications();

    try {
      // Query ALL solicitudes_personalizadas directly from Supabase (no filters, newest first)
      const { data, error } = await supabase
        .from("solicitudes_personalizadas")
        .select(
          "*, problemas(titulo, descripcion_original, categoria), perfiles(nombre_empresa, nombre_completo, sector)",
        )
        .order("creado_en", { ascending: false });

      if (error) {
        console.warn("[ProjectApplicationsAdmin] Supabase error fetching solicitudes:", error);
      }

      if (data && data.length > 0) {
        interface DBProbRel {
          titulo?: string | null;
          descripcion_original?: string | null;
          categoria?: string | null;
        }
        interface DBPerfRel {
          nombre_empresa?: string | null;
          nombre_completo?: string | null;
          sector?: string | null;
        }

        const liveApps: ProjectApplication[] = data.map((item: (typeof data)[number]) => {
          const prob = item.problemas as unknown as DBProbRel | null;
          const perf = item.perfiles as unknown as DBPerfRel | null;

          const title = prob?.titulo || item.descripcion || "Solicitud de Empresa MYPE";
          const empresaName = perf?.nombre_empresa || perf?.nombre_completo || "Empresa MYPE";

          const statusMap: Record<
            string,
            "postulado" | "en_evaluacion" | "seleccionado" | "desestimado"
          > = {
            recibido: "postulado",
            en_revision: "en_evaluacion",
            en_evaluacion: "en_evaluacion",
            aprobado: "seleccionado",
            seleccionado: "seleccionado",
            rechazado: "desestimado",
            desestimado: "desestimado",
          };

          return {
            id: item.id,
            projectId: item.problema_id || item.id,
            projectTitle: title,
            empresa: empresaName,
            builderId: item.empresa_id || item.id,
            builderName: perf?.nombre_completo || empresaName,
            builderEmail: "solicitud.empresa@hicoworker.com",
            builderScore: 95,
            builderSpecialty: prob?.categoria || "Solicitud Directa de Empresa",
            builderTechnologies: ["Supabase", "React", "Gemini API"],
            estado: statusMap[item.estado || "recibido"] || "postulado",
            fechaPostulacion: item.creado_en || new Date().toISOString(),
            mensajeExperto:
              item.descripcion ||
              prob?.descripcion_original ||
              "Solicitud ingresada directamente por la empresa.",
          };
        });

        const liveIds = new Set(liveApps.map((a) => a.id));
        const nonDuplicateLocal = localApps.filter((a) => !liveIds.has(a.id));
        setApplications([...liveApps, ...nonDuplicateLocal]);
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("[ProjectApplicationsAdmin] Error loading live solicitudes:", err);
    }

    setApplications(localApps);
    setLoading(false);
  };

  useEffect(() => {
    loadData();

    const handleRefresh = () => {
      loadData();
    };

    window.addEventListener("solicitud_created", handleRefresh);
    window.addEventListener("supabase_table_changed", handleRefresh);

    let channelObj: ReturnType<typeof supabase.channel> | null = null;
    try {
      if (typeof supabase.channel === "function") {
        channelObj = supabase
          .channel("public:solicitudes_personalizadas:admin")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "solicitudes_personalizadas" },
            () => {
              loadData();
            },
          )
          .subscribe();
      }
    } catch (e) {
      console.warn("[ProjectApplicationsAdmin] Realtime subscribe warning:", e);
    }

    return () => {
      window.removeEventListener("solicitud_created", handleRefresh);
      window.removeEventListener("supabase_table_changed", handleRefresh);
      if (channelObj && typeof channelObj.unsubscribe === "function") {
        channelObj.unsubscribe();
      }
    };
  }, []);

  const handleUpdateStatus = async (
    appId: string,
    nuevoEstado: "postulado" | "en_evaluacion" | "seleccionado" | "desestimado",
  ) => {
    setProcessingId(appId);

    const dbStatusMap: Record<
      string,
      "recibido" | "en_revision" | "asignado" | "en_progreso" | "entregado" | "cancelado"
    > = {
      postulado: "recibido",
      en_evaluacion: "en_revision",
      seleccionado: "asignado",
      desestimado: "cancelado",
    };

    try {
      await supabase
        .from("solicitudes_personalizadas")
        .update({ estado: dbStatusMap[nuevoEstado] })
        .eq("id", appId);
    } catch (err) {
      console.warn("[ProjectApplicationsAdmin] Status update DB warning:", err);
    }

    updateProjectApplicationStatus(appId, nuevoEstado);
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, estado: nuevoEstado } : a)),
    );
    setProcessingId(null);
  };

  const filteredApps = applications.filter((app) => {
    const matchesStatus = filterStatus === "todos" || app.estado === filterStatus;
    const searchLower = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !searchLower ||
      app.projectTitle.toLowerCase().includes(searchLower) ||
      app.empresa.toLowerCase().includes(searchLower) ||
      app.builderName.toLowerCase().includes(searchLower) ||
      app.builderEmail.toLowerCase().includes(searchLower) ||
      app.builderSpecialty.toLowerCase().includes(searchLower);

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <span>Postulaciones a Proyectos del Marketplace</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Supervisa las candidaturas de expertos aprobados a los proyectos de empresas MYPE.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold hover:bg-muted cursor-pointer shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
          <span>Actualizar Postulaciones</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setFilterStatus("todos")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              filterStatus === "todos"
                ? "bg-foreground text-background font-bold shadow-xs"
                : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Todas ({applications.length})
          </button>

          <button
            onClick={() => setFilterStatus("postulado")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              filterStatus === "postulado"
                ? "bg-amber-500 text-background font-bold shadow-xs"
                : "border border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            Postulados ({applications.filter((a) => a.estado === "postulado").length})
          </button>

          <button
            onClick={() => setFilterStatus("en_evaluacion")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              filterStatus === "en_evaluacion"
                ? "bg-blue-600 text-white font-bold shadow-xs"
                : "border border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            En Evaluación ({applications.filter((a) => a.estado === "en_evaluacion").length})
          </button>

          <button
            onClick={() => setFilterStatus("seleccionado")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              filterStatus === "seleccionado"
                ? "bg-emerald-600 text-white font-bold shadow-xs"
                : "border border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            Seleccionados ({applications.filter((a) => a.estado === "seleccionado").length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por proyecto, experto o email..."
            className="w-full h-9 rounded-full border border-border bg-card pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3">
          <Briefcase className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
          <h3 className="font-bold text-sm">No se encontraron postulaciones</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Cuando los expertos postulantes apliquen a un proyecto del marketplace, aparecerán
            registrados aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const isProcessing = processingId === app.id;

            return (
              <div
                key={app.id}
                className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs hover:border-border/80 transition-all"
              >
                {/* Header Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border/60 pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                        PROYECTO:
                      </span>
                      <h3 className="font-bold text-base text-foreground">{app.projectTitle}</h3>

                      {/* Status Badge */}
                      {app.estado === "postulado" && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                          <Clock className="h-3 w-3" />
                          Postulado
                        </span>
                      )}

                      {app.estado === "en_evaluacion" && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                          <BrainCircuit className="h-3 w-3" />
                          En Evaluación
                        </span>
                      )}

                      {app.estado === "seleccionado" && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          Seleccionado
                        </span>
                      )}

                      {app.estado === "desestimado" && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                          <XCircle className="h-3 w-3" />
                          Desestimado
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                      <Building2 className="h-3.5 w-3.5 text-primary" />
                      <span>
                        Empresa: <strong className="text-foreground">{app.empresa}</strong>
                      </span>
                      <span>·</span>
                      <span>
                        Fecha de postulación:{" "}
                        {new Date(app.fechaPostulacion).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Score IA Badge */}
                  <div className="flex items-center gap-2 bg-muted/40 px-3.5 py-1.5 rounded-xl border border-border shrink-0">
                    <BrainCircuit className="h-4 w-4 text-emerald-500" />
                    <div className="text-right leading-tight">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase block">
                        SCORE IA EXPERTO
                      </span>
                      <span className="text-sm font-black text-emerald-500">
                        {app.builderScore} / 100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Candidate & Project Details Grid */}
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Candidate Info */}
                  <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                        <UserCheck className="h-3.5 w-3.5 text-primary" />
                        Experto Postulante
                      </span>
                      <span className="text-xs font-bold text-primary">{app.builderSpecialty}</span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-sm text-foreground">{app.builderName}</h4>
                      <p className="text-xs text-muted-foreground font-mono">{app.builderEmail}</p>
                    </div>

                    {app.builderTechnologies && app.builderTechnologies.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-1">
                        {app.builderTechnologies.map((t, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-mono text-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Message / Approach */}
                  <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      Mensaje / Propuesta Corta del Experto
                    </span>
                    <p className="text-xs text-foreground leading-relaxed italic">
                      "{app.mensajeExperto || "Sin mensaje adicional enviado."}"
                    </p>
                  </div>
                </div>

                {/* Status Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
                  <span className="text-xs text-muted-foreground font-medium">
                    Cambiar estado de la postulación:
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      disabled={isProcessing || app.estado === "postulado"}
                      onClick={() => handleUpdateStatus(app.id, "postulado")}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        app.estado === "postulado"
                          ? "bg-amber-500 text-background font-bold"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      Postulado
                    </button>

                    <button
                      disabled={isProcessing || app.estado === "en_evaluacion"}
                      onClick={() => handleUpdateStatus(app.id, "en_evaluacion")}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        app.estado === "en_evaluacion"
                          ? "bg-blue-600 text-white font-bold"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      En Evaluación
                    </button>

                    <button
                      disabled={isProcessing || app.estado === "seleccionado"}
                      onClick={() => handleUpdateStatus(app.id, "seleccionado")}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        app.estado === "seleccionado"
                          ? "bg-emerald-600 text-white font-bold"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      Seleccionar Experto
                    </button>

                    <button
                      disabled={isProcessing || app.estado === "desestimado"}
                      onClick={() => handleUpdateStatus(app.id, "desestimado")}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        app.estado === "desestimado"
                          ? "bg-rose-600 text-white font-bold"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      Desestimar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
