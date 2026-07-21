import { useState } from "react";
import { ArrowRight, CheckCircle2, Star, Zap, Shield, Sparkles } from "lucide-react";
import type { DemoPreviewConfig } from "./types";

export function LandingPageDemo({ config }: { config: DemoPreviewConfig }) {
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [leadEmail, setLeadEmail] = useState("");

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadEmail) return;
    setLeadCaptured(true);
  };

  const getIcon = (iconName?: string) => {
    switch (iconName) {
      case "shield":
        return <Shield className="h-5 w-5 text-primary" />;
      case "star":
        return <Star className="h-5 w-5 text-primary" />;
      case "zap":
      default:
        return <Zap className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div className="flex h-[480px] w-full flex-col overflow-y-auto rounded-2xl border border-border/70 bg-card shadow-lg">
      {/* Top Navbar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/60 bg-card/90 px-5 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xs">
            HC
          </div>
          <span className="text-xs font-semibold tracking-tight text-foreground">
            {config.titulo}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-medium text-primary">
            Landing Page Demo
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background p-6 text-center">
        <div className="mx-auto max-w-lg space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary">
            <Sparkles className="h-3 w-3" /> Solución Recomendada por IA
          </div>

          <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {config.bloques[0]?.titulo || config.titulo}
          </h3>

          <p className="text-xs text-muted-foreground leading-relaxed">
            {config.bloques[0]?.subtitulo || config.bloques[0]?.contenido || config.descripcion}
          </p>

          {/* Lead Capture Form */}
          {!leadCaptured ? (
            <form
              onSubmit={handleCapture}
              className="mt-4 flex flex-col sm:flex-row items-center gap-2 justify-center"
            >
              <input
                type="email"
                required
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                placeholder="ingresa@tu-correo.com"
                className="h-9 w-full sm:w-64 rounded-xl border border-border/60 bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                className="h-9 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                {config.textos_ejemplo[0] || "Solicitar Demo"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
              ¡Registro simulado exitoso! La IA ha procesado tu solicitud.
            </div>
          )}
        </div>
      </div>

      {/* Feature Blocks */}
      <div className="p-6 bg-background">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-center mb-4">
          Características Principales
        </h4>

        <div className="grid gap-3 sm:grid-cols-2">
          {config.bloques.map((b, i) => (
            <div
              key={b.id || i}
              className="rounded-xl border border-border/60 bg-card p-4 transition-all hover:border-primary/40 hover:shadow-xs"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  {getIcon(b.icono)}
                </div>
                <h5 className="text-xs font-semibold text-foreground">{b.titulo}</h5>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {b.contenido || b.subtitulo}
              </p>
            </div>
          ))}
        </div>

        {/* Action Chips */}
        {config.textos_ejemplo.length > 1 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {config.textos_ejemplo.slice(1).map((text, i) => (
              <button
                key={i}
                type="button"
                onClick={() => alert(`Acción simulada: "${text}"`)}
                className="rounded-full border border-border/60 bg-card px-3 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
              >
                {text}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
