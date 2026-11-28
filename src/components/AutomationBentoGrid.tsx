import { Workflow, Zap, GitBranch, Layers, ShieldCheck, Gauge } from "lucide-react";

export function AutomationBentoGrid() {
  return (
    <section id="sistemas" className="border-b border-border/60 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {/* Section Heading */}
        <div className="max-w-2xl mb-12 lg:mb-16">
          <span className="font-mono text-xs text-muted-foreground tracking-normal">
            resultados reales en tu negocio
          </span>
          <h2 className="mt-3 font-display text-2xl sm:text-4xl lg:text-[2.5rem] font-bold tracking-[-0.02em] text-foreground text-balance leading-[1.15]">
            Automatización pensada para que vendas más y trabajes sin errores
          </h2>
          <p className="mt-4 font-sans text-sm sm:text-base font-normal text-muted-foreground leading-relaxed max-w-xl">
            Eliminamos el trabajo manual en tus ventas, cobranzas e inventario para que recuperes
            horas cada semana y tengas el control total de tu empresa.
          </p>
        </div>

        {/* 3-Column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
          {/* Card 1 (2 cols): Trabajo automático */}
          <article className="md:col-span-2 flex flex-col justify-between rounded-2xl border border-border bg-card/55 dark:bg-zinc-950/60 p-6 sm:p-8 transition-colors duration-200 hover:border-foreground/25">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="max-w-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground mb-5">
                  <Workflow className="h-5 w-5" aria-hidden />
                </div>
                <span className="font-mono text-[11px] text-muted-foreground block mb-1.5">
                  proceso automático
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  Tus ventas y cobros avanzan solos
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  Desde que un cliente te escribe hasta que recibe su boleta o factura, todo queda
                  registrado automáticamente sin copiar datos a mano.
                </p>
              </div>

              <div className="sm:text-right shrink-0">
                <span className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground tabular-nums block">
                  15 h
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  ahorradas por semana
                </span>
              </div>
            </div>

            {/* Clean horizontal business step trace */}
            <div className="mt-8 pt-5 border-t border-border/70 grid grid-cols-3 gap-3 text-xs">
              <div>
                <span className="font-mono text-[10px] text-muted-foreground block">
                  01. atención
                </span>
                <span className="font-medium text-foreground">WhatsApp y Redes</span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-muted-foreground block">
                  02. cotización
                </span>
                <span className="font-medium text-foreground">Precios y Stock</span>
              </div>
              <div>
                <span className="font-mono text-[10px] text-muted-foreground block">
                  03. cierre
                </span>
                <span className="font-medium text-foreground">SUNAT y Entrega</span>
              </div>
            </div>
          </article>

          {/* Card 2 (1 col): Atención al instante */}
          <article className="md:col-span-1 flex flex-col justify-between rounded-2xl border border-border bg-card/55 dark:bg-zinc-950/60 p-6 sm:p-8 transition-colors duration-200 hover:border-foreground/25">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground mb-5">
                <Zap className="h-5 w-5" aria-hidden />
              </div>
              <span className="font-mono text-[11px] text-muted-foreground block mb-1.5">
                atención 24/7
              </span>
              <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                Ningún cliente se queda esperando
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                Responde consultas, envía precios y confirma pedidos de día o de noche sin perder
                ventas por demora.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-border/70 flex items-end justify-between gap-4">
              <div>
                <span className="font-display text-3xl font-bold tracking-[-0.02em] text-foreground tabular-nums block">
                  &lt; 5 seg
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  respuesta al cliente
                </span>
              </div>
              {/* Minimalist bars */}
              <div className="flex items-end gap-1 h-8" aria-hidden>
                <span className="w-1.5 h-3 rounded-xs bg-border" />
                <span className="w-1.5 h-5 rounded-xs bg-border" />
                <span className="w-1.5 h-4 rounded-xs bg-border" />
                <span className="w-1.5 h-7 rounded-xs bg-foreground/70" />
                <span className="w-1.5 h-8 rounded-xs bg-foreground" />
              </div>
            </div>
          </article>

          {/* Card 3 (1 col): Todo conectado */}
          <article className="md:col-span-1 flex flex-col justify-between rounded-2xl border border-border bg-card/55 dark:bg-zinc-950/60 p-6 sm:p-8 transition-colors duration-200 hover:border-foreground/25">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground mb-5">
                <GitBranch className="h-5 w-5" aria-hidden />
              </div>
              <span className="font-mono text-[11px] text-muted-foreground block mb-1.5">
                todo en orden
              </span>
              <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
                Conectado con lo que ya usas
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                Tu WhatsApp, hojas de cálculo, almacén y facturación trabajan juntos sin cambiar tu
                forma de vender.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-border/70">
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-display text-3xl font-bold tracking-[-0.02em] text-foreground tabular-nums">
                  100%
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  cuentas claras al día
                </span>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground truncate">
                WhatsApp · SUNAT · Excel · Bancos
              </p>
            </div>
          </article>

          {/* Card 4 (2 cols): Muestra real y entrega */}
          <article className="md:col-span-2 flex flex-col justify-between rounded-2xl border border-border bg-card/55 dark:bg-zinc-950/60 p-6 sm:p-8 transition-colors duration-200 hover:border-foreground/25">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="max-w-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground mb-5">
                  <Layers className="h-5 w-5" aria-hidden />
                </div>
                <span className="font-mono text-[11px] text-muted-foreground block mb-1.5">
                  sin riesgos para tu negocio
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  Pruébalo funcionando antes de invertir
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  Primero ves una muestra hecha para tu negocio y, cuando estés seguro, nuestros
                  expertos la dejan funcionando en tu operación real.
                </p>
              </div>

              <div className="sm:text-right shrink-0">
                <span className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-foreground tabular-nums block">
                  14 días
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  listo en tu empresa
                </span>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-border/70 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-foreground shrink-0" aria-hidden />
                  <span>0 errores de digitación</span>
                </div>
                <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
                  <Gauge className="h-4 w-4 text-foreground shrink-0" aria-hidden />
                  <span>-68% en tareas repetitivas</span>
                </div>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                acompañamiento continuo
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default AutomationBentoGrid;
