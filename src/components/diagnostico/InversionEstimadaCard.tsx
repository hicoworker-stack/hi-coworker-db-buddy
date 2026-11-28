import { Coins, Clock, Gauge, Check } from "lucide-react";
import type { AIResponseSchema } from "@/lib/ai";
import { computeEconomicProposal } from "@/lib/economicProposal";
import { cn } from "@/lib/utils";

interface InversionEstimadaCardProps {
  schema?: AIResponseSchema | null;
  className?: string;
}

export function InversionEstimadaCard({ schema, className = "" }: InversionEstimadaCardProps) {
  const proposal = computeEconomicProposal(schema);

  return (
    <div className={cn("rounded-2xl border border-border/60 bg-card p-5 shadow-2xs", className)}>
      {/* Card Title Header matching SectionCard */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-foreground">
          <Coins className="h-4 w-4 text-muted-foreground" />
          <span>Inversión estimada</span>
        </div>
        <span className="rounded-full border border-border/60 bg-muted/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
          {proposal.category}
        </span>
      </div>

      {/* Content matching FollowUpCard / SectionCard inner items */}
      <div className="grid gap-2">
        {/* Solution Title & Investment Range */}
        <div className="rounded-xl border border-border/40 bg-background p-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div>
              <p className="text-xs font-semibold text-foreground">{proposal.solutionTitle}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Categoría: {proposal.category}
              </p>
            </div>
            <div className="shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-border/30">
              <span className="text-[10px] text-muted-foreground block font-mono uppercase">
                Inversión Estimada
              </span>
              <span className="font-display text-xs sm:text-sm font-bold tracking-[-0.02em] tabular-nums text-foreground">
                {proposal.investmentText}
              </span>
            </div>
          </div>
        </div>

        {/* Complexity & Implementation Time Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="rounded-xl border border-border/40 bg-background p-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-muted-foreground" />
              Complejidad:
            </span>
            <span className="text-xs font-semibold text-foreground">{proposal.complexity}</span>
          </div>

          <div className="rounded-xl border border-border/40 bg-background p-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Tiempo estimado:
            </span>
            <span className="font-display text-xs font-semibold tracking-[-0.02em] tabular-nums text-foreground">
              {proposal.timeToImplement}
            </span>
          </div>
        </div>

        {/* What's Included */}
        <div className="rounded-xl border border-border/40 bg-background p-3 space-y-2">
          <p className="text-xs font-semibold text-foreground">Qué incluye la implementación:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {proposal.includes.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
              >
                <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer Note */}
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Esta es una estimación inicial basada en el diagnóstico realizado por la IA. El alcance
          final puede ajustarse según los requerimientos específicos del proyecto.
        </p>
      </div>
    </div>
  );
}
