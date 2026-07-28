import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Zap,
  TrendingUp,
  Settings,
  ChevronRight,
  Bell,
  User,
  CheckCircle2,
  Sparkles,
  Package,
  Users,
  FileText,
  BarChart3,
  Shield,
  Activity,
  AlertCircle,
  ArrowRight,
  Wrench,
  Play,
  Search,
  Star,
  Layers,
  X,
  Clock,
  Circle,
} from "lucide-react";
import type { SolutionPreviewInput } from "./types";

/* ─── Props ───────────────────────────────────────────────────── */
interface DemoRendererProps {
  input: SolutionPreviewInput;
  onClose?: () => void;
}

/* ─── View ids ────────────────────────────────────────────────── */
type ViewId = "inicio" | "modulo-0" | "modulo-1" | "modulo-2" | "automatizaciones" | "resultados" | "configuracion";

/* ─── KPI color palette ───────────────────────────────────────── */
const KPI_COLORS = [
  {
    ring: "border-emerald-500/25 bg-emerald-500/5 hover:border-emerald-500/50",
    value: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  {
    ring: "border-blue-500/25 bg-blue-500/5 hover:border-blue-500/50",
    value: "text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  {
    ring: "border-violet-500/25 bg-violet-500/5 hover:border-violet-500/50",
    value: "text-violet-600 dark:text-violet-400",
    dot: "bg-violet-500",
  },
  {
    ring: "border-amber-500/25 bg-amber-500/5 hover:border-amber-500/50",
    value: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },
] as const;

const MODULE_ICONS = [Package, Users, FileText] as const;

/* ══════════════════════════════════════════════════════════════ */
export function DemoRenderer({ input, onClose }: DemoRendererProps) {
  const [activeView, setActiveView] = useState<ViewId>("inicio");
  const [toast, setToast] = useState<string | null>(null);
  const [skeletonDone, setSkeletonDone] = useState(false);

  /* Skeleton inicial de 900 ms para simular carga */
  useEffect(() => {
    const t = setTimeout(() => setSkeletonDone(true), 900);
    return () => clearTimeout(t);
  }, []);

  /* Toast helper */
  const fire = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  /* ── Data extraction ────────────────────────────────────────── */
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
    businessSector,
  } = input;

  const phases   = implementationPlan?.phases ?? [];
  const problems = rootCauses.slice(0, 3);
  const benefits = expectedBenefits.slice(0, 4);
  const tools    = recommendedTools.slice(0, 4);

  /* KPI cards: derived from benefits + time/ROI */
  const kpis = [
    ...(benefits.slice(0, 3).map((b, i) => ({
      label: b.title,
      value: b.metric ?? "↑ Alto impacto",
      sub:   b.timeframe,
      color: KPI_COLORS[i],
    }))),
    {
      label: "Plazo de entrega",
      value: timeToImplement ?? "2-4 sem.",
      sub:   "desde el inicio",
      color: KPI_COLORS[3],
    },
  ].slice(0, 4);

  /* Sidebar nav */
  const navItems: { id: ViewId; label: string; Icon: React.ElementType }[] = [
    { id: "inicio",           label: "Inicio",           Icon: LayoutDashboard },
    ...phases.slice(0, 3).map((p, i) => ({
      id: `modulo-${i}` as ViewId,
      label: p.title.length > 17 ? p.title.slice(0, 17) + "…" : p.title,
      Icon: MODULE_ICONS[i],
    })),
    { id: "automatizaciones", label: "Automatizaciones", Icon: Zap         },
    { id: "resultados",       label: "Resultados",       Icon: TrendingUp  },
    { id: "configuracion",    label: "Configuración",    Icon: Settings     },
  ];

  /* ── Shared: fade wrapper ───────────────────────────────────── */
  const View = ({ children }: { children: React.ReactNode }) => (
    <div className="flex flex-col h-full animate-in fade-in-0 duration-200">
      {children}
    </div>
  );

  /* ─────────────────────────────────────────────────────────────
     RENDER
  ─────────────────────────────────────────────────────────────── */
  return (
    <div className="relative flex flex-col h-full bg-background overflow-hidden">

      {/* ── Toast ──────────────────────────────────────────────── */}
      {toast && (
        <div className="absolute top-3 right-3 z-50 flex items-center gap-2 rounded-xl bg-foreground/95 text-background text-[11px] font-semibold px-3 py-2 shadow-xl animate-in slide-in-from-top-2 duration-200 backdrop-blur-sm">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}

      {/* ── Top App Bar ────────────────────────────────────────── */}
      <header className="flex items-center gap-3 px-4 h-11 border-b border-border/50 bg-card shrink-0">
        {/* Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
          </div>
          <span className="text-xs font-bold text-foreground truncate max-w-[160px] hidden sm:block">
            {solutionTitle}
          </span>
        </div>

        <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded-full hidden sm:inline">
          DEMO
        </span>

        {/* Breadcrumb */}
        <div className="hidden md:flex items-center gap-1 text-[10px] text-muted-foreground ml-1">
          <span>{navItems.find(n => n.id === activeView)?.label ?? "Inicio"}</span>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => fire("Función de búsqueda disponible en la versión real.")}
            className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => fire("Sin notificaciones pendientes.")}
            className="relative h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Bell className="h-3.5 w-3.5" />
            <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>
          <button
            onClick={() => fire("Perfil de usuario.")}
            className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          >
            <User className="h-3.5 w-3.5" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="ml-1 h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* ── Body: sidebar + main ───────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Sidebar ──────────────────────────────────────────── */}
        <nav className="w-44 shrink-0 border-r border-border/40 bg-muted/20 flex flex-col overflow-y-auto">
          <div className="px-2 py-3 flex flex-col gap-0.5">
            {navItems.map(({ id, label, Icon }) => {
              const active = activeView === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveView(id)}
                  className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-all text-left w-full ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-card hover:text-foreground"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 transition-transform ${active ? "" : "group-hover:scale-110"}`} />
                  <span className="flex-1 truncate">{label}</span>
                  {active && <ChevronRight className="h-3 w-3 shrink-0 opacity-70" />}
                </button>
              );
            })}
          </div>

          {/* Sidebar footer */}
          <div className="mt-auto border-t border-border/40 px-3 py-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                <User className="h-3 w-3 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-foreground truncate">Mi Empresa</p>
                <p className="text-[9px] text-muted-foreground truncate">{businessSector ?? "General"}</p>
              </div>
            </div>
            {/* Live indicator */}
            <div className="mt-2 flex items-center gap-1.5 text-[9px] text-muted-foreground">
              <Circle className="h-1.5 w-1.5 fill-emerald-500 text-emerald-500 animate-pulse" />
              Demo activa
            </div>
          </div>
        </nav>

        {/* ── Main content ─────────────────────────────────────── */}
        <main className="flex-1 overflow-hidden">

          {/* ════════════ INICIO ════════════ */}
          {activeView === "inicio" && (
            <View>
              {/* Hero banner */}
              <div className="shrink-0 bg-gradient-to-br from-primary via-primary/85 to-primary/70 px-5 pt-5 pb-4">
                <p className="text-[10px] font-bold text-primary-foreground/60 uppercase tracking-widest mb-1">
                  Tu Plataforma Digital
                </p>
                <h1 className="text-lg font-extrabold text-white leading-tight">
                  {solutionTitle}
                </h1>
                <p className="text-xs text-white/75 mt-1 leading-snug max-w-sm line-clamp-2">
                  {solutionDescription}
                </p>

                {/* Hero actions + badges */}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <button
                    onClick={() => { setActiveView("automatizaciones"); fire("Explorando automatizaciones..."); }}
                    className="flex items-center gap-1.5 rounded-lg bg-white text-primary text-[10px] font-bold px-3 py-1.5 hover:bg-white/90 active:scale-[0.97] transition-all shadow-sm"
                  >
                    <Play className="h-3 w-3 fill-primary" />
                    Cómo funciona
                  </button>
                  <button
                    onClick={() => { setActiveView("resultados"); fire("Cargando resultados..."); }}
                    className="flex items-center gap-1.5 rounded-lg bg-white/15 border border-white/25 text-white text-[10px] font-bold px-3 py-1.5 hover:bg-white/25 active:scale-[0.97] transition-all"
                  >
                    <TrendingUp className="h-3 w-3" />
                    Ver impacto
                  </button>
                  {estimatedROI && (
                    <span className="ml-auto flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-bold text-white">
                      <TrendingUp className="h-3 w-3" />
                      {estimatedROI}
                    </span>
                  )}
                </div>
              </div>

              {/* KPI row */}
              <div className="shrink-0 grid grid-cols-4 gap-2 px-4 py-3 border-b border-border/40">
                {skeletonDone
                  ? kpis.map((k, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => fire(`Detalle: ${k.label}`)}
                        className={`rounded-xl border p-2.5 text-left transition-all hover:shadow-md cursor-pointer ${k.color.ring}`}
                      >
                        <p className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wide leading-none mb-1 line-clamp-1">
                          {k.label}
                        </p>
                        <p className={`text-xs font-extrabold ${k.color.value}`}>{k.value}</p>
                        {k.sub && (
                          <p className="text-[9px] text-muted-foreground mt-0.5 truncate">{k.sub}</p>
                        )}
                      </button>
                    ))
                  : Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="rounded-xl border border-border/40 p-2.5 animate-pulse bg-muted/30 h-14" />
                    ))
                }
              </div>

              {/* Two-column: problems + roadmap */}
              <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-2 gap-3 px-4 py-3">
                  {/* Problems */}
                  <div>
                    <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      <AlertCircle className="h-3 w-3 text-destructive/70" />
                      Problemas a resolver
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {problems.map((c, i) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => fire("La plataforma automatiza este proceso.")}
                          className="flex items-start gap-2 rounded-xl border border-border/60 bg-card p-2.5 hover:border-primary/30 hover:bg-primary/5 transition-all group text-left"
                        >
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive text-[9px] font-bold mt-0.5">
                            {i + 1}
                          </span>
                          <p className="text-[10px] text-foreground leading-snug">{c.description}</p>
                          <span className="shrink-0 text-[8px] font-semibold text-destructive/60 bg-destructive/8 px-1 py-0.5 rounded self-start">
                            {c.impact}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Roadmap */}
                  <div>
                    <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      <Layers className="h-3 w-3 text-primary" />
                      Plan de entrega
                      {implementationPlan?.totalDuration && (
                        <span className="ml-auto text-[9px] font-normal normal-case text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                          {implementationPlan.totalDuration}
                        </span>
                      )}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {phases.slice(0, 3).map((p, i) => (
                        <button
                          key={p.phase}
                          type="button"
                          onClick={() => setActiveView(`modulo-${i}` as ViewId)}
                          className="flex items-center gap-2 rounded-xl border border-border/60 bg-card p-2.5 hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm transition-all group text-left"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-[9px] font-bold">
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold text-foreground truncate">{p.title}</p>
                            <p className="text-[9px] text-muted-foreground">{p.duration}</p>
                          </div>
                          <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick summary strip */}
                {problemSummary && (
                  <div className="mx-4 mb-4 rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide mb-1">Diagnóstico IA</p>
                    <p className="text-xs text-foreground leading-relaxed line-clamp-3">{problemSummary}</p>
                  </div>
                )}
              </div>
            </View>
          )}

          {/* ════════════ MÓDULOS ════════════ */}
          {phases.slice(0, 3).map((phase, i) =>
            activeView === (`modulo-${i}` as ViewId) && (
              <View key={i}>
                {/* Module header */}
                <div className="shrink-0 px-5 py-4 border-b border-border/40 bg-card">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      {(() => { const Icon = MODULE_ICONS[i]; return <Icon className="h-5 w-5 text-primary" />; })()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-foreground">{phase.title}</h2>
                        <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                          Fase {phase.phase}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        {phase.duration}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-2.5 line-clamp-2">{phase.description}</p>
                </div>

                {/* Feature list */}
                <div className="flex-1 overflow-y-auto px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Funcionalidades de esta fase
                  </p>
                  <div className="flex flex-col gap-2">
                    {(phase.actions.length > 0
                      ? phase.actions
                      : ["Configuración inicial", "Integración de datos", "Pruebas y validación"]
                    ).map((action, ai) => (
                      <button
                        key={ai}
                        type="button"
                        onClick={() => fire(`"${action}" activado correctamente.`)}
                        className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3 hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm transition-all group text-left"
                      >
                        <div className="h-7 w-7 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <p className="flex-1 text-xs font-medium text-foreground">{action}</p>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>

                  {/* Phase navigation */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/40">
                    {i > 0 ? (
                      <button
                        onClick={() => setActiveView(`modulo-${i - 1}` as ViewId)}
                        className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-colors"
                      >
                        ← Fase anterior
                      </button>
                    ) : <span />}
                    {i < Math.min(2, phases.length - 1) && (
                      <button
                        onClick={() => setActiveView(`modulo-${i + 1}` as ViewId)}
                        className="flex items-center gap-1 text-[10px] font-bold text-primary hover:text-primary/80 transition-colors"
                      >
                        Siguiente fase →
                      </button>
                    )}
                  </div>
                </div>
              </View>
            )
          )}

          {/* ════════════ AUTOMATIZACIONES ════════════ */}
          {activeView === "automatizaciones" && (
            <View>
              <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-border/40 bg-card">
                <div>
                  <h2 className="text-sm font-bold text-foreground">Automatizaciones</h2>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Procesos que el sistema ejecutará por ti, sin intervención manual
                  </p>
                </div>
                <button
                  onClick={() => fire("Simulación iniciada correctamente.")}
                  className="flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1.5 hover:bg-primary/90 active:scale-[0.97] transition-all shadow-sm"
                >
                  <Play className="h-3 w-3 fill-primary-foreground" />
                  Simular
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4">
                {/* Flow: before */}
                <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-3 mb-2">
                  <AlertCircle className="h-5 w-5 text-destructive/70 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-foreground">Estado actual — Sin automatizar</p>
                    <p className="text-[10px] text-muted-foreground leading-snug mt-0.5 line-clamp-2">
                      {problems[0]?.description ?? problemSummary ?? "Procesos manuales que generan errores y pérdida de tiempo."}
                    </p>
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex justify-center my-1">
                  <div className="flex flex-col items-center">
                    <div className="w-px h-3 bg-border/60" />
                    <Zap className="h-4 w-4 text-primary" />
                    <div className="w-px h-3 bg-border/60" />
                  </div>
                </div>

                {/* Automations */}
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Automatizaciones activadas
                </p>
                <div className="flex flex-col gap-2 mb-3">
                  {phases.slice(0, 4).map((phase, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => fire(`Automatización "${phase.title}" configurada.`)}
                      className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3 hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:shadow-sm transition-all group text-left"
                    >
                      <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[9px] font-bold shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">{phase.title}</p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {phase.actions?.[0] ?? phase.description}
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Activo
                      </div>
                    </button>
                  ))}
                </div>

                {/* Arrow */}
                <div className="flex justify-center my-1">
                  <div className="flex flex-col items-center">
                    <div className="w-px h-3 bg-border/60" />
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <div className="w-px h-3 bg-border/60" />
                  </div>
                </div>

                {/* Result */}
                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                  <TrendingUp className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-foreground">Resultado esperado</p>
                    <p className="text-[10px] text-muted-foreground leading-snug mt-0.5">
                      {benefits[0]?.description ?? "Mayor eficiencia y reducción de errores operativos."}
                      {benefits[0]?.metric && (
                        <span className="ml-1 font-bold text-emerald-600 dark:text-emerald-400">
                          · {benefits[0].metric}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </View>
          )}

          {/* ════════════ RESULTADOS ════════════ */}
          {activeView === "resultados" && (
            <View>
              <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-border/40 bg-card">
                <div>
                  <h2 className="text-sm font-bold text-foreground">Resultados Esperados</h2>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Impacto proyectado tras la implementación
                  </p>
                </div>
                {estimatedROI && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-center">
                    <p className="text-[9px] text-muted-foreground font-medium">ROI estimado</p>
                    <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 leading-tight">
                      {estimatedROI}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
                {/* Benefits grid */}
                <div className="grid grid-cols-1 gap-2">
                  {benefits.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => fire(`Detalle: ${b.title}`)}
                      className={`flex items-start gap-3 rounded-xl border p-3 text-left hover:shadow-md transition-all cursor-pointer ${KPI_COLORS[i % 4].ring}`}
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-foreground">{b.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{b.description}</p>
                        {b.timeframe && (
                          <p className="text-[9px] text-muted-foreground/70 mt-1">· {b.timeframe}</p>
                        )}
                      </div>
                      {b.metric && (
                        <span className={`shrink-0 self-start text-[10px] font-bold px-2 py-0.5 rounded-lg border whitespace-nowrap ${KPI_COLORS[i % 4].value} ${KPI_COLORS[i % 4].ring}`}>
                          {b.metric}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Tools */}
                {tools.length > 0 && (
                  <>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1">
                      Herramientas incluidas
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {tools.map((tool) => (
                        <button
                          key={tool.name}
                          type="button"
                          onClick={() => fire(`${tool.name} integrado en la plataforma.`)}
                          className="flex items-center gap-2 rounded-xl border border-border/60 bg-card p-2.5 hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm transition-all text-left group"
                        >
                          <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                            <Wrench className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-foreground truncate">{tool.name}</p>
                            <p className="text-[9px] text-muted-foreground truncate">{tool.category}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </View>
          )}

          {/* ════════════ CONFIGURACIÓN ════════════ */}
          {activeView === "configuracion" && (
            <View>
              <div className="shrink-0 px-5 py-4 border-b border-border/40 bg-card">
                <h2 className="text-sm font-bold text-foreground">Configuración</h2>
                <p className="text-[10px] text-muted-foreground mt-0.5">Personaliza tu plataforma</p>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
                {(
                  [
                    { label: "Nombre de la empresa",  value: "Mi Empresa MYPE",      Icon: User      },
                    { label: "Sector",                value: businessSector ?? "General", Icon: BarChart3 },
                    { label: "Solución activa",       value: solutionTitle,           Icon: Shield    },
                    { label: "Estado del proyecto",   value: "En preparación",        Icon: Activity  },
                    { label: "Plazo de entrega",      value: timeToImplement ?? "Por definir", Icon: Clock },
                  ] as const
                ).map(({ label, value, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => fire(`Editando: ${label}`)}
                    className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3 hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm transition-all group text-left"
                  >
                    <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                      <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px] text-muted-foreground">{label}</p>
                      <p className="text-xs font-semibold text-foreground truncate">{value}</p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                  </button>
                ))}

                {/* CTA */}
                <button
                  onClick={() => fire("¡Solicita este proyecto con el equipo de Hi COWORKER!")}
                  className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold py-3 hover:bg-primary/90 active:scale-[0.98] transition-all shadow-md"
                >
                  <Star className="h-4 w-4" />
                  Solicitar implementación real
                </button>
              </div>
            </View>
          )}
        </main>
      </div>

      {/* ── Status bar ─────────────────────────────────────────── */}
      <footer className="flex items-center justify-between px-4 h-7 border-t border-border/40 bg-muted/20 shrink-0 text-[9px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Demo · Diagnóstico IA personalizado
        </span>
        <span className="font-mono hidden sm:block">Hi COWORKER Engine</span>
      </footer>
    </div>
  );
}
