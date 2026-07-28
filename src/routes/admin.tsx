import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { ProjectApplicationsAdmin } from "@/components/admin/ProjectApplicationsAdmin";
import { DatabaseInspector } from "@/components/admin/DatabaseInspector";
import { ProyectosSolicitadosAdmin } from "@/components/admin/ProyectosSolicitadosAdmin";
import { EmpresasAdmin } from "@/components/admin/EmpresasAdmin";
import { GestionExpertosAdmin } from "@/components/admin/GestionExpertosAdmin";
import {
  ShieldCheck,
  Building2,
  Kanban,
  RefreshCw,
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
  const searchParams =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialTab = (searchParams?.get("tab") as any) || "solicitudes";

  const [activeTab, setActiveTab] = useState<
    "empresas" | "solicitudes" | "builders" | "postulaciones" | "database"
  >(
    ["empresas", "solicitudes", "builders", "postulaciones", "database"].includes(initialTab)
      ? initialTab
      : "solicitudes",
  );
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

    const allBuilders: BuilderRecord[] = [];

    // Fetch live records directly from Supabase, joining perfiles for name/email
    try {
      const { data: dbData } = await supabase
        .from("builders")
        .select(
          "id, estado, habilidades, portafolio_url, motivacion, puntaje_reto, resultado_reto, creado_en, aprobado_en, perfiles(nombre_completo)",
        )
        .order("creado_en", { ascending: false });

      if (dbData && dbData.length > 0) {
        dbData.forEach((row: (typeof dbData)[number]) => {
          const profile = row.perfiles as { nombre_completo?: string | null } | null | undefined;
          allBuilders.push({
            id: row.id,
            nombreCompleto: profile?.nombre_completo || undefined,
            email: undefined,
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

          {/* Navigation Tabs (Empresas vs Pipeline vs Expertos vs Postulaciones vs Base de Datos) */}
          <div className="flex items-center gap-3 border-b border-border/80 pb-3 overflow-x-auto">
            <button
              onClick={() => setActiveTab("empresas")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "empresas"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>Empresas Registradas</span>
            </button>

            <button
              onClick={() => setActiveTab("solicitudes")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "solicitudes"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Kanban className="h-4 w-4" />
              <span>Pipeline de Proyectos</span>
            </button>

            <button
              onClick={() => setActiveTab("builders")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "builders"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Gestión de Expertos</span>
            </button>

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

          {activeTab === "empresas" ? (
            <EmpresasAdmin />
          ) : activeTab === "database" ? (
            <DatabaseInspector />
          ) : activeTab === "solicitudes" ? (
            <ProyectosSolicitadosAdmin />
          ) : activeTab === "postulaciones" ? (
            <ProjectApplicationsAdmin />
          ) : (
            <GestionExpertosAdmin />
          )}
        </div>
      </main>
    </div>
  );
}
