import { createFileRoute, Link } from "@tanstack/react-router";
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
  Loader2,
  AlertCircle,
  Lightbulb,
  Map,
  BadgeCheck,
  Clock,
  Zap,
  BarChart2,
  Wrench,
  TrendingUp,
  HelpCircle,
  ChevronRight,
  LogOut,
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
  const { problemId } = Route.useSearch();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [schema, setSchema] = useState<AIResponseSchema | null>(null);
  const [provider, setProvider] = useState<string>("mock");
  const [durationMs, setDurationMs] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      //    The Results page ONLY consumes AIResponseSchema.
      //    It never calls a provider directly nor knows which one ran.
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
                    setPageState("ready");
                  }
                  return;
                }
              } catch (storageErr) {
                console.warn("No se pudo cargar la copia local del diagnóstico:", storageErr);
              }
              throw new Error(dbErr?.message || "Diagnóstico no encontrado en base de datos.");
            }

            if (dbData.estado !== "completado" || !dbData.hoja_de_ruta_ia) {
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
              } catch (storageErr) {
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

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-6 py-10">
        {/* ── Back ── */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>

        {/* ── Hero ── */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Diagnóstico IA
            </span>
            <ProviderBadge provider={provider} durationMs={durationMs} />
            <CategoryBadge category={schema.problemCategory} />
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Tu diagnóstico está listo
          </h1>
          <PriorityBadge priority={schema.priority} />
        </div>

        {/* ── Summary ── */}
        <SectionCard
          icon={<Sparkles className="h-4 w-4" />}
          title="Resumen del análisis"
          className="mt-6"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">{schema.summary}</p>
          {schema.confidenceScore > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <BarChart2 className="h-3 w-3" />
              Confianza del análisis: {schema.confidenceScore}%
            </div>
          )}
        </SectionCard>

        {/* ── Root causes ── */}
        {schema.rootCauses.length > 0 && (
          <SectionCard
            icon={<Lightbulb className="h-4 w-4" />}
            title="Causas raíz identificadas"
            className="mt-4"
          >
            <div className="grid gap-2">
              {schema.rootCauses.map((cause) => (
                <RootCauseCard key={cause.id} cause={cause} />
              ))}
            </div>
          </SectionCard>
        )}

        {/* ── Recommended solution ── */}
        <SectionCard
          icon={<Zap className="h-4 w-4" />}
          title="Solución recomendada"
          className="mt-4"
        >
          <SolutionCard solution={schema.recommendedSolution} problemSummary={schema.summary} />
        </SectionCard>

        {/* ── Implementation plan ── */}
        {schema.implementationPlan.phases.length > 0 && (
          <SectionCard
            icon={<Map className="h-4 w-4" />}
            title="Plan de implementación"
            className="mt-4"
          >
            <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {schema.implementationPlan.totalDuration}
              </span>
              {schema.implementationPlan.estimatedBudget.max > 0 && (
                <span>
                  Inversión estimada: {schema.implementationPlan.estimatedBudget.currency}{" "}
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

        {/* ── Recommended tools ── */}
        {schema.recommendedTools.length > 0 && (
          <SectionCard
            icon={<Wrench className="h-4 w-4" />}
            title="Herramientas recomendadas"
            className="mt-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {schema.recommendedTools.map((tool, i) => (
                <ToolCard key={`${tool.name}-${i}`} tool={tool} />
              ))}
            </div>
          </SectionCard>
        )}

        {/* ── Expected benefits ── */}
        {schema.expectedBenefits.length > 0 && (
          <SectionCard
            icon={<TrendingUp className="h-4 w-4" />}
            title="Beneficios esperados"
            className="mt-4"
          >
            <div className="grid gap-3">
              {schema.expectedBenefits.map((benefit) => (
                <BenefitCard key={benefit.id} benefit={benefit} />
              ))}
            </div>
          </SectionCard>
        )}

        {/* ── Follow-up questions ── */}
        {schema.followUpQuestions.length > 0 && (
          <SectionCard
            icon={<HelpCircle className="h-4 w-4" />}
            title="Preguntas de seguimiento"
            className="mt-4"
          >
            <p className="mb-3 text-xs text-muted-foreground">
              Responde estas preguntas en el siguiente diagnóstico para obtener un análisis aún más
              preciso.
            </p>
            <div className="grid gap-2">
              {schema.followUpQuestions.map((q) => (
                <FollowUpCard key={q.id} question={q} />
              ))}
            </div>
          </SectionCard>
        )}

        {/* ── CTA ── */}
        <div className="mt-10 rounded-2xl border border-border/60 bg-card/30 p-6 text-center">
          <BadgeCheck className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <h2 className="mt-3 text-lg font-semibold">¿Quieres implementar esta solución?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Un Builder especializado puede poner en marcha estas recomendaciones para ti.
          </p>
          <Link
            to="/dashboard"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Ver opciones en el Dashboard
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}

/* ═══════════════════════ Layout components ═══════════════════════ */

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2" aria-label="Hi COWORKER — Inicio">
            <Logo size={26} priority className="h-6.5 w-6.5" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>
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
    <div className={cn("rounded-2xl border border-border/60 bg-card/40 p-5", className)}>
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="text-muted-foreground/70">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════ Badge components ═══════════════════════ */

function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, string> = {
    Alta: "border-destructive/40 bg-destructive/5 text-destructive",
    Media: "border-yellow-500/40 bg-yellow-500/5 text-yellow-400",
    Baja: "border-emerald-500/40 bg-emerald-500/5 text-emerald-400",
  };
  return (
    <div
      className={cn(
        "mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        map[priority] ?? "border-border/60 bg-card/40 text-muted-foreground",
      )}
    >
      <BarChart2 className="h-3 w-3" />
      Prioridad {priority}
    </div>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const label =
    PROBLEM_CATEGORY_LABELS[category as keyof typeof PROBLEM_CATEGORY_LABELS] ?? category;
  return (
    <span className="rounded-full border border-border/50 bg-card/40 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
      {label}
    </span>
  );
}

function ProviderBadge({ provider, durationMs }: { provider: string; durationMs: number }) {
  if (provider !== "mock" && !import.meta.env.DEV) return null;
  return (
    <span className="rounded-full border border-border/50 bg-card/40 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground/60">
      {provider} · {(durationMs / 1000).toFixed(1)}s
    </span>
  );
}

/* ═══════════════════════ Content components ═══════════════════════ */

function RootCauseCard({ cause }: { cause: RootCause }) {
  const impactColor: Record<string, string> = {
    Alto: "text-destructive/70",
    Medio: "text-yellow-400/80",
    Bajo: "text-emerald-400/80",
  };
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/30 p-3">
      <Lightbulb
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          impactColor[cause.impact] ?? "text-muted-foreground",
        )}
      />
      <div>
        <p className="text-xs leading-relaxed text-foreground/80">{cause.description}</p>
        <span className="mt-1 inline-block text-[10px] text-muted-foreground">
          Impacto: {cause.impact}
        </span>
      </div>
    </div>
  );
}

