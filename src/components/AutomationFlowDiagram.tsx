import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Webhook,
  Cpu,
  Send,
  ArrowRight,
  Database,
  FileCheck2,
  GitMerge,
  CheckCircle2,
} from "lucide-react";

interface WorkflowStage {
  id: string;
  tag: string;
  title: string;
  detail: string;
  metricLabel: string;
  metric: string;
  icon: typeof Webhook;
}

interface WorkflowPreset {
  id: string;
  label: string;
  statusText: string;
  resultSummary: string;
  stat1Label: string;
  stat1Value: string;
  stat2Label: string;
  stat2Value: string;
  stages: [WorkflowStage, WorkflowStage, WorkflowStage];
}

const WORKFLOW_PRESETS: WorkflowPreset[] = [
  {
    id: "comercial",
    label: "Ventas WhatsApp",
    statusText: "Atención 24/7",
    resultSummary:
      "Pasas de responder en 45 minutos a menos de 5 segundos, con cotización lista y seguimiento automático.",
    stat1Label: "tiempo ahorrado",
    stat1Value: "14 h/sem",
    stat2Label: "más ventas cerradas",
    stat2Value: "+35%",
    stages: [
      {
        id: "trigger",
        tag: "Paso 1 · Mensaje",
        title: "Consulta del Cliente",
        detail: "Recibe el mensaje por WhatsApp y entiende exactamente qué producto busca.",
        metricLabel: "respuesta",
        metric: "< 5 seg",
        icon: Webhook,
      },
      {
        id: "engine",
        tag: "Paso 2 · Cotización",
        title: "Cálculo de Precio",
        detail: "Revisa tu stock disponible y arma la proforma con tus tarifas reales.",
        metricLabel: "precisión",
        metric: "100%",
        icon: Cpu,
      },
      {
        id: "dispatch",
        tag: "Paso 3 · Cierre",
        title: "Envío y Seguimiento",
        detail: "Manda la propuesta al cliente y le recuerda cerrar la compra sin olvidarse.",
        metricLabel: "cierres",
        metric: "+35% más",
        icon: Send,
      },
    ],
  },
  {
    id: "facturacion",
    label: "Boletas SUNAT",
    statusText: "Validado ante SUNAT",
    resultSummary:
      "Cero errores al digitar montos o RUC: el comprobante se valida ante SUNAT y llega al cliente en segundos.",
    stat1Label: "por comprobante",
    stat1Value: "2 seg",
    stat2Label: "errores de registro",
    stat2Value: "0%",
    stages: [
      {
        id: "trigger",
        tag: "Paso 1 · Venta",
        title: "Pago Confirmado",
        detail: "Detecta automáticamente cada venta hecha en tienda, web o transferencia.",
        metricLabel: "registro",
        metric: "Automático",
        icon: Database,
      },
      {
        id: "engine",
        tag: "Paso 2 · Revisión",
        title: "Validación de Datos",
        detail: "Verifica RUC, DNI e IGV al instante para evitar rechazos o multas.",
        metricLabel: "exactitud",
        metric: "100%",
        icon: FileCheck2,
      },
      {
        id: "dispatch",
        tag: "Paso 3 · Entrega",
        title: "Envío al Cliente",
        detail: "Emite el comprobante oficial ante SUNAT y envía el PDF por WhatsApp.",
        metricLabel: "tiempo",
        metric: "2 seg",
        icon: Send,
      },
    ],
  },
  {
    id: "operaciones",
    label: "Control Stock",
    statusText: "Alerta antes de quiebre",
    resultSummary:
      "Sabes exactamente qué producto se vende más y cuándo reponer antes de perder clientes por falta de mercadería.",
    stat1Label: "menos faltantes",
    stat1Value: "-82%",
    stat2Label: "ahorro en conteo",
    stat2Value: "10 h/sem",
    stages: [
      {
        id: "trigger",
        tag: "Paso 1 · Almacén",
        title: "Conteo en Vivo",
        detail: "Descuenta cada producto vendido de tu inventario en todas tus tiendas.",
        metricLabel: "control",
        metric: "En vivo",
        icon: Database,
      },
      {
        id: "engine",
        tag: "Paso 2 · Alerta",
        title: "Aviso de Stock Bajo",
        detail: "Calcula cuántos días de mercadería te quedan según tu ritmo de ventas.",
        metricLabel: "anticipación",
        metric: "7 días",
        icon: GitMerge,
      },
      {
        id: "dispatch",
        tag: "Paso 3 · Reposición",
        title: "Pedido a Proveedor",
        detail: "Prepara la lista exacta de compra para que nunca falte lo que más vendes.",
        metricLabel: "ahorro",
        metric: "10 h/sem",
        icon: CheckCircle2,
      },
    ],
  },
];

