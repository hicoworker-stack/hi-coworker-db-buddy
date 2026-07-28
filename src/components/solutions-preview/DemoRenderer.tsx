import {
  CheckCircle2,
  TrendingUp,
  Clock,
  Sparkles,
  AlertCircle,
  Wrench,
  ChevronRight,
  Zap,
} from "lucide-react";
import type { SolutionPreviewInput } from "./types";

interface DemoRendererProps {
  input: SolutionPreviewInput;
}

export function DemoRenderer({ input }: DemoRendererProps) {
  const {
    solutionTitle,
    solutionDescription,
    problemSummary,
    rootCauses = [],
    expectedBenefits = [],
    implementationPlan,
    recommendedTools = [],
    estimatedROI,
    timeToImplement,
  } = input;

  const topProblems = rootCauses.slice(0, 3);
  const topBenefits = expectedBenefits.slice(0, 4);
  const phases = implementationPlan?.phases?.slice(0, 4) ?? [];
  const topTools = recommendedTools.slice(0, 3);

  return (
    <div className="flex flex-col rounded-2xl border border-border/60 overflow-hidden bg-background shadow-sm">
      {/* ── Mock App Header ── */}
      <div className="bg-gradient-to-r from-primary via-primary/90 to-primary/80 px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white leading-tight truncate">
              {solutionTitle}
            </p>
            <p className="text-[10px] text-white/60 mt-0.5">
              Plataforma Digital · Demo IA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {estimatedROI && (
            <span className="hidden sm:flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-bold text-white whitespace-nowrap">
              <TrendingUp className="h-3 w-3" />
              {estimatedROI}
            </span>
          )}
          {timeToImplement && (
            <span className="hidden sm:flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-bold text-white whitespace-nowrap">
              <Clock className="h-3 w-3" />
              {timeToImplement}
            </span>
          )}
        </div>
      </div>

      {/* ── Content sections ── */}
      <div className="flex flex-col divide-y divide-border/40">
        {/* 1. Resumen ejecutivo */}
        {problemSummary && (
          <section className="px-5 py-4 bg-muted/20">
            <SectionLabel icon={<Zap className="h-3.5 w-3.5 text-amber-500" />} label="Resumen Ejecutivo" />
            <p className="text-sm text-foreground leading-relaxed mt-2">
              {problemSummary}
            </p>
          </section>
        )}

        {/* 2. Problemas identificados */}
        {topProblems.length > 0 && (
          <section className="px-5 py-4">
            <SectionLabel
              icon={<AlertCircle className="h-3.5 w-3.5 text-destructive/80" />}
              label="Problema Principal"
            />
            <div className="mt-3 flex flex-col gap-2">
              {topProblems.map((cause, idx) => (
                <div
                  key={cause.id}
                  className="flex items-start gap-2.5 rounded-xl border border-destructive/15 bg-destructive/5 p-3"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive text-[10px] font-bold mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="flex-1 text-xs text-foreground leading-snug">
                    {cause.description}
                  </p>
                  <span className="shrink-0 text-[9px] font-semibold text-destructive/70 bg-destructive/10 px-1.5 py-0.5 rounded whitespace-nowrap">
                    {cause.impact}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Solución propuesta */}
        <section className="px-5 py-4 bg-primary/5">
          <SectionLabel
            icon={<Sparkles className="h-3.5 w-3.5 text-primary" />}
            label="Solución Propuesta"
          />
          <div className="mt-3 flex items-start gap-3 rounded-xl border border-primary/20 bg-card p-4 shadow-xs">
            <div className="h-8 w-8 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">{solutionTitle}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {solutionDescription}
              </p>
            </div>
          </div>
        </section>

        {/* 4. Funcionalidades principales (fases de implementación) */}
        {phases.length > 0 && (
          <section className="px-5 py-4">
            <SectionLabel
              icon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              label="Funcionalidades Principales"
            />
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {phases.map((phase, idx) => (
                <div
                  key={phase.phase}
                  className="group flex items-start gap-2.5 rounded-xl border border-border/60 bg-card p-3 hover:border-primary/30 hover:bg-primary/5 transition-colors"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold group-hover:bg-primary/20 transition-colors">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground leading-snug">
                      {phase.title}
                    </p>
                    {phase.actions?.[0] && (
                      <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                        {phase.actions[0]}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-0.5 mt-1.5 text-[9px] font-semibold text-primary/60">
                      <Clock className="h-2.5 w-2.5" />
                      {phase.duration}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Beneficios esperados */}
        {topBenefits.length > 0 && (
          <section className="px-5 py-4 bg-emerald-500/5">
            <SectionLabel
              icon={<TrendingUp className="h-3.5 w-3.5 text-emerald-500" />}
              label="Beneficios Esperados"
            />
            <div className="mt-3 flex flex-col gap-2">
              {topBenefits.map((benefit) => (
                <div
                  key={benefit.id}
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-foreground">
                      {benefit.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                      {benefit.description}
                    </p>
                    {benefit.timeframe && (
                      <span className="text-[9px] text-muted-foreground/70 mt-0.5 block">
                        {benefit.timeframe}
                      </span>
                    )}
                  </div>
                  {benefit.metric && (
                    <span className="shrink-0 self-start text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md whitespace-nowrap">
                      {benefit.metric}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. Flujo de trabajo */}
        {phases.length > 0 && (
          <section className="px-5 py-4">
            <div className="flex items-center justify-between mb-3">
              <SectionLabel
                icon={<ChevronRight className="h-3.5 w-3.5 text-blue-500" />}
                label="Flujo de Trabajo"
              />
              {implementationPlan?.totalDuration && (
                <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                  Total: {implementationPlan.totalDuration}
                </span>
              )}
            </div>

            <div className="flex flex-col">
              {phases.map((phase, idx) => (
                <div key={phase.phase} className="flex items-start gap-3">
                  {/* connector */}
                  <div className="flex flex-col items-center shrink-0">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold z-10">
                      {idx + 1}
                    </span>
                    {idx < phases.length - 1 && (
                      <div className="w-px flex-1 min-h-[16px] bg-border/60 my-0.5" />
                    )}
                  </div>
                  <div className="flex-1 pb-3">
                    <p className="text-xs font-bold text-foreground leading-snug">
                      {phase.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {phase.duration}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7. Herramientas recomendadas (si existen) */}
        {topTools.length > 0 && (
          <section className="px-5 py-4 bg-muted/20">
            <SectionLabel
              icon={<Wrench className="h-3.5 w-3.5 text-muted-foreground" />}
              label="Componentes Principales"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {topTools.map((tool) => (
                <div
                  key={tool.name}
                  className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-card px-2.5 py-1.5"
                >
                  <span className="text-xs font-semibold text-foreground">
                    {tool.name}
                  </span>
                  <span className="text-[9px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {tool.category}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="flex items-center justify-between px-5 py-3 bg-muted/30 border-t border-border/50 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-primary" />
          Demostración generada con diagnóstico IA
        </span>
        <span className="font-mono">Hi COWORKER Engine</span>
      </div>
    </div>
  );
}

/* ── Internal helper ── */
function SectionLabel({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
