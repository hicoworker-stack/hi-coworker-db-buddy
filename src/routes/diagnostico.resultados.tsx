import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { AIEngine } from "@/lib/ai";
import type { AIProviderResponse, Recommendation, RoadmapPhase } from "@/lib/ai";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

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

type PageState = "loading" | "ready" | "error" | "auth-error";

/* ─────────────────── Main component ─────────────────── */

function ResultadosDiagnostico() {
  const { problemId } = Route.useSearch();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [result, setResult] = useState<AIProviderResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      // ── 1. Auth check ─────────────────────────────────────────
      try {
        const { data: sd } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!sd.session) {
          window.location.replace("/login");
          return;
        }
      } catch {
        window.location.replace("/login");
        return;
      }

      // ── 2. Read AI result from sessionStorage via AI Engine ───
      //    The Engine persisted it there at the end of the Wizard.
      //    The Results page NEVER calls any AI provider directly.
      if (!problemId) {
        if (mounted) {
          setErrorMsg("No se encontró un ID de diagnóstico en la URL.");
          setPageState("error");
        }
        return;
      }

      const persisted = AIEngine.getPersistedResult(problemId);
      if (mounted) {
        if (persisted) {
          setResult(persisted);
          setPageState("ready");
        } else {
          setErrorMsg(
            "No se encontraron resultados para este diagnóstico. " +
              "Es posible que la sesión haya expirado. Vuelve a completar el diagnóstico.",
          );
          setPageState("error");
        }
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
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Cargando resultados…
          </p>
        </div>
      </PageShell>
    );
  }

  /* ── Error ── */
  if (pageState === "error" || !result) {
    return (
      <PageShell>
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-border/60 bg-card/40 p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-destructive/70" />
          <h1 className="mt-4 text-xl font-semibold">
            No se pudieron cargar los resultados
          </h1>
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

  const { analysis, provider, durationMs } = result;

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
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Diagnóstico IA
            </span>
            {/* Provider badge — visible only during development / mock phase */}
            <ProviderBadge provider={provider} durationMs={durationMs} />
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Tu diagnóstico está listo
          </h1>
        </div>

        {/* ── Priority ── */}
        <PriorityCard priority={analysis.priority} />

        {/* ── Summary ── */}
        <SectionCard
          icon={<Sparkles className="h-4 w-4" />}
          title="Resumen del análisis"
          className="mt-4"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            {analysis.summary}
          </p>
        </SectionCard>

        {/* ── Main cause ── */}
        <SectionCard
          icon={<Lightbulb className="h-4 w-4" />}
          title="Causa principal identificada"
          className="mt-4"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            {analysis.mainCause}
          </p>
        </SectionCard>

        {/* ── Recommendations ── */}
        {analysis.recommendations.length > 0 && (
          <SectionCard
            icon={<Zap className="h-4 w-4" />}
            title="Recomendaciones"
            className="mt-4"
          >
            <div className="grid gap-3">
              {analysis.recommendations.map((rec) => (
                <RecommendationCard key={rec.id} rec={rec} />
              ))}
            </div>
          </SectionCard>
        )}

        {/* ── Roadmap ── */}
        {analysis.roadmap.length > 0 && (
          <SectionCard
            icon={<Map className="h-4 w-4" />}
            title="Hoja de ruta"
            className="mt-4"
          >
            <div className="grid gap-4">
              {analysis.roadmap.map((phase) => (
                <RoadmapCard key={phase.phase} phase={phase} />
              ))}
            </div>
          </SectionCard>
        )}

        {/* ── CTA ── */}
        <div className="mt-10 rounded-2xl border border-border/60 bg-card/30 p-6 text-center">
          <BadgeCheck className="mx-auto h-8 w-8 text-muted-foreground/60" />
          <h2 className="mt-3 text-lg font-semibold">¿Quieres una solución a medida?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Un Builder especializado puede implementar estas recomendaciones para ti.
          </p>
          <Link
            to="/dashboard"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Ver opciones en el Dashboard
          </Link>
        </div>
      </div>
    </PageShell>
  );
}

/* ═══════════════════════ Sub-components ═══════════════════════ */

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center px-6">
          <Link
            to="/"
            className="flex items-center gap-2"
            aria-label="Hi COWORKER — Inicio"
          >
            <Logo size={26} priority className="h-6.5 w-6.5" />
            <span className="text-sm font-semibold tracking-tight">
              Hi COWORKER
            </span>
          </Link>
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
    <div
      className={cn(
        "rounded-2xl border border-border/60 bg-card/40 p-5",
        className,
      )}
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="text-muted-foreground/70">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

function PriorityCard({ priority }: { priority: string }) {
  const colors: Record<string, string> = {
    Alta: "border-destructive/40 bg-destructive/5 text-destructive",
    Media: "border-yellow-500/40 bg-yellow-500/5 text-yellow-400",
    Baja: "border-emerald-500/40 bg-emerald-500/5 text-emerald-400",
  };
  const color =
    colors[priority] ?? "border-border/60 bg-card/40 text-muted-foreground";

  return (
    <div
      className={cn(
        "mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium",
        color,
      )}
    >
      <BarChart2 className="h-3.5 w-3.5" />
      Prioridad: {priority}
    </div>
  );
}

function RecommendationCard({ rec }: { rec: Recommendation }) {
  const typeLabels: Record<string, string> = {
    chatbot: "Chatbot",
    automatizacion: "Automatización",
    dashboard: "Dashboard",
    landing_page: "Landing Page",
    crm: "CRM",
    otra: "Solución personalizada",
  };

  return (
    <div className="rounded-xl border border-border/50 bg-background/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold">{rec.title}</h3>
        <span className="shrink-0 rounded-full border border-border/50 bg-card/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
          {typeLabels[rec.type] ?? rec.type}
        </span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {rec.description}
      </p>
      <div className="mt-3 flex gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Esfuerzo: {rec.effort}
        </span>
        <span className="flex items-center gap-1">
          <Zap className="h-3 w-3" />
          Impacto: {rec.impact}
        </span>
      </div>
    </div>
  );
}

function RoadmapCard({ phase }: { phase: RoadmapPhase }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border/70 bg-card/60 font-mono text-xs text-muted-foreground">
          {phase.phase}
        </div>
        <div className="mt-1 w-px flex-1 bg-border/40" />
      </div>
      <div className="pb-5">
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-semibold">{phase.title}</h3>
          <span className="font-mono text-[10px] text-muted-foreground">
            {phase.duration}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {phase.description}
        </p>
        {phase.actions.length > 0 && (
          <ul className="mt-2 space-y-1">
            {phase.actions.map((action, i) => (
              <li
                key={i}
                className="flex items-start gap-1.5 text-xs text-muted-foreground"
              >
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

/** Dev-only badge that shows which AI provider generated the result. */
function ProviderBadge({
  provider,
  durationMs,
}: {
  provider: string;
  durationMs: number;
}) {
  if (provider !== "mock" && !import.meta.env.DEV) return null;
  return (
    <span className="rounded-full border border-border/50 bg-card/40 px-2 py-0.5 font-mono text-[10px] text-muted-foreground/60">
      {provider} · {(durationMs / 1000).toFixed(1)}s
    </span>
  );
}
