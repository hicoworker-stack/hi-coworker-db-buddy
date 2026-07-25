import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { updateBuilderStatusFn, type BuilderEvaluationResult } from "@/lib/server-fns";
import { ProjectApplicationsAdmin } from "@/components/admin/ProjectApplicationsAdmin";
import { DatabaseInspector } from "@/components/admin/DatabaseInspector";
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
  Briefcase,
  Database,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel de Administración — Hi COWORKER" },
      {
        name: "description",
        content:
          "Panel de administración para evaluar e informes de selección de Builders y postulaciones a proyectos.",
      },
    ],
  }),
  component: AdminPage,
});

interface BuilderRecord {
  id: string;
  nombreCompleto?: string;
  email?: string;
  estado:
    | "pendiente_revision"
    | "aprobado_preliminarmente"
    | "rechazado_automaticamente"
    | "aprobado"
    | "rechazado"
    | "invitado";
  habilidades?: string[];
  portafolio_url?: string;
  motivacion?: string;
  puntaje_reto?: number;
  resultado_reto?: string | BuilderEvaluationResult;
  creado_en?: string;
  aprobado_en?: string;
}

function AdminPage() {
  const [activeTab, setActiveTab] = useState<"builders" | "postulaciones" | "database">("builders");
  const [builders, setBuilders] = useState<BuilderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedBuilderId, setExpandedBuilderId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Verification of real authenticated session & admin role in Supabase 'perfiles' table
  useEffect(() => {
    async function verifyAdminAuth() {
      setCheckingAuth(true);
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const user = sessionData?.session?.user;

        if (!user) {
          setIsAdmin(false);
          setCheckingAuth(false);
          setLoading(false);
          return;
        }

        setUserEmail(user.email || null);

        // Fetch user role from 'perfiles' table in Supabase
        const { data: profileData, error: profileError } = await supabase
          .from("perfiles")
          .select("rol")
          .eq("id", user.id)
          .single();

        if (profileError || !profileData) {
          console.warn("[AdminPage] No profile found for user in 'perfiles':", profileError);
          setIsAdmin(false);
        } else if (profileData.rol === "admin") {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("[AdminPage] Error verifying admin privileges:", err);
        setIsAdmin(false);
      } finally {
        setCheckingAuth(false);
      }
    }

    verifyAdminAuth();
  }, []);

  const fetchBuilders = async () => {
    setLoading(true);

    const allBuilders: BuilderRecord[] = [];

    // Fetch live records directly from Supabase
    try {
      const { data: dbData } = await supabase
        .from("builders")
        .select("*")
        .order("creado_en", { ascending: false });

      if (dbData && dbData.length > 0) {
        dbData.forEach((row) => {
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
        });
      }
    } catch (e) {
      console.warn("[AdminPage] DB fetch warning:", e);
    }

    setBuilders(allBuilders);
    setLoading(false);
  };

  useEffect(() => {
<<<<<<< HEAD
    if (isAdmin) {
      fetchBuilders();
    }
  }, [isAdmin]);
=======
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
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042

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

<<<<<<< HEAD
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <RefreshCw className="h-8 w-8 animate-spin text-primary mb-3" />
        <p className="text-sm font-medium text-muted-foreground">
          Verificando credenciales de administrador en Supabase...
        </p>
=======
  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042
      </div>
    );
  }

<<<<<<< HEAD
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        <header className="border-b border-border/60 bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <Link to="/" className="flex items-center gap-2">
              <Logo className="h-6 w-auto" />
            </Link>
            <Link
              to="/login"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Iniciar Sesión
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 shadow-xs text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <ShieldCheck className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-bold tracking-tight">
                Acceso Restringido a Administradores
              </h1>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Esta sección requiere inicio de sesión con una cuenta de usuario que tenga el rol{" "}
                <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">
                  admin
                </code>{" "}
                asignado en la tabla{" "}
                <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">
                  perfiles
                </code>{" "}
                de Supabase.
              </p>
            </div>

            {userEmail ? (
              <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs text-left space-y-1">
                <span className="text-muted-foreground block text-[11px]">
                  Usuario autenticado actual:
                </span>
                <span className="font-semibold text-foreground block truncate">{userEmail}</span>
                <span className="text-amber-600 dark:text-amber-400 block text-[11px] font-medium pt-1">
                  ⚠️ Esta cuenta no cuenta con rol de administrador en la base de datos.
                </span>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                No has iniciado sesión. Ingresa con tus credenciales de administrador para
                continuar.
              </div>
            )}

            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                className="w-full h-10 inline-flex items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Ir a Iniciar Sesión / Autenticarse
              </Link>
              <Link
                to="/"
                className="w-full h-10 inline-flex items-center justify-center rounded-full border border-border bg-background px-4 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors"
              >
                Volver a la Página Principal
              </Link>
            </div>
          </div>
        </main>
=======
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
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042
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

