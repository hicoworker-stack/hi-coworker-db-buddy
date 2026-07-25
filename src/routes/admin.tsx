import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { updateBuilderStatusFn, type BuilderEvaluationResult } from "@/lib/server-fns";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  BrainCircuit,
  FileText,
  Code2,
  Award,
  AlertCircle,
  Search,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Filter,
  Users,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel de Administración — Hi COWORKER" },
      {
        name: "description",
        content: "Panel de administración para evaluar e informes de selección de Builders.",
      },
    ],
  }),
  component: AdminPage,
});

interface BuilderRecord {
  id: string;
  nombreCompleto?: string;
  email?: string;
  estado: "pendiente_revision" | "aprobado" | "rechazado" | "invitado";
  habilidades?: string[];
  portafolio_url?: string;
  motivacion?: string;
  puntaje_reto?: number;
  resultado_reto?: string | BuilderEvaluationResult;
  creado_en?: string;
  aprobado_en?: string;
}

function AdminPage() {
  const [builders, setBuilders] = useState<BuilderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedBuilderId, setExpandedBuilderId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchBuilders = async () => {
    setLoading(true);

    let allBuilders: BuilderRecord[] = [];

    // 1. Fetch from Local Storage Mock Table
    try {
      const local = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
      if (Array.isArray(local) && local.length > 0) {
        allBuilders = [...local];
      }
    } catch {
      // ignore
    }

    // 2. Fetch from Supabase
    try {
      const { data: dbData } = await supabase
        .from("builders")
        .select("*")
        .order("creado_en", { ascending: false });

      if (dbData && dbData.length > 0) {
        dbData.forEach((row) => {
          const exists = allBuilders.some((b) => b.id === row.id);
          if (!exists) {
            allBuilders.push({
              id: row.id,
              estado:
                (row.estado as "pendiente_revision" | "aprobado" | "rechazado") ||
                "pendiente_revision",
              habilidades: row.habilidades || [],
              portafolio_url: row.portafolio_url || undefined,
              motivacion: row.motivacion || undefined,
              puntaje_reto: row.puntaje_reto || undefined,
              resultado_reto: row.resultado_reto || undefined,
              creado_en: row.creado_en,
              aprobado_en: row.aprobado_en || undefined,
            });
          }
        });
      }
    } catch (e) {
      console.warn("[AdminPage] DB fetch warning:", e);
    }

    setBuilders(allBuilders);
    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data: sd } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!sd.session?.user) {
          if (mounted) {
            setAuthChecking(false);
            setIsAuthorized(false);
          }
          return;
        }
        const { data: profile } = await supabase
          .from("perfiles")
          .select("rol")
          .eq("id", sd.session.user.id)
          .maybeSingle();
        if (mounted) {
          setAdminUserId(sd.session.user.id);
          setIsAuthorized(profile?.rol === "admin");
          setAuthChecking(false);
        }
      } catch {
        if (mounted) {
          setIsAuthorized(false);
          setAuthChecking(false);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthorized) fetchBuilders();
  }, [isAuthorized]);

  const handleUpdateStatus = async (builderId: string, nuevoEstado: "aprobado" | "rechazado") => {
    setProcessingId(builderId);
    setStatusError(null);
    try {
      const result = await updateBuilderStatusFn({
        data: {
          builderId,
          nuevoEstado,
          adminUserId: adminUserId || undefined,
        },
      });

      if (result && !result.success) {
        setStatusError(result.message || "No se pudo actualizar el estado del Builder.");
        return;
      }

      const updated = builders.map((b) => {
        if (b.id === builderId) {
          return {
            ...b,
            estado: nuevoEstado,
            aprobado_en: nuevoEstado === "aprobado" ? new Date().toISOString() : undefined,
          };
        }
        return b;
      });

      setBuilders(updated);
    } catch (err) {
      console.error("[AdminPage] Status update failed:", err);
      setStatusError("Error de conexión al actualizar el estado. Inténtalo nuevamente.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredBuilders = builders.filter((b) => {
    const matchesStatus = filterStatus === "todos" || b.estado === filterStatus;
    const name = b.nombreCompleto || b.email || b.id;
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
          <ShieldCheck className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-bold tracking-tight">Acceso Restringido</h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Esta área es exclusiva para administradores. Inicia sesión con una cuenta autorizada
            para continuar.
          </p>
          <button
            onClick={() => router.navigate({ to: "/login" })}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background"
          >
            Ir a Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <Logo className="h-6 w-auto" />
            </Link>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
              Panel de Administración
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/builder/dashboard"
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Ver como Builder
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium hover:bg-muted"
            >
              Ir a Dashboard Principal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-10">
        <div className="mx-auto max-w-6xl px-6 space-y-8">
          {/* Hero Banner */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <ShieldCheck className="h-4 w-4 text-blue-500" />
                <span>Gestión de Talento Asistida por IA</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                Evaluación e Informes de Builders
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                Revisa los informes generados por Gemini IA para cada postulante y aprueba su acceso
                a la red.
              </p>
            </div>

            <button
              onClick={fetchBuilders}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium hover:bg-muted cursor-pointer shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
              <span>Actualizar Lista</span>
            </button>
          </div>

          {statusError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-medium text-red-600 dark:text-red-400">
              {statusError}
            </div>
          )}

          {/* Filters & Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            {/* Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setFilterStatus("todos")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  filterStatus === "todos"
                    ? "bg-foreground text-background font-semibold"
                    : "border border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                Todos ({builders.length})
              </button>

              <button
                onClick={() => setFilterStatus("pendiente_revision")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  filterStatus === "pendiente_revision"
                    ? "bg-amber-500 text-background font-semibold"
                    : "border border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Pendientes ({builders.filter((b) => b.estado === "pendiente_revision").length})
              </button>

              <button
                onClick={() => setFilterStatus("aprobado")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  filterStatus === "aprobado"
                    ? "bg-emerald-600 text-background font-semibold"
                    : "border border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Aprobados ({builders.filter((b) => b.estado === "aprobado").length})
              </button>

              <button
                onClick={() => setFilterStatus("rechazado")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                  filterStatus === "rechazado"
                    ? "bg-red-600 text-background font-semibold"
                    : "border border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <XCircle className="h-3.5 w-3.5" />
                Rechazados ({builders.filter((b) => b.estado === "rechazado").length})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nombre..."
                className="w-full h-9 rounded-full border border-border bg-card pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* Candidates List */}
          {filteredBuilders.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3">
              <Users className="h-8 w-8 text-muted-foreground mx-auto" />
              <h3 className="font-semibold text-sm">No se encontraron postulación de Builders</h3>
              <p className="text-xs text-muted-foreground">
                Los nuevos postulantes aparecerán aquí para tu evaluación con su informe generado
                por Gemini IA.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredBuilders.map((builder) => {
                const evalData: BuilderEvaluationResult | null =
                  typeof builder.resultado_reto === "string"
                    ? (() => {
                        try {
                          return JSON.parse(builder.resultado_reto);
                        } catch {
                          return null;
                        }
                      })()
                    : (builder.resultado_reto as BuilderEvaluationResult) || null;

                const isExpanded = expandedBuilderId === builder.id;
                const isProcessing = processingId === builder.id;

                return (
                  <div
                    key={builder.id}
                    className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs transition-all hover:border-border/80"
                  >
                    {/* Candidate Row Header */}
                    <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-base">
                            {builder.nombreCompleto || builder.id}
                          </h3>

                          {/* Status Badge */}
                          {builder.estado === "pendiente_revision" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                              <Clock className="h-3 w-3" />
                              Pendiente
                            </span>
                          )}

                          {builder.estado === "aprobado" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-3 w-3" />
                              Aprobado
                            </span>
                          )}

                          {builder.estado === "rechazado" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-600 dark:text-red-400">
                              <XCircle className="h-3 w-3" />
                              Rechazado
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-muted-foreground">
                          {builder.email || "Email de Builder"}
                          {builder.portafolio_url && (
                            <>
                              {" · "}
                              <a
                                href={builder.portafolio_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary hover:underline inline-flex items-center gap-0.5"
                              >
                                Portafolio <ExternalLink className="h-3 w-3" />
                              </a>
                            </>
                          )}
                        </p>
                      </div>

                      {/* AI Score & Action Buttons */}
                      <div className="flex flex-wrap items-center gap-4">
                        {evalData && (
                          <div className="flex items-center gap-2 bg-muted/40 px-3.5 py-1.5 rounded-xl border border-border">
                            <BrainCircuit className="h-4 w-4 text-amber-500" />
                            <div className="text-right leading-tight">
                              <span className="text-[10px] text-muted-foreground font-semibold block">
                                PUNTAJE IA
                              </span>
                              <span
                                className={`text-sm font-black ${
                                  evalData.puntaje >= 75
                                    ? "text-emerald-500"
                                    : evalData.puntaje >= 50
                                      ? "text-amber-500"
                                      : "text-red-500"
                                }`}
                              >
                                {evalData.puntaje} / 100
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Approval Actions */}
                        {builder.estado !== "aprobado" && (
                          <button
                            disabled={isProcessing}
                            onClick={() => handleUpdateStatus(builder.id, "aprobado")}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Aprobar Builder</span>
                          </button>
                        )}

                        {builder.estado !== "rechazado" && (
                          <button
                            disabled={isProcessing}
                            onClick={() => handleUpdateStatus(builder.id, "rechazado")}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Rechazar</span>
                          </button>
                        )}

                        <button
                          onClick={() => setExpandedBuilderId(isExpanded ? null : builder.id)}
                          className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium hover:bg-muted cursor-pointer"
                        >
                          <span>{isExpanded ? "Ocultar Informe" : "Ver Informe IA"}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* EXPANDABLE INFORME INTELIGENTE IA */}
                    {isExpanded && evalData && (
                      <div className="border-t border-border/80 bg-muted/15 p-6 sm:p-8 space-y-6">
                        <div className="flex items-center justify-between border-b border-border/60 pb-3">
                          <h4 className="text-sm font-bold flex items-center gap-2">
                            <BrainCircuit className="h-4 w-4 text-amber-500" />
                            Informe Ejecutivo Generado por Gemini IA para el Administrador
                          </h4>
                          <span className="text-xs font-semibold text-primary">
                            Recomendación: {evalData.recomendacion_final}
                          </span>
                        </div>

                        {/* Admin Recommendation Paragraph */}
                        {evalData.informe_resumen_admin && (
                          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-xs leading-relaxed text-foreground space-y-1">
                            <span className="font-bold text-blue-600 dark:text-blue-400 block uppercase tracking-wider text-[10px]">
                              Dictamen Técnico del Evaluador IA:
                            </span>
                            <p>{evalData.informe_resumen_admin}</p>
                          </div>
                        )}

                        <div className="grid gap-6 md:grid-cols-2">
                          {/* Resumen & Nivel */}
                          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                              Resumen Profesional
                            </span>
                            <p className="text-xs leading-relaxed">
                              {evalData.resumen_profesional}
                            </p>
                          </div>

                          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                              Compatibilidad con Hi COWORKER
                            </span>
                            <p className="text-xs font-medium text-emerald-500">
                              {evalData.compatibilidad}
                            </p>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block pt-2">
                              Nivel Técnico
                            </span>
                            <p className="text-xs font-semibold">{evalData.nivel_tecnico}</p>
                          </div>

                          {/* Stack Detectado */}
                          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                              Tecnologías Detectadas
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {evalData.tecnologias_detectadas?.map((t, idx) => (
                                <span
                                  key={idx}
                                  className="inline-block rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-mono"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Fortalezas & Debilidades */}
                          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                              Fortalezas Identificadas
                            </span>
                            <ul className="text-xs space-y-1">
                              {evalData.fortalezas?.map((f, idx) => (
                                <li key={idx} className="flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                                  <span>{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