function SolutionCard({
  solution,
  problemSummary,
}: {
  solution: AIResponseSchema["recommendedSolution"];
  problemSummary?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">{solution.title}</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">{solution.description}</p>
        </div>
        <VistaPreviaSolucionModal
          input={{
            solutionTitle: solution.title,
            solutionDescription: solution.description,
            solutionType: solution.type,
            problemSummary: problemSummary,
          }}
          className="shrink-0 self-start"
        />
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground border-t border-border/40 pt-3">
        {solution.estimatedROI && (
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            ROI estimado: {solution.estimatedROI}
          </span>
        )}
        {solution.timeToImplement && (
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-primary" />
            Tiempo: {solution.timeToImplement}
          </span>
        )}
      </div>
    </div>
  );
}

function PhaseCard({ phase }: { phase: ImplementationPhase }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/70 bg-card/60 font-mono text-xs text-muted-foreground">
          {phase.phase}
        </div>
        <div className="mt-1 w-px flex-1 bg-border/40" />
      </div>
      <div className="pb-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-sm font-semibold">{phase.title}</h3>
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
        {phase.deliverables.length > 0 && (
          <div className="mt-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground/60">
              Entregables
            </p>
            <ul className="mt-1 space-y-0.5">
              {phase.deliverables.map((d, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <BadgeCheck className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground/40" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function ToolCard({ tool }: { tool: RecommendedTool }) {
  const costColor: Record<string, string> = {
    Gratis: "text-emerald-400",
    Freemium: "text-yellow-400",
    Pago: "text-muted-foreground",
  };
  return (
    <div className="rounded-xl border border-border/50 bg-background/40 p-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xs font-semibold">{tool.name}</h3>
        <span className={cn("shrink-0 text-[10px] font-medium", costColor[tool.cost])}>
          {tool.cost}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{tool.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="rounded-full bg-card/60 px-2 py-0.5 text-[10px] text-muted-foreground">
          {tool.category}
        </span>
        {tool.url && (
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-muted-foreground hover:text-foreground"
          >
            Ver →
          </a>
        )}
      </div>
    </div>
  );
}

function BenefitCard({ benefit }: { benefit: ExpectedBenefit }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/30 p-3">
      <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
      <div>
        <h3 className="text-xs font-semibold">{benefit.title}</h3>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          {benefit.description}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-3 text-[10px] text-muted-foreground">
          {benefit.metric && (
            <span className="font-medium text-foreground/70">{benefit.metric}</span>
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
    <div className="rounded-xl border border-border/40 bg-background/30 p-3">
      <p className="text-xs font-medium text-foreground/90">{question.question}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{question.purpose}</p>
    </div>
  );
}
