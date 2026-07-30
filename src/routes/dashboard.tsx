import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { DashboardSubtitleTypewriter } from "@/components/DashboardSubtitleTypewriter";
import { supabase } from "@/integrations/supabase/client";
import {
  LayoutDashboard,
  Plus,
  BrainCircuit,
  FolderKanban,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  FileText,
  Building2,
  ChevronRight,
  ShieldCheck,
  Search,
  Bot,
  LogOut,
  MessageSquare,
} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Hi COWORKER" },
      { name: "description", content: "Panel principal de control e inteligencia de negocios." },
    ],
  }),
  component: DashboardPage,
});

interface RecentDiagnosis {
  id: string;
  titulo?: string;
  summary?: string;
  priority?: string;
  category?: string;
  created_at?: string;
}

interface SolicitudSummary {
  id: string;
  titulo: string;
  estado: string;
  creado_en?: string;
}

function DashboardPage() {
  const [recentDiagnosis, setRecentDiagnosis] = useState<RecentDiagnosis | null>(null);
  const [solicitudes, setSolicitudes] = useState<SolicitudSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>("Empresa MYPE");

  useEffect(() => {
    let mounted = true;

    async function loadDashboardData() {
      setLoading(true);

      // Check current user session
      let userId: string | undefined;
      try {
        const { data: sd } = await supabase.auth.getSession();
        if (mounted && sd?.session?.user?.email) {
          setUserEmail(sd.session.user.email);
        }
        userId = sd?.session?.user?.id;

        // ── If no session, redirect to login ──
        if (!userId) {
          window.location.assign("/login");
          return;
        }

        // ── Role guard: redirect to the correct dashboard based on DB role ──
        const { data: profile } = await supabase
          .from("perfiles")
          .select("rol")
          .eq("id", userId)
          .maybeSingle();
        const rol = profile?.rol;
        if (rol === "admin") {
          window.location.replace("/admin");
          return;
        }
        if (rol === "builder") {
          window.location.replace("/builder/dashboard");
          return;
        }

        // ── Diagnostic guard: empresa without completed diagnostic must go to /diagnostico ──
        const { data: diagnostico } = await supabase
          .from("problemas")
          .select("id")
          .eq("empresa_id", userId)
          .in("estado", ["completado", "publicado"])
          .limit(1)
          .maybeSingle();

        if (!diagnostico) {
          window.location.replace("/diagnostico");
          return;
        }
      } catch (e) {
        console.warn("[Dashboard] Auth fetch error:", e);
      }

      // Fetch recent completed/published diagnosis (DB first, fallback to local storage)
      try {
        let loadedDiagnosis: RecentDiagnosis | null = null;

        // 1. Attempt database fetch (scoped to current user & completed/published status)
        if (userId) {
          const { data: dbProbs } = await supabase
            .from("problemas")
            .select(
              "id, titulo, descripcion_original, resumen_ia, hoja_de_ruta_ia, creado_en, estado, categoria",
            )
            .eq("empresa_id", userId)
            .in("estado", ["completado", "publicado"])
            .order("creado_en", { ascending: false })
            .limit(1);

          if (dbProbs && dbProbs.length > 0) {
            const p = dbProbs[0];
            let parsedSchema: Record<string, unknown> = {};
            if (p.hoja_de_ruta_ia) {
              try {
                parsedSchema = JSON.parse(p.hoja_de_ruta_ia);
              } catch {
                // ignore
              }
            }

            const recSol = (parsedSchema.recommendedSolution as Record<string, unknown>) || {};
            const rawSolTitle = (recSol.title as string) || "";
            const isPlaceholderTitle =
              !rawSolTitle ||
              rawSolTitle.toLowerCase().includes("preparación") ||
              rawSolTitle.toLowerCase().includes("preparacion");

            const finalTitle = !isPlaceholderTitle
              ? rawSolTitle
              : p.titulo ||
                (parsedSchema.summary as string) ||
                p.descripcion_original ||
                "Diagnóstico Estratégico de Negocio";

            loadedDiagnosis = {
              id: p.id,
              titulo: finalTitle,
              summary:
                (parsedSchema.summary as string) ||
                p.resumen_ia ||
                p.descripcion_original ||
                "Análisis completado mediante Inteligencia Artificial.",
              priority: (parsedSchema.priority as string) || "Alta",
              category: (parsedSchema.problemCategory as string) || p.categoria || "Estrategia",
              created_at: p.creado_en || new Date().toISOString(),
            };
          }
        }

        // 2. Local storage fallback if database returned no items
        if (!loadedDiagnosis && userId) {
          const localProblems = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
          const completedLocals = localProblems.filter(
            (lp: { estado?: string; empresa_id?: string }) =>
              (lp.estado === "completado" || lp.estado === "publicado") && lp.empresa_id === userId,
          );
          if (completedLocals.length > 0) {
            const last = completedLocals[completedLocals.length - 1];
            let parsedSchema: Record<string, unknown> = {};
            if (last.hoja_de_ruta_ia) {
              try {
                parsedSchema = JSON.parse(last.hoja_de_ruta_ia);
              } catch {
                // ignore
              }
            }

            const recSol = (parsedSchema.recommendedSolution as Record<string, unknown>) || {};
            const rawSolTitle = (recSol.title as string) || "";
            const isPlaceholderTitle =
              !rawSolTitle ||
              rawSolTitle.toLowerCase().includes("preparación") ||
              rawSolTitle.toLowerCase().includes("preparacion");

            const finalTitle = !isPlaceholderTitle
              ? rawSolTitle
              : last.titulo ||
                (parsedSchema.summary as string) ||
                last.descripcion_original ||
                "Diagnóstico Estratégico de Negocio";

            loadedDiagnosis = {
              id: last.id,
              titulo: finalTitle,
              summary:
                (parsedSchema.summary as string) ||
                last.resumen_ia ||
                last.descripcion_original ||
                "Análisis completado mediante Inteligencia Artificial.",
              priority: (parsedSchema.priority as string) || "Media",
              category: (parsedSchema.problemCategory as string) || last.categoria || "Operaciones",
              created_at: last.creado_en || new Date().toISOString(),
            };
          }
        }

        if (mounted) {
          setRecentDiagnosis(loadedDiagnosis);
        }
      } catch (err) {
        console.warn("[Dashboard] Error loading diagnosis:", err);
      }

      // Load solicitudes (scoped strictly to current user)
      try {
        let solQuery = supabase
          .from("solicitudes_personalizadas")
          .select("id, descripcion, estado, creado_en")
          .order("creado_en", { ascending: false })
          .limit(3);
        if (userId) solQuery = solQuery.eq("empresa_id", userId);
        const { data: solData } = await solQuery;

        if (solData && solData.length > 0 && mounted) {
          setSolicitudes(
            solData.map(
              (s: { id: string; descripcion?: string; estado?: string; creado_en?: string }) => ({
                id: s.id,
                titulo: s.descripcion || "Solicitud de Solución Personalizada",
                estado: s.estado || "recibido",
                creado_en: s.creado_en,
              }),
            ),
          );
        } else {
          const mockSols = JSON.parse(
            localStorage.getItem("sb-mock-table-solicitudes_personalizadas") || "[]",
          ).filter((s: { empresa_id?: string }) => s.empresa_id === userId);

          if (mockSols.length > 0 && mounted) {
            setSolicitudes(
              mockSols
                .slice(0, 3)
                .map(
                  (s: {
                    id: string;
                    descripcion?: string;
                    estado?: string;
                    creado_en?: string;
                  }) => ({
                    id: s.id,
                    titulo: s.descripcion || "Solicitud de Solución Personalizada",
                    estado: s.estado || "recibido",
                    creado_en: s.creado_en,
                  }),
                ),
            );
          } else if (mounted) {
            setSolicitudes([]);
          }
        }
      } catch (err) {
        console.warn("[Dashboard] Error loading solicitudes:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadDashboardData();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col">
      {/* ── Top Header ── */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={28} className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs text-muted-foreground font-medium">
            <Link
              to="/dashboard"
              className="text-foreground font-semibold flex items-center gap-1.5"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <Link
              to="/solicitudes"
              className="hover:text-foreground transition-colors flex items-center gap-1.5"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              Mis Solicitudes
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {userEmail && (
              <span className="hidden sm:inline-block text-xs text-muted-foreground max-w-[140px] truncate">
                {userEmail}
              </span>
            )}
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                localStorage.removeItem("hi_coworker_local_user_id");
                localStorage.setItem("sb-mock-session", "none");
                window.location.assign("/login");
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/30 px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              title="Cerrar sesión e ingresar con otra cuenta"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>

            <Link
              to="/diagnostico"
              className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo Diagnóstico
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Dashboard Body ── */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8 space-y-8">
        {/* Welcome Section */}
        <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 md:p-8 shadow-xs">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <BrainCircuit className="h-3.5 w-3.5" />
                Panel Inteligente
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                Hola, <span className="text-primary">{userEmail.split("@")[0]}</span>
              </h1>
              <DashboardSubtitleTypewriter />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/diagnostico"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                Iniciar Diagnóstico IA
              </Link>
              <Link
                to="/solicitudes"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 px-5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <FolderKanban className="h-4 w-4" />
                Ver Proyectos
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Diagnósticos</span>
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <BrainCircuit className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold">{recentDiagnosis ? 1 : 0}</div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-500" /> Diagnósticos completados
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Solicitudes Activas</span>
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                <FolderKanban className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold">{solicitudes.length}</div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3 text-amber-500" /> En seguimiento con Experto
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Soluciones Sugeridas
              </span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
                <Bot className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold">{recentDiagnosis ? "3+" : "0"}</div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Chatbot, Automatización, CRM
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card/60 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Nivel Digital</span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="text-2xl font-bold">{recentDiagnosis ? "Avanzado" : "Por definir"}</div>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-emerald-500" /> Optimización MYPE
            </p>
          </div>
        </div>

        {/* Content Grid: Recent Diagnosis & Solicitudes */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Diagnosis (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Diagnóstico Reciente
              </h2>
              <Link
                to="/diagnostico"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                Nuevo Diagnóstico <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            {recentDiagnosis ? (
              <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4 shadow-2xs hover:border-border transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        {recentDiagnosis.category || "General"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(recentDiagnosis.created_at || Date.now()).toLocaleDateString(
                          "es-ES",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold leading-snug">
                      {recentDiagnosis.titulo}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-500">
                    Prioridad: {recentDiagnosis.priority}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {recentDiagnosis.summary}
                </p>

                <div className="pt-2 flex items-center justify-between border-t border-border/40">
                  <span className="text-xs font-medium text-emerald-500 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Solución recomendada lista
                  </span>
                  <Link
                    to="/diagnostico/resultados"
                    search={{ problemId: recentDiagnosis.id }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                  >
                    Ver Informe Completo <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 p-8 text-center space-y-4">
                <BrainCircuit className="mx-auto h-10 w-10 text-muted-foreground/60" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">Aún no has realizado un diagnóstico</h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Describe la situación actual de tu empresa para que nuestra IA te recomiende la
                    mejor solución.
                  </p>
                </div>
                <Link
                  to="/diagnostico"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:opacity-90 transition-opacity"
                >
                  <Plus className="h-3.5 w-3.5" /> Realizar mi primer diagnóstico
                </Link>
              </div>
            )}
          </div>

          {/* Solicitudes & Proyectos Side (1 col) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-primary" />
                Mis Solicitudes
              </h2>
              <Link
                to="/solicitudes"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                Ver todas <ChevronRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {solicitudes.length > 0 ? (
                solicitudes.map((sol) => (
                  <Link
                    key={sol.id}
                    to="/solicitudes/$id"
                    params={{ id: sol.id }}
                    className="block rounded-xl border border-border/70 bg-card p-4 hover:border-primary/50 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-semibold group-hover:text-primary transition-colors line-clamp-1">
                        {sol.titulo}
                      </h4>
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary uppercase">
                        {sol.estado}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2 flex items-center justify-between">
                      <span>ID: {sol.id.slice(0, 10)}...</span>
                      <span className="group-hover:translate-x-0.5 transition-transform">
                        Ver →
                      </span>
                    </p>
                  </Link>
                ))
              ) : (
                <div className="rounded-2xl border border-border/70 bg-card/40 p-6 text-center space-y-3">
                  <FolderKanban className="mx-auto h-8 w-8 text-muted-foreground/50" />
                  <p className="text-xs text-muted-foreground">
                    No tienes solicitudes en desarrollo.
                  </p>
                  <Link
                    to="/solicitudes"
                    className="inline-block text-xs font-semibold text-primary hover:underline"
                  >
                    Ir a solicitudes
                  </Link>
                </div>
              )}
            </div>

            {/* Quick Contact Builder Box - Premium WhatsApp CTA */}
            <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-slate-950/90 text-slate-100 p-5 space-y-4 shadow-sm transition-all duration-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 group">
              <div className="flex items-center justify-between gap-2">
                <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[10px] font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Respuesta habitual: menos de 24 horas</span>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-100 leading-snug">
                  ¿Necesitas una solución para tu negocio?
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Habla directamente con nuestro equipo y recibe orientación personalizada.
                </p>
              </div>

              <a
                href="https://wa.me/51929533430?text=Hola%2C%20necesito%20una%20asesor%C3%ADa%20personalizada.%20%C2%BFPodemos%20agendar%20una%20reuni%C3%B3n%20para%20ver%20qu%C3%A9%20soluci%C3%B3n%20se%20adapta%20mejor%20a%20mi%20negocio%3F"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-all group/btn"
              >
                <span>Hablar por WhatsApp</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Hi COWORKER — Plataforma de Inteligencia y Desarrollo MYPE
      </footer>
    </div>
  );
}

export default DashboardPage;
