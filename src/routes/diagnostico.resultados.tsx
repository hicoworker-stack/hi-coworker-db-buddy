import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";
import { AIEngine } from "@/lib/ai";
import type {
  AIResponseSchema,
  RootCause,
  RecommendedTool,
  ExpectedBenefit,
  FollowUpQuestion,
  ImplementationPhase,
} from "@/lib/ai";
import { PROBLEM_CATEGORY_LABELS } from "@/lib/ai";
import {
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Lightbulb,
  Map,
  Clock,
  Zap,
  BarChart2,
  Wrench,
  TrendingUp,
  HelpCircle,
  LogOut,
  Send,
  Pencil,
  CheckCircle2,
  Layers,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VistaPreviaSolucionModal } from "@/components/solutions-preview";

export const Route = createFileRoute("/diagnostico/resultados")({
  head: () => ({
    meta: [
      { title: "Resultados del diagnóstico — Hi COWORKER" },
      {
        name: "description",
        content: "Análisis IA personalizado para tu negocio.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResultadosDiagnostico,
  validateSearch: (search: Record<string, unknown>) => ({
    problemId: (search.problemId as string) ?? "",
  }),
});

/* ─────────────────── Types ─────────────────── */

type PageState = "loading" | "ready" | "error";

/* ─────────────────── Main component ─────────────────── */

function ResultadosDiagnostico() {
  const router = useRouter();
  const { problemId } = Route.useSearch();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [schema, setSchema] = useState<AIResponseSchema | null>(null);
  const [provider, setProvider] = useState<string>("mock");
  const [durationMs, setDurationMs] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Publish state
  const [publishing, setPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [submitErrorMsg, setSubmitErrorMsg] = useState<string | null>(null);

  // Toggle for full details
  const [showFullDetails, setShowFullDetails] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      // ── 1. Auth check ────────────────────────────────────────
      try {
        const { data: sd } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!sd.session) {
          console.log("[Resultados] Operating in resilient local mode.");
        }
      } catch (err) {
        console.warn("[Resultados] Auth check warning:", err);
      }

      // ── 2. Read AI result via AIEngine (sessionStorage) ──────
      if (!problemId) {
        if (mounted) {
          setErrorMsg("No se encontró un ID de diagnóstico en la URL.");
          setPageState("error");
        }
        return;
      }

      const persisted = AIEngine.getPersistedResult(problemId);
      if (persisted?.schema) {
        if (mounted) {
          setSchema(persisted.schema);
          setProvider(persisted.provider);
          setDurationMs(persisted.durationMs);
          setPageState("ready");
        }
      } else {
        // Fallback: load from Supabase database
        (async () => {
          try {
            const { data: dbData, error: dbErr } = await supabase
              .from("problemas")
              .select("hoja_de_ruta_ia, estado")
              .eq("id", problemId)
              .single();

            if (dbErr || !dbData) {
              // Intenta cargar desde la tabla mock local en localStorage
              try {
                const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
                const found = list.find(
                  (p: { id: string; hoja_de_ruta_ia?: string }) => p.id === problemId,
                );
                if (found && found.hoja_de_ruta_ia) {
                  const parsedSchema = JSON.parse(found.hoja_de_ruta_ia);
                  if (mounted) {
                    setSchema(parsedSchema);
                    setProvider("local-fallback");
                    setDurationMs(0);
                    if (found.estado === "publicado") {
                      setIsPublished(true);
                    }
                    setPageState("ready");
                  }
                  return;
                }
              } catch (storageErr) {
                console.warn("No se pudo cargar la copia local del diagnóstico:", storageErr);
              }
              throw new Error(dbErr?.message || "Diagnóstico no encontrado en base de datos.");
            }

            if (dbData.estado === "publicado") {
              setIsPublished(true);
            }

            if (
              (dbData.estado !== "completado" && dbData.estado !== "publicado") ||
              !dbData.hoja_de_ruta_ia
            ) {
              // Intenta cargar desde la tabla mock local en localStorage por si acaso
              try {
                const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
                const found = list.find(
                  (p: { id: string; hoja_de_ruta_ia?: string }) => p.id === problemId,
                );
                if (found && found.hoja_de_ruta_ia) {
                  const parsedSchema = JSON.parse(found.hoja_de_ruta_ia);
                  if (mounted) {
                    setSchema(parsedSchema);
                    setProvider("local-fallback");
                    setDurationMs(0);
                    setPageState("ready");
                  }
                  return;
                }
              } catch {
                // ignore
              }

              if (mounted) {
                setErrorMsg(
                  "El diagnóstico aún se está procesando. Por favor, espera unos segundos y recarga la página.",
                );
                setPageState("error");
              }
              return;
            }

            const parsedSchema = JSON.parse(dbData.hoja_de_ruta_ia);
            if (mounted) {
              setSchema(parsedSchema);
              setProvider("gemini");
              setDurationMs(0);
              setPageState("ready");
            }
          } catch (err) {
            console.error("[Resultados] Fallback load error:", err);
            if (mounted) {
              setErrorMsg(
                "No se encontraron resultados para este diagnóstico. " +
                  "Es posible que la sesión haya expirado o el enlace sea incorrecto.",
              );
              setPageState("error");
            }
          }
        })();
      }
    })();

    return () => {
      mounted = false;
    };
  }, [problemId]);

  /* ── Publish Handler ── */
  const handlePublish = async () => {
    if (!problemId || publishing || isPublished) return;
    setPublishing(true);

    let publishFailed = false;

    try {
      // 1. Resolve the current user (empresa_id) so the solicitud is owned correctly
      const { data: sd } = await supabase.auth.getSession();
      const empresaId = sd.session?.user?.id || localStorage.getItem("hi_coworker_local_user_id");

      // 2. Update the problem status to "publicado"
      const { error: problemErr } = await supabase
        .from("problemas")
        .update({ estado: "publicado" })
        .eq("id", problemId);

      if (problemErr) {
        console.warn("[Publish] Could not update problem status:", problemErr.message);
      }

      // 3. Create a solicitudes_personalizadas row linked to the problem
      if (empresaId) {
        try {
          const { data: prof } = await supabase
            .from("perfiles")
            .select("id")
            .eq("id", empresaId)
            .maybeSingle();

          if (!prof) {
            await supabase.from("perfiles").insert({
              id: empresaId,
              nombre_completo: sd.session?.user?.email?.split("@")[0] || "Empresa MYPE",
              rol: "empresa",
            });
          }
        } catch (pe) {
          console.warn("[Publish] Profile check warning:", pe);
        }

        const { error: solErr } = await supabase.from("solicitudes_personalizadas").insert({
          empresa_id: empresaId,
          problema_id: problemId,
          descripcion:
            schema?.recommendedSolution.description ||
            schema?.summary ||
            "Diagnóstico publicado para cotización",
          estado: "recibido",
        });

        if (solErr) {
          console.warn("[Publish] Could not create solicitud:", solErr.message);
          if (solErr.code !== "23505") publishFailed = true;
        }
      }

      // 4. Keep a local backup for offline resilience
      try {
        const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
        const idx = list.findIndex((p: { id: string }) => p.id === problemId);
        if (idx !== -1) {
          list[idx].estado = "publicado";
          localStorage.setItem("sb-mock-table-problemas", JSON.stringify(list));
        }
      } catch (e) {
        console.warn("Local storage backup warning:", e);
      }

      if (publishFailed) {
        setSubmitErrorMsg("No se pudo publicar la solicitud. Inténtalo nuevamente.");
        return;
      }

      setIsPublished(true);
      setPublishSuccess(true);

      // Smooth redirect to dashboard after 1.2s
      setTimeout(() => {
        router.navigate({ to: "/dashboard" });
      }, 1200);
    } catch (err) {
      console.error("Publish error:", err);
      setSubmitErrorMsg("Error inesperado al publicar. Inténtalo nuevamente.");
    } finally {
      setPublishing(false);
    }
  };

  /* ── Loading ── */
  if (pageState === "loading") {
    return (
      <PageShell>
        <GlobalLoadingScreen
          fullScreen={false}
          text="Analizando diagnóstico y cargando resultados"
        />
      </PageShell>
    );
  }

  /* ── Error ── */
  if (pageState === "error" || !schema) {
    return (
      <PageShell>
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-border/60 bg-card/40 p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-destructive/70" />
          <h1 className="mt-4 text-xl font-semibold">No se pudieron cargar los resultados</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {errorMsg ?? "Ocurrió un error inesperado."}
          </p>
          <Link
            to="/diagnostico"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background"
          >
            Volver al diagnóstico
          </Link>
        </div>
      </PageShell>
    );
  }

  /* ── Calculated KPIs ── */
  const kpiImpacto =
    schema.recommendedSolution.estimatedROI ||
    schema.expectedBenefits[0]?.metric ||
    "Alto (+30% ROI)";

  const kpiTiempo =
    schema.recommendedSolution.timeToImplement ||
    schema.implementationPlan.totalDuration ||
    "2–4 semanas";

  const kpiComplejidad =
    schema.priority === "Alta"
      ? "Media–Alta"
      : schema.priority === "Baja"
        ? "Baja (Directa)"
        : "Media (Asistida)";

  const kpiBeneficio = schema.expectedBenefits[0]?.title || "Ahorro de tiempo operativo";

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 pb-28 md:pb-12">
        {/* ── Top Bar / Navigation ── */}
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ir al Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <CategoryBadge category={schema.problemCategory} />
            <ProviderBadge provider={provider} durationMs={durationMs} />
          </div>
        </div>

        {/* ── Hero Title ── */}
        <div className="mt-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Diagnóstico completado
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {schema.recommendedSolution.title || "Solución estructurada para tu MYPE"}
          </h1>
        </div>

        {/* ── Success Toast Banner ── */}
        {publishSuccess && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-300 animate-in fade-in-0 duration-300 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
            <div className="text-xs">
              <p className="font-bold text-sm">¡Solicitud publicada con éxito!</p>
              <p>Redirigiendo a tu panel de control...</p>
            </div>
          </div>
        )}

        {/* ── Executive Summary (Max 3 lines) ── */}
        <div className="mt-5 rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Resumen Ejecutivo
            </span>
            {schema.confidenceScore > 0 && (
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-600">
                Análisis {schema.confidenceScore}%
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-foreground line-clamp-3">
            {schema.summary}
          </p>
        </div>

        {/* ── 4 KPI Cards Grid ── */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* KPI 1: Impacto */}
          <div className="rounded-xl border border-border/70 bg-card p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-semibold">Impacto</span>
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <p
              className="text-sm sm:text-base font-bold text-foreground truncate"
              title={kpiImpacto}
            >
              {kpiImpacto}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Retorno estimado</p>
          </div>

          {/* KPI 2: Tiempo */}
          <div className="rounded-xl border border-border/70 bg-card p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-semibold">Tiempo</span>
              <Clock className="h-3.5 w-3.5 text-blue-500" />
            </div>
            <p
              className="text-sm sm:text-base font-bold text-foreground truncate"
              title={kpiTiempo}
            >
              {kpiTiempo}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Tiempo de entrega</p>
          </div>

          {/* KPI 3: Complejidad */}
          <div className="rounded-xl border border-border/70 bg-card p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-semibold">Complejidad</span>
              <Zap className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <p
              className="text-sm sm:text-base font-bold text-foreground truncate"
              title={kpiComplejidad}
            >
              {kpiComplejidad}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Nivel de ejecución</p>
          </div>

          {/* KPI 4: Beneficio Clave */}
          <div className="rounded-xl border border-border/70 bg-card p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-semibold">Beneficio Clave</span>
              <BarChart2 className="h-3.5 w-3.5 text-indigo-500" />
            </div>
            <p
              className="text-sm sm:text-base font-bold text-foreground truncate"
              title={kpiBeneficio}
            >
              {kpiBeneficio}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate">Ahorro y eficiencia</p>
          </div>
        </div>

        {/* ── 3-Step Timeline: Publicas → Proposals → Select ── */}
        <div className="mt-6 rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs">
          <h2 className="text-xs font-mono uppercase tracking-wider text-muted-foreground font-bold mb-4 flex items-center gap-2">
            <Layers className="h-4 w-4 text-foreground" />
            Cómo hacer realidad este diagnóstico
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 relative">
            {/* Step 1 */}
            <div className="flex flex-col p-4 rounded-xl border border-border/60 bg-background/80 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-background font-mono text-xs font-bold">
                  1
                </span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Paso 1
                </span>
              </div>
              <h3 className="text-sm font-bold text-foreground">Publicas tu diagnóstico</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Con 1 clic conviertes este análisis en una solicitud para la red de Expertos.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col p-4 rounded-xl border border-border/60 bg-background/50 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground font-mono text-xs font-bold border border-border">
                  2
                </span>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Recibes propuestas
                </span>
              </div>
              <h3 className="text-sm font-bold text-foreground">Expertos envían propuestas</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Desarrolladores y especialistas evalúan tu caso y cotizan la solución.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col p-4 rounded-xl border border-border/60 bg-background/50 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground font-mono text-xs font-bold border border-border">
                  3
                </span>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Sin compromiso
                </span>
              </div>
              <h3 className="text-sm font-bold text-foreground">Eliges al mejor Experto</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Revisas presupuestos, eliges a la persona o equipo ideal y comienzan.
              </p>
            </div>
          </div>
        </div>

        {/* ── Main CTAs Block ── */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border border-foreground/15 bg-muted/30">
          <div className="text-center sm:text-left">
            <h3 className="text-base font-bold text-foreground">
              ¿Listo para publicar esta solicitud?
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Publicar es totalmente gratuito y sin compromiso de contratación.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {/* Secondary Discrete Button */}
            <Link
              to="/diagnostico"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-all w-full sm:w-auto cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              Editar diagnóstico
            </Link>

            {/* Unique Primary CTA */}
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || isPublished}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-6 text-sm font-bold text-background transition-all hover:opacity-90 active:scale-[0.98] shadow-md w-full sm:w-auto cursor-pointer disabled:opacity-75"
            >
              {publishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publicando...
                </>
              ) : isPublished ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Solicitud Publicada
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Publicar solicitud a Expertos
                </>
              )}
            </button>
          </div>
          {submitErrorMsg && (
            <p role="alert" className="mt-3 text-sm font-medium text-destructive">
              {submitErrorMsg}
            </p>
          )}
        </div>

        {/* ── Recommended Solution Card (Preview Trigger) ── */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" />
              Solución Sugerida
            </h2>

            <VistaPreviaSolucionModal
              input={{
                solutionTitle: schema.recommendedSolution.title,
                solutionDescription: schema.recommendedSolution.description,
                solutionType: schema.recommendedSolution.type,
                problemSummary: schema.summary,
              }}
            />
          </div>

          <div className="rounded-2xl border border-border/70 bg-card p-5">
            <h3 className="text-sm font-bold text-foreground">
              {schema.recommendedSolution.title}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {schema.recommendedSolution.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground border-t border-border/40 pt-3">
              {schema.recommendedSolution.estimatedROI && (
                <span className="flex items-center gap-1 font-medium text-foreground">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  ROI: {schema.recommendedSolution.estimatedROI}
                </span>
              )}
              {schema.recommendedSolution.timeToImplement && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-blue-500" />
                  Plazo: {schema.recommendedSolution.timeToImplement}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Expandable Details Section (Causes, Plan, Tools, Benefits) ── */}
        <div className="mt-6 border-t border-border/60 pt-6">
          <button
            type="button"
            onClick={() => setShowFullDetails(!showFullDetails)}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/40 transition-all text-xs font-semibold text-foreground cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-foreground/70" />
              {showFullDetails
                ? "Ocultar desglose técnico detallado"
                : "Ver desglose técnico completo (Causas, Plan y Herramientas)"}
            </span>
            {showFullDetails ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>

          {showFullDetails && (
            <div className="mt-6 space-y-6 animate-in fade-in-0 duration-200">
              {/* Root causes */}
              {schema.rootCauses.length > 0 && (
                <SectionCard
                  icon={<Lightbulb className="h-4 w-4" />}
                  title="Causas raíz identificadas"
                >
                  <div className="grid gap-2">
                    {schema.rootCauses.map((cause) => (
                      <RootCauseCard key={cause.id} cause={cause} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Implementation plan */}
              {schema.implementationPlan.phases.length > 0 && (
                <SectionCard
                  icon={<Map className="h-4 w-4" />}
                  title="Plan de implementación por fases"
                >
                  <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Duración: {schema.implementationPlan.totalDuration}
                    </span>
                    {schema.implementationPlan.estimatedBudget.max > 0 && (
                      <span>
                        Inversión: {schema.implementationPlan.estimatedBudget.currency}{" "}
                        {schema.implementationPlan.estimatedBudget.min.toLocaleString()}–
                        {schema.implementationPlan.estimatedBudget.max.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="grid gap-4">
                    {schema.implementationPlan.phases.map((phase) => (
                      <PhaseCard key={phase.phase} phase={phase} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Recommended tools */}
              {schema.recommendedTools.length > 0 && (
                <SectionCard
                  icon={<Wrench className="h-4 w-4" />}
                  title="Herramientas tecnológicas recomendadas"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {schema.recommendedTools.map((tool, i) => (
                      <ToolCard key={`${tool.name}-${i}`} tool={tool} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Expected benefits */}
              {schema.expectedBenefits.length > 0 && (
                <SectionCard
                  icon={<TrendingUp className="h-4 w-4" />}
                  title="Beneficios medibles esperados"
                >
                  <div className="grid gap-3">
                    {schema.expectedBenefits.map((benefit) => (
                      <BenefitCard key={benefit.id} benefit={benefit} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Follow-up questions */}
              {schema.followUpQuestions.length > 0 && (
                <SectionCard
                  icon={<HelpCircle className="h-4 w-4" />}
                  title="Preguntas de seguimiento"
                >
                  <div className="grid gap-2">
                    {schema.followUpQuestions.map((q) => (
                      <FollowUpCard key={q.id} question={q} />
                    ))}
                  </div>
                </SectionCard>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Sticky Mobile CTA Bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/80 bg-background/95 backdrop-blur-md p-3 shadow-lg md:hidden">
        <div className="flex items-center gap-2 max-w-lg mx-auto">
          {/* Secondary Edit button */}
          <Link
            to="/diagnostico"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-semibold text-muted-foreground hover:text-foreground active:scale-[0.98]"
            aria-label="Editar diagnóstico"
          >
            <Pencil className="h-4 w-4" />
          </Link>

          {/* Primary CTA button */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing || isPublished}
            className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background transition-all hover:opacity-90 active:scale-[0.98] shadow-md cursor-pointer disabled:opacity-75"
          >
            {publishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPublished ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ¡Solicitud Publicada!
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Publicar solicitud a Expertos
              </>
            )}
          </button>
        </div>
      </div>
    </PageShell>
  );
}

/* ═══════════════════════ Layout components ═══════════════════════ */

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Hi COWORKER — Inicio">
            <Logo size={26} priority className="h-6.5 w-6.5" />
            <span className="text-sm font-bold tracking-tight">Hi COWORKER</span>
          </Link>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              localStorage.removeItem("hi_coworker_local_user_id");
              localStorage.setItem("sb-mock-session", "none");
              window.location.assign("/login");
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all cursor-pointer"
            title="Cerrar sesión"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}

function SectionCard({
  icon,
  title,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border/60 bg-card p-5 shadow-2xs", className)}>
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
        <span className="text-muted-foreground">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════ Badge components ═══════════════════════ */

function CategoryBadge({ category }: { category: string }) {
  const label =
    PROBLEM_CATEGORY_LABELS[category as keyof typeof PROBLEM_CATEGORY_LABELS] ?? category;
  return (
    <span className="rounded-full border border-border/60 bg-muted/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
      {label}
    </span>
  );
}

function ProviderBadge({ provider, durationMs }: { provider: string; durationMs: number }) {
  if (provider !== "mock" && !import.meta.env.DEV) return null;
  return (
    <span className="rounded-full border border-border/40 bg-muted/30 px-2 py-0.5 font-mono text-[10px] text-muted-foreground/60">
      {provider} · {(durationMs / 1000).toFixed(1)}s
    </span>
  );
}

/* ═══════════════════════ Content components ═══════════════════════ */

function RootCauseCard({ cause }: { cause: RootCause }) {
  const impactColor: Record<string, string> = {
    Alto: "text-destructive",
    Medio: "text-amber-500",
    Bajo: "text-emerald-500",
  };
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background p-3">
      <Lightbulb
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          impactColor[cause.impact] ?? "text-muted-foreground",
        )}
      />
      <div>
        <p className="text-xs leading-relaxed text-foreground font-medium">{cause.description}</p>
        <span className="mt-1 inline-block text-[10px] font-semibold text-muted-foreground">
          Impacto: {cause.impact}
        </span>
      </div>
    </div>
  );
}

function PhaseCard({ phase }: { phase: ImplementationPhase }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted font-mono text-xs font-bold text-foreground">
          {phase.phase}
        </div>
        <div className="mt-1 w-px flex-1 bg-border/40" />
      </div>
      <div className="pb-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-sm font-bold">{phase.title}</h3>
          <span className="font-mono text-[10px] text-muted-foreground">{phase.duration}</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{phase.description}</p>
        {phase.actions.length > 0 && (
          <ul className="mt-2 space-y-1">
            {phase.actions.map((action, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <span className="mt-0.5 text-muted-foreground/40">›</span>
                {action}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ToolCard({ tool }: { tool: RecommendedTool }) {
  const costColor: Record<string, string> = {
    Gratis: "text-emerald-600 dark:text-emerald-400",
    Freemium: "text-amber-600 dark:text-amber-400",
    Pago: "text-muted-foreground",
  };
  return (
    <div className="rounded-xl border border-border/50 bg-background p-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xs font-bold text-foreground">{tool.name}</h3>
        <span className={cn("shrink-0 text-[10px] font-semibold", costColor[tool.cost])}>
          {tool.cost}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{tool.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {tool.category}
        </span>
        {tool.url && (
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-semibold text-foreground hover:underline"
          >
            Ver sitio →
          </a>
        )}
      </div>
    </div>
  );
}

function BenefitCard({ benefit }: { benefit: ExpectedBenefit }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background p-3">
      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
      <div>
        <h3 className="text-xs font-bold text-foreground">{benefit.title}</h3>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          {benefit.description}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-3 text-[10px] text-muted-foreground">
          {benefit.metric && (
            <span className="font-semibold text-foreground">{benefit.metric}</span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {benefit.timeframe}
          </span>
        </div>
      </div>
    </div>
  );
}

function FollowUpCard({ question }: { question: FollowUpQuestion }) {
  return (
    <div className="rounded-xl border border-border/40 bg-background p-3">
      <p className="text-xs font-semibold text-foreground">{question.question}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{question.purpose}</p>
    </div>
  );
}
