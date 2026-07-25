import { CheckCircle2, Clock, XCircle, Sparkles } from "lucide-react";

export type TimelineType =
  "aprobado_preliminarmente" | "pendiente_revision" | "rechazado_automaticamente";

interface OnboardingTimelineProps {
  type: TimelineType;
}

export function OnboardingTimeline({ type }: OnboardingTimelineProps) {
  let steps: Array<{ label: string; status: "completed" | "in_progress" | "pending" | "failed" }> =
    [];

  if (type === "aprobado_preliminarmente") {
    steps = [
      { label: "Registro", status: "completed" },
      { label: "Evaluación IA", status: "completed" },
      { label: "Aprobación", status: "completed" },
      { label: "Próximos proyectos", status: "in_progress" },
    ];
  } else if (type === "pendiente_revision") {
    steps = [
      { label: "Registro", status: "completed" },
      { label: "Evaluación IA", status: "completed" },
      { label: "Revisión Humana", status: "in_progress" },
      { label: "Resultado", status: "pending" },
    ];
  } else {
    steps = [
      { label: "Registro", status: "completed" },
      { label: "Evaluación IA", status: "completed" },
      { label: "Resultado", status: "failed" },
    ];
  }

  return (
    <div className="w-full max-w-xl mx-auto py-4">
      <div className="relative flex items-center justify-between">
        {/* Connecting line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 -translate-y-1/2 bg-border z-0" />

        {steps.map((step, index) => {
          return (
            <div key={index} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all shadow-sm ${
                  step.status === "completed"
                    ? "bg-emerald-500 text-white ring-4 ring-emerald-500/10"
                    : step.status === "in_progress"
                      ? "bg-amber-500 text-white ring-4 ring-amber-500/20 animate-pulse"
                      : step.status === "failed"
                        ? "bg-rose-500 text-white ring-4 ring-rose-500/10"
                        : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                {step.status === "completed" && <CheckCircle2 className="h-5 w-5" />}
                {step.status === "in_progress" && <Clock className="h-5 w-5" />}
                {step.status === "failed" && <XCircle className="h-5 w-5" />}
                {step.status === "pending" && <span className="text-xs">{index + 1}</span>}
              </div>

              <span
                className={`text-[11px] font-semibold text-center whitespace-nowrap ${
                  step.status === "completed"
                    ? "text-emerald-600 dark:text-emerald-400 font-bold"
                    : step.status === "in_progress"
                      ? "text-amber-600 dark:text-amber-400 font-bold"
                      : step.status === "failed"
                        ? "text-rose-600 dark:text-rose-400 font-bold"
                        : "text-muted-foreground"
                }`}
              >
                {step.status === "completed" && "✓ "}
                {step.status === "in_progress" && "⏳ "}
                {step.status === "failed" && "✕ "}
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