export function AutomationFlowDiagram() {
  const [selectedId, setSelectedId] = useState<string>(WORKFLOW_PRESETS[0].id);
  const activePreset =
    WORKFLOW_PRESETS.find((preset) => preset.id === selectedId) ?? WORKFLOW_PRESETS[0];

  return (
    <div className="lg:col-span-7 relative w-full">
      <div className="relative rounded-2xl border border-border bg-card/85 dark:bg-zinc-950/90 backdrop-blur-xl overflow-hidden transition-colors duration-200">
        {/* Top segmented bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 sm:px-6 py-3.5 bg-muted/30 dark:bg-zinc-900/40">
          <div
            role="tablist"
            aria-label="Soluciones para tu negocio"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-background/80 dark:bg-zinc-900/80 p-1 w-full sm:w-auto"
          >
            {WORKFLOW_PRESETS.map((preset) => {
              const isSelected = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(preset.id)}
                  className={`font-sans flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? "bg-foreground text-background shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <span className="hidden sm:inline-block font-mono text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
            {activePreset.statusText}
          </span>
        </div>

        {/* Diagram Body */}
        <div className="p-5 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePreset.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* 3-Step Horizontal Business Flow */}
              <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
                {/* Connecting horizontal hairline on desktop */}
                <div
                  aria-hidden
                  className="hidden sm:block absolute top-1/2 left-[12%] right-[12%] h-px -translate-y-1/2 bg-border z-0"
                />

                {activePreset.stages.map((stage, idx) => {
                  const Icon = stage.icon;
                  return (
                    <div
                      key={stage.id}
                      className="relative z-10 flex flex-col justify-between rounded-xl border border-border bg-background dark:bg-zinc-900/70 p-4 transition-colors duration-150 hover:border-foreground/30"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-muted/50 dark:bg-zinc-800/80 text-foreground shrink-0">
                            <Icon className="h-4 w-4" aria-hidden />
                          </div>
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>

                        <p className="font-mono text-[11px] text-muted-foreground mb-1 truncate">
                          {stage.tag}
                        </p>
                        <h3 className="font-display text-sm font-semibold tracking-[-0.02em] text-foreground">
                          {stage.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {stage.detail}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-muted-foreground">{stage.metricLabel}</span>
                        <span className="font-display font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                          {stage.metric}
                        </span>
                      </div>

                      {idx < 2 && (
                        <div
                          aria-hidden
                          className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-5 w-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Business Result Summary & Impact Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-5 border-t border-border">
                <div className="md:col-span-7 flex flex-col justify-center rounded-xl border border-border bg-muted/30 dark:bg-zinc-900/50 px-4 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                    Resultado en tu negocio
                  </span>
                  <p className="font-sans text-xs leading-relaxed text-foreground">
                    {activePreset.resultSummary}
                  </p>
                </div>

                <div className="md:col-span-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-muted/30 dark:bg-zinc-900/50 px-4 py-3">
                    <span className="font-mono text-[10px] text-muted-foreground block">
                      {activePreset.stat1Label}
                    </span>
                    <span className="font-display text-lg font-bold tracking-[-0.02em] text-foreground tabular-nums whitespace-nowrap">
                      {activePreset.stat1Value}
                    </span>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 dark:bg-zinc-900/50 px-4 py-3">
                    <span className="font-mono text-[10px] text-muted-foreground block">
                      {activePreset.stat2Label}
                    </span>
                    <span className="font-display text-lg font-bold tracking-[-0.02em] text-foreground tabular-nums whitespace-nowrap">
                      {activePreset.stat2Value}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default AutomationFlowDiagram;