<<<<<<< HEAD
          {/* Navigation Tabs (Builders vs Postulaciones vs Base de Datos) */}
          <div className="flex items-center gap-3 border-b border-border/80 pb-3 overflow-x-auto">
            <button
              onClick={() => setActiveTab("builders")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "builders"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Evaluación de Builders ({builders.length})</span>
            </button>
=======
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
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042

            <button
              onClick={() => setActiveTab("postulaciones")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "postulaciones"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>Postulaciones a Proyectos</span>
            </button>

            <button
              onClick={() => setActiveTab("database")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "database"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Database className="h-4 w-4" />
              <span>Base de Datos (Inspector)</span>
            </button>
          </div>

          {activeTab === "database" ? (
            <DatabaseInspector />
          ) : activeTab === "postulaciones" ? (
            <ProjectApplicationsAdmin />
          ) : (
            <>
              {/* Filters & Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                {/* Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                  <button
                    onClick={() => setFilterStatus("todos")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      filterStatus === "todos"
                        ? "bg-foreground text-background font-semibold"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Todos ({builders.length})
                  </button>

                  <button
                    onClick={() => setFilterStatus("pendiente_revision")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      filterStatus === "pendiente_revision"
                        ? "bg-amber-500 text-background font-semibold"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Pendientes ({builders.filter((b) => b.estado === "pendiente_revision").length})
                  </button>

                  <button
                    onClick={() => setFilterStatus("aprobado_preliminarmente")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      filterStatus === "aprobado_preliminarmente"
                        ? "bg-blue-600 text-white font-semibold"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <BrainCircuit className="h-3.5 w-3.5" />
                    Aprobados Preliminar (
                    {builders.filter((b) => b.estado === "aprobado_preliminarmente").length})
                  </button>

                  <button
                    onClick={() => setFilterStatus("aprobado")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      filterStatus === "aprobado"
                        ? "bg-emerald-600 text-background font-semibold"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Aprobados Final ({builders.filter((b) => b.estado === "aprobado").length})
                  </button>

                  <button
                    onClick={() => setFilterStatus("rechazado_automaticamente")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      filterStatus === "rechazado_automaticamente"
                        ? "bg-rose-600 text-white font-semibold"
                        : "border border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Auto-Rechazados (
                    {builders.filter((b) => b.estado === "rechazado_automaticamente").length})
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
                  <h3 className="font-semibold text-sm">
                    No se encontraron postulaciones de Builders
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Los nuevos postulantes aparecerán aquí con su informe y clasificación automática
                    generada por Gemini IA.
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
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-base">
                                {builder.nombreCompleto || builder.id}
                              </h3>

                              {/* Status Badge */}
                              {builder.estado === "pendiente_revision" && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                  <Clock className="h-3 w-3" />
                                  Pendiente Revisión
                                </span>
                              )}

                              {builder.estado === "aprobado_preliminarmente" && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                  <BrainCircuit className="h-3 w-3" />
                                  Aprobado Preliminar (IA)
                                </span>
                              )}

                              {builder.estado === "aprobado" && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Aprobado Final
                                </span>
                              )}

                              {builder.estado === "rechazado_automaticamente" && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                                  <XCircle className="h-3 w-3" />
                                  Rechazado Auto (IA)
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
                                    SCORE GENERAL
                                  </span>
                                  <span
                                    className={`text-sm font-black ${
                                      (evalData.score_general ?? evalData.puntaje) >= 70
                                        ? "text-emerald-500"
                                        : (evalData.score_general ?? evalData.puntaje) >= 30
                                          ? "text-amber-500"
                                          : "text-rose-500"
                                    }`}
                                  >
                                    {evalData.score_general ?? evalData.puntaje} / 100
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
                            <div className="flex flex-wrap items-center justify-between border-b border-border/60 pb-3 gap-2">
                              <h4 className="text-sm font-bold flex items-center gap-2">
                                <BrainCircuit className="h-4 w-4 text-amber-500" />
                                Informe de Clasificación Automatizada - Gemini IA
                              </h4>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-semibold text-muted-foreground">
                                  Confianza IA:
                                </span>
                                <span className="font-bold text-primary">
                                  {evalData.nivel_confianza ?? 92}%
                                </span>
                                <span className="text-muted-foreground">·</span>
                                <span className="font-semibold text-primary">
                                  Recomendación: {evalData.recomendacion_final}
                                </span>
                              </div>
                            </div>

                            {/* Breakdown Metrics Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                              <div className="rounded-xl border border-border bg-card p-3 text-center">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                                  Score General
                                </span>
                                <span className="text-base font-black text-primary">
                                  {evalData.score_general ?? evalData.puntaje}/100
                                </span>
                              </div>
                              <div className="rounded-xl border border-border bg-card p-3 text-center">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                                  Nivel Técnico
                                </span>
                                <span className="text-base font-black text-blue-500">
                                  {evalData.nivel_tecnico_score ?? evalData.puntaje}/100
                                </span>
                              </div>
                              <div className="rounded-xl border border-border bg-card p-3 text-center">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                                  Comunicación
                                </span>
                                <span className="text-base font-black text-purple-500">
                                  {evalData.comunicacion_score ?? 80}/100
                                </span>
                              </div>
                              <div className="rounded-xl border border-border bg-card p-3 text-center">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                                  Resolución Prob.
                                </span>
                                <span className="text-base font-black text-amber-500">
                                  {evalData.resolucion_problemas_score ?? 85}/100
                                </span>
                              </div>
                              <div className="rounded-xl border border-border bg-card p-3 text-center">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                                  Potencial Apren.
                                </span>
                                <span className="text-base font-black text-emerald-500">
                                  {evalData.potencial_aprendizaje_score ?? 90}/100
                                </span>
                              </div>
                              <div className="rounded-xl border border-border bg-card p-3 text-center">
                                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                                  Compatibilidad
                                </span>
                                <span className="text-base font-black text-cyan-500">
                                  {evalData.compatibilidad_score ?? 85}/100
                                </span>
                              </div>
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
            </>
          )}
        </div>
      </main>
    </div>
  );
}
