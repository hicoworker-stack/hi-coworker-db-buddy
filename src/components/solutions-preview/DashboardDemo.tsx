import { useState } from "react";
import {
  TrendingUp,
  CheckCircle,
  DollarSign,
  Clock,
  BarChart2,
  Filter,
  Download,
  Bell,
} from "lucide-react";
import type { DemoPreviewConfig } from "./types";

export function DashboardDemo({ config }: { config: DemoPreviewConfig }) {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");
  const [multiplier, setMultiplier] = useState(1);

  const handleRangeChange = (range: "7d" | "30d" | "90d") => {
    setTimeRange(range);
    if (range === "7d") setMultiplier(0.35);
    else if (range === "30d") setMultiplier(1);
    else setMultiplier(2.8);
  };

  const getMetricIcon = (iconName?: string) => {
    switch (iconName) {
      case "dollar":
        return <DollarSign className="h-4 w-4 text-emerald-500" />;
      case "check":
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case "clock":
        return <Clock className="h-4 w-4 text-amber-500" />;
      case "trending":
      default:
        return <TrendingUp className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <div className="flex h-[480px] w-full flex-col overflow-y-auto rounded-2xl border border-border/70 bg-card shadow-lg">
      {/* Dashboard Top Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/60 bg-card/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <BarChart2 className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-foreground">{config.titulo}</h4>
            <p className="text-[10px] text-muted-foreground">{config.descripcion}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center rounded-lg border border-border/60 bg-muted/40 p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => handleRangeChange("7d")}
              className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                timeRange === "7d" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              7 días
            </button>
            <button
              type="button"
              onClick={() => handleRangeChange("30d")}
              className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                timeRange === "30d" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              30 días
            </button>
            <button
              type="button"
              onClick={() => handleRangeChange("90d")}
              className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                timeRange === "90d" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              Trimestre
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 bg-background">
        {/* KPI Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {config.bloques.map((b, i) => {
            const rawVal = b.valor || "100";
            let displayVal = rawVal;
            if (rawVal.includes("$")) {
              const num = parseInt(rawVal.replace(/[^0-9]/g, "")) || 4250;
              displayVal = `$${Math.round(num * multiplier).toLocaleString()}`;
            } else if (rawVal.includes("%")) {
              displayVal = rawVal;
            } else {
              const num = parseInt(rawVal.replace(/[^0-9]/g, "")) || 1200;
              displayVal = Math.round(num * multiplier).toLocaleString();
            }

            return (
              <div
                key={b.id || i}
                className="rounded-xl border border-border/60 bg-card p-3.5 shadow-xs transition-all hover:border-primary/40"
              >
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-[11px] font-medium">{b.titulo}</span>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted/50">
                    {getMetricIcon(b.icono)}
                  </div>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-lg font-bold tracking-tight text-foreground">
                    {displayVal}
                  </span>
                  {b.cambio && (
                    <span className="text-[10px] font-medium text-emerald-500">{b.cambio}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart / Visual Overview Simulator */}
        <div className="rounded-xl border border-border/60 bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h5 className="text-xs font-semibold text-foreground">Tendencia de Desempeño</h5>
            <span className="text-[10px] text-muted-foreground">Sincronizado en tiempo real</span>
          </div>

          <div className="flex items-end gap-2 h-28 pt-4 pb-2 border-b border-border/40 px-2">
            {[40, 65, 52, 88, 70, 95, 82, 100].map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                <div
                  style={{ height: `${Math.round(val * (multiplier > 1 ? 0.9 : multiplier))}px` }}
                  className="w-full rounded-t bg-primary/75 group-hover:bg-primary transition-all"
                />
                <span className="text-[8px] text-muted-foreground font-mono">D{idx + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Action Bar */}
        {config.textos_ejemplo.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-medium text-muted-foreground">
              Acciones del panel:
            </span>
            {config.textos_ejemplo.map((actionText, i) => (
              <button
                key={i}
                type="button"
                onClick={() => alert(`Acción ejecutada: "${actionText}"`)}
                className="inline-flex items-center gap-1 rounded-lg border border-border/60 bg-card px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
              >
                {i === 0 ? (
                  <Download className="h-3 w-3 text-primary" />
                ) : (
                  <Filter className="h-3 w-3 text-muted-foreground" />
                )}
                {actionText}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
