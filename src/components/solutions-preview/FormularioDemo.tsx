import { useState } from "react";
import { CheckCircle2, Send, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import type { DemoPreviewConfig } from "./types";

export function FormularioDemo({ config }: { config: DemoPreviewConfig }) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleInputChange = (id: string, value: string) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setSubmitted(true);
    }, 800);
  };

  const handleReset = () => {
    setFormData({});
    setSubmitted(false);
    setIsAnalyzing(false);
  };

  return (
    <div className="flex h-[480px] w-full flex-col overflow-y-auto rounded-2xl border border-border/70 bg-card shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 bg-card/90 px-5 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-foreground">{config.titulo}</h4>
            <p className="text-[10px] text-muted-foreground">{config.descripcion}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 text-muted-foreground hover:text-foreground"
          title="Reiniciar formulario"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 p-6 bg-background space-y-4">
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
            {config.bloques.map((b, i) => (
              <div key={b.id || i} className="space-y-1.5">
                <label className="block text-xs font-medium text-foreground">
                  {b.etiqueta || b.titulo}
                </label>

                {b.tipo_campo === "opcion" && b.opciones?.length ? (
                  <select
                    required
                    value={formData[b.id] || ""}
                    onChange={(e) => handleInputChange(b.id, e.target.value)}
                    className="w-full rounded-xl border border-border/60 bg-card px-3.5 py-2 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Seleccionar una opción...</option>
                    {b.opciones.map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={b.tipo_campo === "email" ? "email" : "text"}
                    required
                    value={formData[b.id] || ""}
                    onChange={(e) => handleInputChange(b.id, e.target.value)}
                    placeholder={b.subtitulo || `Ingresa ${b.etiqueta || b.titulo}`}
                    className="w-full rounded-xl border border-border/60 bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                  />
                )}
              </div>
            ))}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Sparkles className="h-4 w-4 animate-spin" /> Procesando formulario
                    inteligente...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" /> {config.textos_ejemplo[0] || "Procesar con IA"}
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="my-auto max-w-md mx-auto text-center space-y-3 py-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-semibold text-foreground">
              ¡Formulario Procesado con Éxito!
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              La IA validó los datos recibidos y ha generado una respuesta automática categorizada.
            </p>

            <div className="rounded-xl border border-border/60 bg-card p-3.5 text-left space-y-1.5 text-xs">
              <div className="text-[10px] font-semibold text-muted-foreground uppercase">
                Resumen de datos capturados:
              </div>
              {Object.entries(formData).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-border/30 pb-1">
                  <span className="text-muted-foreground">{k}:</span>
                  <span className="font-medium text-foreground">{v}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="mt-2 text-xs text-primary font-medium hover:underline"
            >
              Probar nuevamente →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
