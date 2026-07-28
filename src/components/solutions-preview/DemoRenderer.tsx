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
  AlertCircle,
  ArrowRight,
  Wrench,
  Play,
  Search,
  Star,
  Moon,
  Sun,
  X,
  Clock,
  Activity,
  Rocket,
  Shield,
  ArrowUpRight,
} from "lucide-react";
import type { SolutionPreviewInput } from "./types";

/* ── Types ──────────────────────────────────────────────────────── */
type ViewId =
  | "inicio"
  | "modulo-0"
  | "modulo-1"
  | "modulo-2"
  | "automatizaciones"
  | "resultados"
  | "configuracion";

interface DemoRendererProps {
  input: SolutionPreviewInput;
  onClose?: () => void;
}

/* ── Design constants ───────────────────────────────────────────── */
const C = {
  indigo: "#4f46e5",
  violet: "#7c3aed",
  emerald: "#10b981",
  rose: "#f43f5e",
  amber: "#f59e0b",
} as const;

const ACCENT = [C.emerald, C.indigo, C.violet, C.amber] as const;
const MOD_ICONS = [Package, Users, FileText] as const;

/* Sparkline point-sets (upward trend with slight noise) */
const SPARKS = [
  "0,19 8,17 16,14 24,15 32,11 40,8 48,6 56,3",
  "0,18 8,16 16,17 24,13 32,14 40,9  48,7 56,4",
  "0,19 8,15 16,13 24,16 32,10 40,11 48,6 56,2",
  "0,18 8,17 16,15 24,13 32,11 40,9  48,7 56,4",
];

/* ── SVG mini-components ────────────────────────────────────────── */
function Spark({ idx, color }: { idx: number; color: string }) {
  return (
    <svg width="56" height="22" viewBox="0 0 56 22" className="overflow-visible opacity-75">
      <polyline
        points={SPARKS[idx % 4]}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RingGauge({ pct, color }: { pct: number; color: string }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r={r} fill="none" stroke="rgba(128,128,128,0.18)" strokeWidth="5" />
      <circle
        cx="26"
        cy="26"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeLinecap="round"
        transform="rotate(-90 26 26)"
      />
      <text
        x="26"
        y="26"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize="10"
        fontWeight="800"
      >
        {pct}%
      </text>
    </svg>
  );
}

/* ── DemoRenderer ───────────────────────────────────────────────── */
export function DemoRenderer({ input, onClose }: DemoRendererProps) {
  const [view, setView] = useState<ViewId>("inicio");
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [hovNav, setHovNav] = useState<string | null>(null);

  /* Skeleton delay */
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 850);
    return () => clearTimeout(t);
  }, []);

  /* Toast helper */
  const fire = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2300);
  };

  /* ── Self-contained theme (independent of app dark/light) ── */
  const T = dark
    ? {
        bg: "#080910",
        card: "#10111a",
        border: "rgba(255,255,255,0.07)",
        text: "#eef0f8",
        muted: "#8891a8",
        subtle: "#444d60",
        sidebar: "#0b0c14",
        header: "#08090f",
        inputBg: "rgba(255,255,255,0.05)",
        trackBg: "rgba(255,255,255,0.08)",
      }
    : {
        bg: "#f3f5fb",
        card: "#ffffff",
        border: "rgba(15,23,42,0.09)",
        text: "#0f172a",
        muted: "#64748b",
        subtle: "#c1cad8",
        sidebar: "#eaecf5",
        header: "#ffffff",
        inputBg: "rgba(15,23,42,0.045)",
        trackBg: "rgba(15,23,42,0.07)",
      };

  /* ── Data ── */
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

  const phases = implementationPlan?.phases ?? [];
  const problems = rootCauses.slice(0, 3);
  const benefits = expectedBenefits.slice(0, 4);
  const tools = recommendedTools.slice(0, 4);

  /* ROI % for gauge (parse first number from metric strings) */
  const roiPct = (() => {
    const src = estimatedROI ?? benefits[0]?.metric ?? "";
    const m = src.match(/\d+/);
    return m ? Math.min(95, Math.max(40, parseInt(m[0]))) : 74;
  })();

  /* KPIs derived from benefits */
  const kpis = [
    ...benefits.slice(0, 3).map((b) => ({
      label: b.title,
      value: b.metric ?? "↑ Alto",
      sub: b.timeframe,
    })),
    {
      label: "Plazo de entrega",
      value: timeToImplement ?? "2–4 sem.",
      sub: "desde el inicio",
    },
  ].slice(0, 4);

  /* Sidebar nav */
  const nav: { id: ViewId; label: string; Icon: React.ElementType }[] = [
    { id: "inicio", label: "Inicio", Icon: LayoutDashboard },
    ...phases.slice(0, 3).map((p, i) => ({
      id: `modulo-${i}` as ViewId,
      label: p.title.length > 16 ? p.title.slice(0, 16) + "…" : p.title,
      Icon: MOD_ICONS[i],
    })),
    { id: "automatizaciones", label: "Automatizaciones", Icon: Zap },
    { id: "resultados", label: "Resultados", Icon: TrendingUp },
    { id: "configuracion", label: "Configuración", Icon: Settings },
  ];

  /* Fade-in view wrapper */
  const V = ({ children }: { children: React.ReactNode }) => (
    <div className="flex flex-col h-full animate-in fade-in-0 duration-200">{children}</div>
  );

  /* ────────────────────────── RENDER ─────────────────────────── */
  return (
    <div
      className="relative flex flex-col h-full overflow-hidden"
      style={{ background: T.bg, color: T.text }}
    >
      {/* ── Toast ──────────────────────────────────────────────── */}
      {toast && (
        <div
          className="absolute top-3 right-3 z-50 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold shadow-2xl animate-in slide-in-from-top-2 duration-200"
          style={{
            background: dark ? "#1c1f2e" : "#0f172a",
            color: "#f8fafc",
            border: `1px solid ${T.border}`,
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: C.emerald }} />
          {toast}
        </div>
      )}

      {/* ── Top bar ────────────────────────────────────────────── */}
      <header
        className="flex items-center gap-3 px-4 h-11 shrink-0 z-10"
        style={{ background: T.header, borderBottom: `1px solid ${T.border}` }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: C.indigo }}
          >
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span
            className="text-xs font-bold truncate max-w-[148px] hidden sm:block"
            style={{ color: T.text }}
          >
            {solutionTitle}
          </span>
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border"
            style={{
              color: C.emerald,
              borderColor: `${C.emerald}40`,
              background: `${C.emerald}14`,
            }}
          >
            DEMO
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Actions */}
        <button
          onClick={() => fire("Búsqueda disponible en la versión real.")}
          className="h-7 w-7 flex items-center justify-center rounded-lg transition-opacity hover:opacity-60"
          style={{ color: T.muted }}
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={() => fire("Sin notificaciones pendientes.")}
          className="relative h-7 w-7 flex items-center justify-center rounded-lg transition-opacity hover:opacity-60"
          style={{ color: T.muted }}
        >
          <Bell className="h-3.5 w-3.5" />
          <span
            className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full"
            style={{ background: C.indigo }}
          />
        </button>

        {/* Theme toggle */}
        <button
          onClick={() => setDark((d) => !d)}
          className="h-7 w-7 flex items-center justify-center rounded-lg border transition-all hover:opacity-70"
          style={{ color: T.muted, borderColor: T.border, background: T.inputBg }}
          title={dark ? "Modo claro" : "Modo oscuro"}
        >
          {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          onClick={() => fire("Perfil de usuario.")}
          className="h-7 w-7 flex items-center justify-center rounded-full transition-opacity hover:opacity-70"
          style={{ background: `${C.indigo}20`, color: C.indigo }}
        >
          <User className="h-3.5 w-3.5" />
        </button>

        {onClose && (
          <button
            onClick={onClose}
            className="ml-0.5 h-7 w-7 flex items-center justify-center rounded-lg transition-opacity hover:opacity-60"
            style={{ color: T.muted }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </header>

      {/* ── Body: sidebar + main ───────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <nav
          className="w-44 shrink-0 flex flex-col overflow-y-auto"
          style={{ background: T.sidebar, borderRight: `1px solid ${T.border}` }}
        >
          <div className="px-2 py-3 flex flex-col gap-0.5 flex-1">
            {nav.map(({ id, label, Icon }) => {
              const active = view === id;
              const hovered = hovNav === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
                  onMouseEnter={() => setHovNav(id)}
                  onMouseLeave={() => setHovNav(null)}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-all text-left w-full"
                  style={{
                    background: active ? C.indigo : hovered ? T.inputBg : "transparent",
                    color: active ? "#ffffff" : T.muted,
                  }}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="flex-1 truncate">{label}</span>
                  {active && <ChevronRight className="h-3 w-3 opacity-60 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* User footer */}
          <div className="border-t px-3 py-3" style={{ borderColor: T.border }}>
            <div className="flex items-center gap-2">
              <div
                className="h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-extrabold text-white"
                style={{ background: `linear-gradient(135deg, ${C.indigo}, ${C.violet})` }}
              >
                {(businessSector ?? "M")[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold truncate" style={{ color: T.text }}>
                  Mi Empresa
                </p>
                <p className="text-[9px] truncate" style={{ color: T.muted }}>
                  {businessSector ?? "General"}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[9px]" style={{ color: T.muted }}>
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ background: C.emerald }}
              />
              Demo activa
            </div>
          </div>
        </nav>

        {/* ── Main content ─────────────────────────────────────── */}
        <main className="flex-1 overflow-hidden">
          {/* ══════════════ INICIO ══════════════ */}
          {view === "inicio" && (
            <V>
              {/* Hero */}
              <div
                className="shrink-0 px-5 pt-5 pb-4"
                style={{
                  background: `linear-gradient(135deg, ${C.indigo} 0%, ${C.violet} 100%)`,
                }}
              >
                <p
                  className="text-[10px] font-bold uppercase tracking-widest mb-1"
                  style={{ color: "rgba(255,255,255,0.50)" }}
                >
                  {businessSector
                    ? `Plataforma digital · ${businessSector}`
                    : "Tu Plataforma Digital"}
                </p>
                <h1 className="text-lg font-extrabold leading-tight text-white">{solutionTitle}</h1>
                <p
                  className="text-xs mt-1 leading-snug max-w-sm line-clamp-2"
                  style={{ color: "rgba(255,255,255,0.70)" }}
                >
                  {solutionDescription}
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <button
                    onClick={() => {
                      setView("automatizaciones");
                      fire("Explorando cómo funciona...");
                    }}
                    className="flex items-center gap-1.5 rounded-lg text-[10px] font-bold px-3 py-1.5 transition-all active:scale-[0.97]"
                    style={{ background: "#ffffff", color: C.indigo }}
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Cómo funciona
                  </button>
                  <button
                    onClick={() => {
                      setView("resultados");
                      fire("Cargando impacto esperado...");
                    }}
                    className="flex items-center gap-1.5 rounded-lg text-[10px] font-bold px-3 py-1.5 transition-all active:scale-[0.97]"
                    style={{
                      background: "rgba(255,255,255,0.14)",
                      color: "#ffffff",
                      border: "1px solid rgba(255,255,255,0.25)",
                    }}
                  >
                    <TrendingUp className="h-3 w-3" />
                    Ver impacto
                  </button>
                  {estimatedROI && (
                    <div
                      className="ml-auto flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
                      style={{
                        background: "rgba(255,255,255,0.12)",
                        border: "1px solid rgba(255,255,255,0.22)",
                      }}
                    >
                      <ArrowUpRight className="h-3 w-3" />
                      {estimatedROI}
                    </div>
                  )}
                </div>
              </div>

              {/* KPI row */}
              <div
                className="shrink-0 grid grid-cols-4 gap-2 px-4 py-3"
                style={{ borderBottom: `1px solid ${T.border}` }}
              >
                {!ready
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="rounded-xl h-[74px] animate-pulse"
                        style={{ background: T.inputBg, border: `1px solid ${T.border}` }}
                      />
                    ))
                  : kpis.map((k, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => fire(`Detalle: ${k.label}`)}
                        className="rounded-xl p-2.5 text-left flex flex-col gap-1 transition-all hover:shadow-md hover:scale-[1.02]"
                        style={{ background: T.card, border: `1px solid ${T.border}` }}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <p
                            className="text-[9px] font-semibold uppercase tracking-wide line-clamp-1 flex-1"
                            style={{ color: T.muted }}
                          >
                            {k.label}
                          </p>
                          <Spark idx={i} color={ACCENT[i]} />
                        </div>
                        <p
                          className="text-sm font-extrabold leading-none"
                          style={{ color: ACCENT[i] }}
                        >
                          {k.value}
                        </p>
                        {k.sub && (
                          <p className="text-[9px] truncate" style={{ color: T.subtle }}>
                            {k.sub}
                          </p>
                        )}
                      </button>
                    ))}
              </div>

              {/* 2-col body */}
              <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-2 gap-3 px-4 py-3">
                  {/* Problems */}
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
                      style={{ color: T.muted }}
                    >
                      <AlertCircle className="h-3 w-3" style={{ color: C.rose }} />
                      Problemas a resolver
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {problems.map((c, i) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            fire("La plataforma automatiza este proceso por completo.")
                          }
                          className="flex items-start gap-2 rounded-xl p-2.5 text-left transition-all hover:scale-[1.01] hover:shadow-sm"
                          style={{ background: T.card, border: `1px solid ${T.border}` }}
                        >
                          <span
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold mt-0.5 text-white"
                            style={{ background: C.rose }}
                          >
                            {i + 1}
                          </span>
                          <p className="text-[10px] leading-snug flex-1" style={{ color: T.text }}>
                            {c.description}
                          </p>
                          <span
                            className="shrink-0 text-[8px] font-bold px-1.5 py-0.5 rounded-md self-start"
                            style={{ background: `${C.rose}18`, color: C.rose }}
                          >
                            {c.impact}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Roadmap */}
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"
                      style={{ color: T.muted }}
                    >
                      <Rocket className="h-3 w-3" style={{ color: C.indigo }} />
                      Plan de entrega
                      {implementationPlan?.totalDuration && (
                        <span
                          className="ml-auto text-[9px] font-normal normal-case px-1.5 py-0.5 rounded"
                          style={{ background: T.inputBg, color: T.muted }}
                        >
                          {implementationPlan.totalDuration}
                        </span>
                      )}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {phases.slice(0, 3).map((p, i) => (
                        <button
                          key={p.phase}
                          type="button"
                          onClick={() => setView(`modulo-${i}` as ViewId)}
                          className="flex items-center gap-2 rounded-xl p-2.5 text-left transition-all hover:scale-[1.01] hover:shadow-sm group"
                          style={{ background: T.card, border: `1px solid ${T.border}` }}
                        >
                          <span
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                            style={{ background: C.indigo }}
                          >
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className="text-[10px] font-semibold truncate"
                              style={{ color: T.text }}
                            >
                              {p.title}
                            </p>
                            <p className="text-[9px]" style={{ color: T.muted }}>
                              {p.duration}
                            </p>
                          </div>
                          <ChevronRight
                            className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5"
                            style={{ color: T.subtle }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Diagnosis strip */}
                {problemSummary && (
                  <div
                    className="mx-4 mb-4 rounded-xl px-4 py-3"
                    style={{
                      background: `${C.indigo}09`,
                      border: `1px solid ${C.indigo}22`,
                    }}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Sparkles className="h-3 w-3" style={{ color: C.indigo }} />
                      <p
                        className="text-[10px] font-bold uppercase tracking-wide"
                        style={{ color: C.indigo }}
                      >
                        Diagnóstico IA
                      </p>
                    </div>
                    <p
                      className="text-[10px] leading-relaxed line-clamp-2"
                      style={{ color: T.text }}
                    >
                      {problemSummary}
                    </p>
                  </div>
                )}
              </div>
            </V>
          )}

          {/* ══════════════ MÓDULOS ══════════════ */}
          {phases.slice(0, 3).map(
            (phase, i) =>
              view === (`modulo-${i}` as ViewId) && (
                <V key={`mod-${i}`}>
                  {/* Module header */}
                  <div
                    className="shrink-0 px-5 py-4"
                    style={{ background: T.card, borderBottom: `1px solid ${T.border}` }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${C.indigo}18` }}
                      >
                        {(() => {
                          const Icon = MOD_ICONS[i];
                          return <Icon className="h-5 w-5" style={{ color: C.indigo }} />;
                        })()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-sm font-bold" style={{ color: T.text }}>
                            {phase.title}
                          </h2>
                          <span
                            className="text-[9px] font-bold px-2 py-0.5 rounded-full border"
                            style={{
                              background: `${C.indigo}14`,
                              color: C.indigo,
                              borderColor: `${C.indigo}30`,
                            }}
                          >
                            Fase {phase.phase}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5" style={{ color: T.muted }}>
                          <Clock className="h-2.5 w-2.5" />
                          <p className="text-[10px]">{phase.duration}</p>
                        </div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-medium" style={{ color: T.muted }}>
                          Progreso del proyecto
                        </span>
                        <span className="text-[9px] font-bold" style={{ color: C.indigo }}>
                          {Math.round(((i + 1) / Math.max(phases.length, 1)) * 100)}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: T.trackBg }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${Math.round(((i + 1) / Math.max(phases.length, 1)) * 100)}%`,
                            background: `linear-gradient(to right, ${C.indigo}, ${C.violet})`,
                          }}
                        />
                      </div>
                    </div>
                    <p
                      className="text-[10px] mt-2.5 leading-snug line-clamp-2"
                      style={{ color: T.muted }}
                    >
                      {phase.description}
                    </p>
                  </div>

                  {/* Feature grid */}
                  <div className="flex-1 overflow-y-auto px-4 py-3">
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-2"
                      style={{ color: T.muted }}
                    >
                      Funcionalidades de esta fase
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {(phase.actions.length > 0
                        ? phase.actions
                        : [
                            "Configuración inicial",
                            "Integración de datos",
                            "Pruebas y ajustes",
                            "Lanzamiento",
                          ]
                      ).map((action, ai) => (
                        <button
                          key={ai}
                          type="button"
                          onClick={() => fire(`"${action}" activado correctamente.`)}
                          className="flex items-start gap-2.5 rounded-xl p-3 text-left transition-all hover:scale-[1.02] hover:shadow-sm"
                          style={{ background: T.card, border: `1px solid ${T.border}` }}
                        >
                          <div
                            className="h-7 w-7 shrink-0 rounded-lg flex items-center justify-center"
                            style={{ background: `${C.indigo}16` }}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" style={{ color: C.indigo }} />
                          </div>
                          <p
                            className="text-[10px] font-semibold leading-snug flex-1"
                            style={{ color: T.text }}
                          >
                            {action}
                          </p>
                        </button>
                      ))}
                    </div>

                    {/* Phase navigation */}
                    <div
                      className="flex items-center justify-between mt-4 pt-3"
                      style={{ borderTop: `1px solid ${T.border}` }}
                    >
                      {i > 0 ? (
                        <button
                          onClick={() => setView(`modulo-${i - 1}` as ViewId)}
                          className="text-[10px] font-medium transition-opacity hover:opacity-60"
                          style={{ color: T.muted }}
                        >
                          ← Fase anterior
                        </button>
                      ) : (
                        <span />
                      )}
                      {i < Math.min(2, phases.length - 1) && (
                        <button
                          onClick={() => setView(`modulo-${i + 1}` as ViewId)}
                          className="flex items-center gap-1 text-[10px] font-bold transition-opacity hover:opacity-70"
                          style={{ color: C.indigo }}
                        >
                          Siguiente fase <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </V>
              ),
          )}

          {/* ══════════════ AUTOMATIZACIONES ══════════════ */}
          {view === "automatizaciones" && (
            <V>
              <div
                className="shrink-0 flex items-center justify-between px-5 py-4"
                style={{ background: T.card, borderBottom: `1px solid ${T.border}` }}
              >
                <div>
                  <h2 className="text-sm font-bold" style={{ color: T.text }}>
                    Automatizaciones
                  </h2>
                  <p className="text-[10px] mt-0.5" style={{ color: T.muted }}>
                    Procesos que el sistema ejecutará automáticamente
                    {businessSector ? ` para ${businessSector}` : ""}
                  </p>
                </div>
                <button
                  onClick={() => fire("Simulación iniciada correctamente.")}
                  className="flex items-center gap-1.5 rounded-lg text-[10px] font-bold px-3 py-1.5 transition-all active:scale-[0.97] text-white"
                  style={{ background: C.indigo }}
                >
                  <Play className="h-3 w-3 fill-white" />
                  Simular
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2">
                {/* Before node */}
                <div
                  className="flex items-start gap-3 rounded-xl p-3"
                  style={{ background: `${C.rose}0f`, border: `1px solid ${C.rose}2e` }}
                >
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: C.rose }} />
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: T.text }}>
                      Estado actual — Sin automatizar
                    </p>
                    <p className="text-[10px] leading-snug mt-0.5" style={{ color: T.muted }}>
                      {problems[0]?.description ??
                        problemSummary ??
                        "Procesos manuales que consumen tiempo y generan errores."}
                    </p>
                  </div>
                </div>

                {/* Connector */}
                <div className="flex justify-center">
                  <div className="flex flex-col items-center">
                    <div className="w-px h-3" style={{ background: T.border }} />
                    <Zap className="h-4 w-4" style={{ color: C.indigo }} />
                    <div className="w-px h-3" style={{ background: T.border }} />
                  </div>
                </div>

                {/* Automation grid */}
                <p
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: T.muted }}
                >
                  Automatizaciones implementadas
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {phases.slice(0, 4).map((phase, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => fire(`Automatización "${phase.title}" activa.`)}
                      className="flex items-start gap-2.5 rounded-xl p-3 text-left transition-all hover:scale-[1.02] hover:shadow-sm"
                      style={{ background: T.card, border: `1px solid ${T.border}` }}
                    >
                      <div
                        className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${C.indigo}, ${C.violet})`,
                        }}
                      >
                        {i + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold truncate" style={{ color: T.text }}>
                          {phase.title}
                        </p>
                        <p className="text-[9px] truncate mt-0.5" style={{ color: T.muted }}>
                          {phase.actions?.[0] ?? phase.description}
                        </p>
                        <div className="flex items-center gap-1 mt-1.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full animate-pulse"
                            style={{ background: C.emerald }}
                          />
                          <span className="text-[9px] font-semibold" style={{ color: C.emerald }}>
                            Activo
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Connector */}
                <div className="flex justify-center">
                  <div className="flex flex-col items-center">
                    <div className="w-px h-3" style={{ background: T.border }} />
                    <CheckCircle2 className="h-4 w-4" style={{ color: C.emerald }} />
                    <div className="w-px h-3" style={{ background: T.border }} />
                  </div>
                </div>

                {/* After node */}
                <div
                  className="flex items-start gap-3 rounded-xl p-3"
                  style={{ background: `${C.emerald}0f`, border: `1px solid ${C.emerald}2e` }}
                >
                  <TrendingUp className="h-5 w-5 shrink-0 mt-0.5" style={{ color: C.emerald }} />
                  <div>
                    <p className="text-[10px] font-bold" style={{ color: T.text }}>
                      Resultado esperado
                    </p>
                    <p className="text-[10px] leading-snug mt-0.5" style={{ color: T.muted }}>
                      {benefits[0]?.description ??
                        "Procesos automatizados con mayor eficiencia y menor tiempo de respuesta."}
                      {benefits[0]?.metric && (
                        <span className="ml-1 font-bold" style={{ color: C.emerald }}>
                          · {benefits[0].metric}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </V>
          )}

          {/* ══════════════ RESULTADOS ══════════════ */}
          {view === "resultados" && (
            <V>
              <div
                className="shrink-0 flex items-center justify-between px-5 py-4"
                style={{ background: T.card, borderBottom: `1px solid ${T.border}` }}
              >
                <div>
                  <h2 className="text-sm font-bold" style={{ color: T.text }}>
                    Resultados Proyectados
                  </h2>
                  <p className="text-[10px] mt-0.5" style={{ color: T.muted }}>
                    Impacto esperado tras la implementación
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <RingGauge pct={roiPct} color={C.emerald} />
                  <p className="text-[9px] font-semibold mt-0.5" style={{ color: T.muted }}>
                    Impacto
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
                {benefits.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => fire(`Detalle: ${b.title}`)}
                    className="flex items-start gap-3 rounded-xl p-3 text-left transition-all hover:scale-[1.01] hover:shadow-sm"
                    style={{ background: T.card, border: `1px solid ${T.border}` }}
                  >
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${ACCENT[i % 4]}18` }}
                    >
                      <CheckCircle2 className="h-4 w-4" style={{ color: ACCENT[i % 4] }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold" style={{ color: T.text }}>
                          {b.title}
                        </p>
                        {b.metric && (
                          <span
                            className="shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-lg"
                            style={{
                              background: `${ACCENT[i % 4]}18`,
                              color: ACCENT[i % 4],
                            }}
                          >
                            {b.metric}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] mt-0.5 leading-snug" style={{ color: T.muted }}>
                        {b.description}
                      </p>
                      {/* Impact bar */}
                      <div className="mt-2 h-1 rounded-full" style={{ background: T.trackBg }}>
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${60 + i * 9}%`,
                            background: ACCENT[i % 4],
                          }}
                        />
                      </div>
                    </div>
                  </button>
                ))}

                {/* Tools grid */}
                {tools.length > 0 && (
                  <div className="mt-1">
                    <p
                      className="text-[10px] font-bold uppercase tracking-wider mb-2"
                      style={{ color: T.muted }}
                    >
                      Herramientas integradas
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {tools.map((tool) => (
                        <button
                          key={tool.name}
                          type="button"
                          onClick={() => fire(`${tool.name} integrado en la plataforma.`)}
                          className="flex items-center gap-2 rounded-xl p-2.5 text-left transition-all hover:scale-[1.01] hover:shadow-sm"
                          style={{ background: T.card, border: `1px solid ${T.border}` }}
                        >
                          <div
                            className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: `${C.indigo}14` }}
                          >
                            <Wrench className="h-3.5 w-3.5" style={{ color: C.indigo }} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold truncate" style={{ color: T.text }}>
                              {tool.name}
                            </p>
                            <p className="text-[9px] truncate" style={{ color: T.muted }}>
                              {tool.category}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </V>
          )}

          {/* ══════════════ CONFIGURACIÓN ══════════════ */}
          {view === "configuracion" && (
            <V>
              <div
                className="shrink-0 px-5 py-4"
                style={{ background: T.card, borderBottom: `1px solid ${T.border}` }}
              >
                <h2 className="text-sm font-bold" style={{ color: T.text }}>
                  Configuración
                </h2>
                <p className="text-[10px] mt-0.5" style={{ color: T.muted }}>
                  Personaliza tu plataforma
                </p>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
                {(
                  [
                    { label: "Empresa", value: "Mi Empresa MYPE", Icon: User },
                    { label: "Sector", value: businessSector ?? "General", Icon: LayoutDashboard },
                    { label: "Solución activa", value: solutionTitle, Icon: Shield },
                    { label: "Estado", value: "En preparación", Icon: Activity },
                    {
                      label: "Plazo estimado",
                      value: timeToImplement ?? "Por definir",
                      Icon: Clock,
                    },
                  ] as const
                ).map(({ label, value, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => fire(`Editando: ${label}`)}
                    className="flex items-center gap-3 rounded-xl p-3 text-left transition-all hover:scale-[1.01] hover:shadow-sm"
                    style={{ background: T.card, border: `1px solid ${T.border}` }}
                  >
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: T.inputBg }}
                    >
                      <Icon className="h-4 w-4" style={{ color: T.muted }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[9px]" style={{ color: T.muted }}>
                        {label}
                      </p>
                      <p className="text-xs font-semibold truncate" style={{ color: T.text }}>
                        {value}
                      </p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: T.subtle }} />
                  </button>
                ))}

                {/* CTA */}
                <button
                  onClick={() => fire("¡Solicita tu proyecto con el equipo de Hi COWORKER!")}
                  className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-white transition-all active:scale-[0.98] shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${C.indigo} 0%, ${C.violet} 100%)`,
                  }}
                >
                  <Star className="h-4 w-4" />
                  Solicitar implementación real
                </button>
              </div>
            </V>
          )}
        </main>
      </div>

      {/* ── Status bar ─────────────────────────────────────────── */}
      <footer
        className="flex items-center justify-between px-4 h-7 shrink-0 text-[9px]"
        style={{
          background: T.sidebar,
          borderTop: `1px solid ${T.border}`,
          color: T.muted,
        }}
      >
        <span className="flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ background: C.emerald }}
          />
          Demo personalizada con diagnóstico IA
        </span>
        <span className="font-mono hidden sm:block">Hi COWORKER Engine</span>
      </footer>
    </div>
  );
}
