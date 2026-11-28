import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Bot,
  Send,
  CheckCircle2,
  Zap,
  FileText,
  X,
  ChevronRight,
  Briefcase,
  Sun,
  Moon,
  Download,
  Loader2,
  Target,
  LayoutDashboard,
  ClipboardList,
  ShoppingCart,
  MessageSquare,
  Bell,
  CreditCard,
  Activity,
  Users,
  Layers,
  ArrowRight,
  ShieldCheck,
  Check,
} from "lucide-react";
import type { SolutionPreviewInput, DemoCapability } from "./types";
import { generateDemoZipBuffer } from "@/lib/demoZipGenerator";

interface DemoRendererProps {
  input: SolutionPreviewInput;
  onClose?: () => void;
  problemId?: string;
}

// ─── Subtle Particle Canvas Background (Discreet, Accent-Derived) ─────────────
function SubtleParticleCanvas({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    const particleCount = Math.floor((width * height) / 24000);
    const particles = Array.from({ length: Math.min(particleCount, 35) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.18 + 0.05,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [accent]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-50 z-0"
    />
  );
}

// ─── Art Direction System (Awwwards / Layered Studio Grade) ────────────────────
type ArtStyle = "warm" | "energetic" | "corporate" | "tech" | "creative" | "commercial" | "modern";

interface ArtTheme {
  accent: string;
  accentText: string;
  badgeClass: string;
  heroBgDark: string;
  heroBgLight: string;
  heroImage: string;
  sectorImage: string;
  mockupTag: string;
}

const THEMES: Record<ArtStyle, ArtTheme> = {
  warm: {
    accent: "#f97316",
    accentText: "text-orange-400",
    badgeClass: "bg-orange-500/10 border border-orange-500/25 text-orange-400",
    heroBgDark: "from-neutral-950 via-neutral-900 to-orange-950/20",
    heroBgLight: "from-orange-50/50 via-white to-white",
    heroImage: "/assets/demo/hero_chat.png",
    sectorImage: "/assets/demo/sector_gastronomy.png",
    mockupTag: "Atención Digital & Pedidos",
  },
  energetic: {
    accent: "#22c55e",
    accentText: "text-green-400",
    badgeClass: "bg-green-500/10 border border-green-500/25 text-green-400",
    heroBgDark: "from-neutral-950 via-neutral-900 to-green-950/20",
    heroBgLight: "from-green-50/50 via-white to-white",
    heroImage: "/assets/demo/hero_admin.png",
    sectorImage: "/assets/demo/sector_fitness.png",
    mockupTag: "Control Operativo & Clientes",
  },
  corporate: {
    accent: "#3b82f6",
    accentText: "text-blue-400",
    badgeClass: "bg-blue-500/10 border border-blue-500/25 text-blue-400",
    heroBgDark: "from-neutral-950 via-neutral-900 to-blue-950/20",
    heroBgLight: "from-blue-50/50 via-white to-white",
    heroImage: "/assets/demo/hero_admin.png",
    sectorImage: "/assets/demo/sector_corporate.png",
    mockupTag: "Gestión Operativa & Facturación",
  },
  tech: {
    accent: "#06b6d4",
    accentText: "text-cyan-400",
    badgeClass: "bg-cyan-500/10 border border-cyan-500/25 text-cyan-400",
    heroBgDark: "from-neutral-950 via-neutral-900 to-cyan-950/20",
    heroBgLight: "from-cyan-50/50 via-white to-white",
    heroImage: "/assets/demo/hero_dashboard.png",
    sectorImage: "/assets/demo/sector_corporate.png",
    mockupTag: "Consola Digital de Control",
  },
  creative: {
    accent: "#a855f7",
    accentText: "text-purple-400",
    badgeClass: "bg-purple-500/10 border border-purple-500/25 text-purple-400",
    heroBgDark: "from-neutral-950 via-neutral-900 to-purple-950/20",
    heroBgLight: "from-purple-50/50 via-white to-white",
    heroImage: "/assets/demo/hero_chat.png",
    sectorImage: "/assets/demo/sector_corporate.png",
    mockupTag: "Portal de Requerimientos",
  },
  commercial: {
    accent: "#eab308",
    accentText: "text-yellow-400",
    badgeClass: "bg-yellow-500/10 border border-yellow-500/25 text-yellow-400",
    heroBgDark: "from-yellow-950/30 via-neutral-900/70 to-neutral-950",
    heroBgLight: "from-yellow-50/50 via-white to-white",
    heroImage: "/assets/demo/hero_sales.png",
    sectorImage: "/assets/demo/sector_retail.png",
    mockupTag: "Catálogo & Captura Comercial",
  },
  modern: {
    accent: "#eab308",
    accentText: "text-amber-400",
    badgeClass: "bg-amber-500/10 border border-amber-500/25 text-amber-400",
    heroBgDark: "from-neutral-950 via-neutral-900 to-neutral-900",
    heroBgLight: "from-neutral-50 via-white to-white",
    heroImage: "/assets/demo/hero_dashboard.png",
    sectorImage: "/assets/demo/sector_retail.png",
    mockupTag: "Sistema Integrado de Gestión",
  },
};

function detectArtStyle(sector: string, interfaceType: string, pain: string): ArtStyle {
  const s = `${sector} ${pain} ${interfaceType}`.toLowerCase();
  if (
    s.includes("restaurant") ||
    s.includes("aliment") ||
    s.includes("comida") ||
    s.includes("polleria") ||
    s.includes("cocina") ||
    s.includes("gastro")
  )
    return "warm";
  if (
    s.includes("gym") ||
    s.includes("deporte") ||
    s.includes("salud") ||
    s.includes("fitness") ||
    s.includes("membresia") ||
    s.includes("membresía") ||
    s.includes("entrenamiento")
  )
    return "energetic";
  if (
    s.includes("contab") ||
    s.includes("financ") ||
    s.includes("factura") ||
    s.includes("comprobante") ||
    s.includes("sunat") ||
    s.includes("impuesto") ||
    s.includes("auditor")
  )
    return "corporate";
  if (
    s.includes("tecno") ||
    s.includes("softw") ||
    s.includes("digital") ||
    s.includes("bim") ||
    s.includes("programa") ||
    s.includes("desarrollo") ||
    s.includes("sistema")
  )
    return "tech";
  if (
    s.includes("creativ") ||
    s.includes("diseño") ||
    s.includes("freelanc") ||
    s.includes("arte") ||
    s.includes("foto") ||
    s.includes("video")
  )
    return "creative";
  if (
    s.includes("comercio") ||
    s.includes("tienda") ||
    s.includes("retail") ||
    s.includes("venta") ||
    s.includes("pedido") ||
    s.includes("whatsapp")
  )
    return "commercial";
  return "modern";
}

const CAP_ICONS = [
  Zap,
  Target,
  Bell,
  MessageSquare,
  CreditCard,
  ClipboardList,
  Activity,
  Users,
  Layers,
] as const;
const capIcon = (idx: number) => CAP_ICONS[idx % CAP_ICONS.length];

export function DemoRenderer({ input, onClose, problemId: _problemId }: DemoRendererProps) {
  const {
    solutionTitle,
    solutionDescription,
    solutionType = "dashboard",
    businessName: inputName,
    organizationType: inputOrgType,
    businessSector: inputSector,
    problemSummary,
    expectedBenefits = [],
    estimatedROI,
    timeToImplement,
    demoFocus,
  } = input;

  const [isDark, setIsDark] = useState<boolean>(true);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleDownloadZip = async () => {
    setIsDownloadingZip(true);
    try {
      const zipBytes = await generateDemoZipBuffer({
        businessName: displayBusinessName,
        solutionTitle,
        solutionDescription,
        problemSummary,
        solutionType,
      });
      const blob = new Blob([Uint8Array.from(zipBytes)], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeSlug = displayBusinessName
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      a.href = url;
      a.download = `solucion-${safeSlug || "empresa"}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Código descargado con éxito");
    } catch (err) {
      console.error(err);
      showToast("Error al generar el archivo ZIP");
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const resolveBusinessDetails = () => {
    let name = inputName?.trim(),
      orgType = inputOrgType?.trim(),
      sector = inputSector?.trim();
    if (typeof window !== "undefined") {
      try {
        if (!name) {
          const d =
            sessionStorage.getItem("hi_coworker_last_business_name")?.trim() ||
            localStorage.getItem("hi_coworker_last_business_name")?.trim();
          if (d) name = d;
        }
      } catch {
        /* ignore */
      }
      try {
        if (!name) {
          const r =
            sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
            localStorage.getItem("hi_coworker_last_diagnostic_input");
          if (r) {
            const p = JSON.parse(r);
            if (p?.nombre?.trim()) name = p.nombre.trim();
            if (!orgType && p?.tipoOrganizacion?.trim()) orgType = p.tipoOrganizacion.trim();
            if (!sector && p?.rubro?.trim()) sector = p.rubro.trim();
          }
        }
      } catch {
        /* ignore */
      }
      try {
        if (!name) {
          const r = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
          if (r) {
            const p = JSON.parse(r);
            if (p?.data?.nombre?.trim()) name = p.data.nombre.trim();
            if (!orgType && p?.data?.tipoOrganizacion?.trim())
              orgType = p.data.tipoOrganizacion.trim();
            if (!sector && p?.data?.rubro?.trim()) sector = p.data.rubro.trim();
          }
        }
      } catch {
        /* ignore */
      }
      try {
        if (!name) {
          const r = localStorage.getItem("sb-mock-table-perfiles");
          if (r) {
            const l = JSON.parse(r);
            if (Array.isArray(l) && l.length > 0) {
              const last = l[l.length - 1];
              if (last?.nombre_empresa?.trim()) name = last.nombre_empresa.trim();
              if (!sector && last?.sector?.trim()) sector = last.sector.trim();
            }
          }
        }
      } catch {
        /* ignore */
      }
    }
    return {
      displayBusinessName: name || "Tu Negocio",
      displayOrgType: orgType || "MYPE",
      displaySector: sector || "Servicios",
    };
  };
  const { displayBusinessName, displayOrgType, displaySector } = resolveBusinessDetails();

  const format: "chat" | "sales" | "dashboard" | "form" | "admin" = (() => {
    if (demoFocus?.interfaceType) return demoFocus.interfaceType;
    const s = (solutionType + " " + solutionTitle + " " + (problemSummary || "")).toLowerCase();
    if (
      s.includes("chat") ||
      s.includes("bot") ||
      s.includes("asistente") ||
      s.includes("whatsapp")
    )
      return "chat";
    if (s.includes("venta") || s.includes("pos") || s.includes("cotiz") || s.includes("cobro"))
      return "sales";
    if (s.includes("form") || s.includes("registro") || s.includes("captura") || s.includes("lead"))
      return "form";
    if (s.includes("admin") || s.includes("erp") || s.includes("gestion") || s.includes("operac"))
      return "admin";
    return "dashboard";
  })();

  const caps: DemoCapability[] = (demoFocus?.coreCapabilities ?? []).slice(0, 3);
  const mainPain = demoFocus?.mainPain ?? problemSummary ?? "";
  const desiredOutcome = demoFocus?.desiredOutcome ?? "";
  const solutionOneLiner = demoFocus?.solutionOneLiner ?? solutionTitle;

  const artStyle = detectArtStyle(displaySector, format, mainPain);
  const theme = THEMES[artStyle];
  const acc = theme.accent;
  const accText = theme.accentText;
  const accBadge = theme.badgeClass;

  const initMsg = demoFocus
    ? `Hola, bienvenido a ${displayBusinessName}. Estoy listo para atender solicitudes y resolver: "${mainPain.slice(0, 100)}". ¿En qué te ayudo?`
    : `Hola, bienvenido a ${displayBusinessName}. ¿En qué te ayudo hoy?`;

  const [chatMessages, setChatMessages] = useState<
    { sender: "user" | "bot"; text: string; time: string; tag?: string }[]
  >([{ sender: "bot", text: initMsg, time: "Hace 1 min", tag: "Sistema Activo" }]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const quickPrompts =
    caps.length > 0
      ? caps.map((c) => c.label)
      : ["¿Cómo funciona el servicio?", "¿Qué solución ofrece?"];

  const handleSendChat = (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim()) return;
    setChatMessages((prev) => [...prev, { sender: "user", text, time: "Ahora" }]);
    if (!textToSend) setChatInput("");
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const mc = caps.find((c) => text.toLowerCase().includes(c.label.toLowerCase().split(" ")[0]));
      const reply = mc
        ? `${mc.relevance} — Gestionado automáticamente para ${displayBusinessName}.`
        : desiredOutcome
          ? `Entendido. Procesando para lograr: "${desiredOutcome.slice(0, 90)}".`
          : `Solicitud de ${displayBusinessName} registrada correctamente.`;
      setChatMessages((prev) => [
        ...prev,
        { sender: "bot", text: reply, time: "Ahora", tag: displayBusinessName },
      ]);
    }, 750);
  };

  const [selectedItem, setSelectedItem] = useState<number>(0);
  const [formStep, setFormStep] = useState(1);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const IconBox = ({ idx }: { idx: number }) => {
    const Icon = capIcon(idx);
    return (
      <div
        className="h-8 w-8 rounded-xl border flex items-center justify-center shrink-0"
        style={{ backgroundColor: `${acc}18`, borderColor: `${acc}35` }}
      >
        <Icon className={`h-4 w-4 ${accText}`} />
      </div>
    );
  };

  const AccentDot = () => (
    <span
      className="h-1.5 w-1.5 rounded-full animate-pulse inline-block"
      style={{ backgroundColor: acc }}
    />
  );

  const AccentBadge = ({ children }: { children: React.ReactNode }) => (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${accBadge}`}
    >
      <AccentDot />
      {children}
    </span>
  );

  return (
    <div
      className={`relative flex flex-col h-full font-sans transition-colors duration-300 ${isDark ? "bg-neutral-950 text-neutral-100" : "bg-neutral-50 text-neutral-900"}`}
    >
      {/* Subtle particle background canvas */}
      {isDark && <SubtleParticleCanvas accent={acc} />}

      {/* Mount transition */}
      <div
        className={`absolute inset-0 z-50 bg-neutral-950 pointer-events-none transition-opacity duration-500 ${mounted ? "opacity-0" : "opacity-100"}`}
      />

      {/* Toast */}
      {toast && (
        <div
          className={`absolute top-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-md animate-in slide-in-from-top-2 duration-200 ${isDark ? "border-neutral-800 bg-neutral-900/95 text-neutral-200" : "border-neutral-200 bg-white/95 text-neutral-800"}`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: acc }} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header — Editorial Clean Header */}
      <header
        className={`relative z-10 flex items-center justify-between px-5 h-14 border-b shrink-0 ${isDark ? "border-neutral-800/80 bg-neutral-900/60 backdrop-blur-md" : "border-neutral-200/90 bg-white/90 backdrop-blur-md"}`}
      >
        <div className="flex items-center gap-3">
          <div
            className="h-7 w-7 rounded-lg border flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${acc}18`, borderColor: `${acc}40` }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: acc }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-tight truncate max-w-[200px] sm:max-w-xs ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                {displayBusinessName}
              </span>
              <AccentBadge>{displayOrgType}</AccentBadge>
            </div>
            <p
              className={`text-[11px] truncate max-w-[260px] sm:max-w-md ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
            >
              {displaySector}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {estimatedROI && (
            <div
              className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono ${isDark ? "border-neutral-800 bg-neutral-900/80 text-neutral-300" : "border-neutral-200 bg-neutral-100/70 text-neutral-700"}`}
            >
              <Zap className="h-3.5 w-3.5" style={{ color: acc }} />
              <span>Impacto: {estimatedROI}</span>
            </div>
          )}
          <div
            className={`flex items-center p-0.5 rounded-lg border text-xs ${isDark ? "bg-neutral-900 border-neutral-800" : "bg-neutral-100 border-neutral-200"}`}
          >
            <button
              type="button"
              onClick={() => setIsDark(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${!isDark ? "bg-white text-neutral-900 shadow-xs border border-neutral-200/80 font-semibold" : "text-neutral-400 hover:text-neutral-200"}`}
            >
              <Sun className="h-3 w-3" style={{ color: !isDark ? acc : undefined }} />
              <span className="hidden sm:inline">Claro</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDark(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${isDark ? "bg-neutral-800 text-white shadow-xs border border-neutral-700 font-semibold" : "text-neutral-500 hover:text-neutral-700"}`}
            >
              <Moon className="h-3 w-3" style={{ color: isDark ? acc : undefined }} />
              <span className="hidden sm:inline">Oscuro</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer active:scale-[0.97]"
            style={
              isDark
                ? { backgroundColor: `${acc}20`, borderColor: `${acc}50`, color: acc }
                : { backgroundColor: acc, borderColor: acc, color: "#0a0a0a" }
            }
          >
            {isDownloadingZip ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>Descargar código</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${isDark ? "border-neutral-800 bg-neutral-900/80 text-neutral-400 hover:text-white hover:bg-neutral-800" : "border-neutral-200 bg-neutral-100 text-neutral-500 hover:text-neutral-900"}`}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Body */}
      <div className="relative z-10 flex-1 overflow-y-auto">
        {/* ── HERO EDITORIAL & LAYERED COMPOSITION (60% de primera pantalla, atmósfera + producto) ── */}
        <div
          className={`relative overflow-hidden px-5 sm:px-8 py-8 sm:py-12 bg-gradient-to-br ${isDark ? theme.heroBgDark : theme.heroBgLight} border-b ${isDark ? "border-neutral-800/80" : "border-neutral-200"}`}
        >
          {/* Ambient sector background atmosphere blending */}
          {theme.sectorImage && (
            <div className="absolute inset-0 pointer-events-none select-none opacity-[0.14] overflow-hidden">
              <img
                src={theme.sectorImage}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover object-center filter blur-[1px]"
              />
              <div
                className={`absolute inset-0 ${isDark ? "bg-gradient-to-r from-neutral-950 via-neutral-950/70 to-neutral-950/90" : "bg-gradient-to-r from-white via-white/80 to-white/90"}`}
              />
            </div>
          )}

          <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Area: Editorial Narrative (Context + Name + OneLiner + CTA) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <span
                  className="text-[11px] font-mono tracking-widest uppercase font-bold"
                  style={{ color: acc }}
                >
                  {displayOrgType} · {displaySector}
                </span>
              </div>

              {/* High prominence Business Name */}
              <h1
                className={`text-3xl sm:text-4xl font-extrabold tracking-tight leading-none ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                {displayBusinessName}
              </h1>

              {/* Powerful Solution Title derived from solutionOneLiner */}
              <p
                className={`text-base sm:text-lg font-medium leading-snug ${isDark ? "text-neutral-200" : "text-neutral-800"}`}
              >
                {solutionOneLiner}
              </p>

              {/* Concise Problem/Outcome statement (single line each, no long text) */}
              {(mainPain || desiredOutcome) && (
                <div className="space-y-2 pt-1 max-w-xl">
                  {mainPain && (
                    <p
                      className={`text-xs leading-relaxed border-l-2 pl-3 py-0.5 ${isDark ? "border-neutral-700 text-neutral-400" : "border-neutral-300 text-neutral-600"}`}
                    >
                      <strong className="text-neutral-300 font-mono text-[10px] uppercase block mb-0.5">
                        Problema detectado:
                      </strong>
                      {mainPain}
                    </p>
                  )}
                </div>
              )}

              {/* Action CTA */}
              <div className="flex items-center gap-4 pt-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => showToast("Solicitud registrada — contactando equipo")}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-xs font-bold transition-all active:scale-[0.97] cursor-pointer shadow-xl hover:opacity-95"
                  style={{ backgroundColor: acc, color: "#0a0a0a" }}
                >
                  <span>Implementar esta solución</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                {timeToImplement && (
                  <div
                    className={`text-xs font-mono ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
                  >
                    Entrega en{" "}
                    <span className="font-bold" style={{ color: acc }}>
                      {timeToImplement}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Area: Layered Composition (Sector Atmosphere Card + Digital Product UI Mockup) */}
            <div className="lg:col-span-5 relative">
              {/* Back Layer: Contextual Sector Atmosphere Card with depth & tilt */}
              {theme.sectorImage && (
                <div className="hidden sm:block absolute -top-4 -right-4 bottom-4 left-4 rounded-2xl overflow-hidden border border-white/10 opacity-40 shadow-2xl pointer-events-none transform rotate-1 scale-[0.97] transition-transform duration-700">
                  <img
                    src={theme.sectorImage}
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
                  <span className="absolute bottom-2 right-3 text-[9px] font-mono text-white/70 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md">
                    Entorno {displaySector}
                  </span>
                </div>
              )}

              {/* Front Layer: Digital Product UI Mockup */}
              <div
                className={`relative rounded-2xl overflow-hidden border shadow-2xl transition-all duration-300 ${isDark ? "border-neutral-800 bg-neutral-900" : "border-neutral-300 bg-white shadow-xl"}`}
              >
                {/* Clean Window Bar */}
                <div
                  className={`px-4 py-2.5 border-b flex items-center justify-between text-xs ${isDark ? "border-neutral-800 bg-neutral-950/80" : "border-neutral-200 bg-neutral-100"}`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-700 inline-block" />
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-700 inline-block" />
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-700 inline-block" />
                  </div>
                  <span
                    className={`text-[10px] font-mono truncate max-w-[160px] ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                  >
                    {displayBusinessName.toLowerCase().replace(/[^a-z0-9]/g, "")}.app
                  </span>
                  <ShieldCheck className="h-3.5 w-3.5" style={{ color: acc }} />
                </div>

                {/* Integrated Digital Product Mockup Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-950 group">
                  <img
                    src={theme.heroImage}
                    alt={`Solución para ${displayBusinessName}`}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700 opacity-95"
                  />
                  <div
                    className={`absolute inset-0 ${isDark ? "bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" : "bg-gradient-to-t from-neutral-900/90 via-neutral-900/10 to-transparent"}`}
                  />

                  <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl border border-white/10 bg-black/75 backdrop-blur-md text-white text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full animate-pulse shrink-0"
                        style={{ backgroundColor: acc }}
                      />
                      <span className="font-semibold truncate text-[11px]">{theme.mockupTag}</span>
                    </div>
                    <span className="text-[10px] font-mono opacity-80 shrink-0">
                      {displaySector}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── PRODUCTO INTERACTIVO VIVO ── */}
        <div className="max-w-6xl mx-auto p-5 sm:p-8 space-y-8">
          {/* CHAT */}
          {format === "chat" && (
            <div
              className={`rounded-2xl border overflow-hidden shadow-xl flex flex-col ${isDark ? "border-neutral-800 bg-neutral-900/70" : "border-neutral-200 bg-white"}`}
              style={{ height: "460px" }}
            >
              <div
                className={`p-3.5 border-b flex items-center justify-between ${isDark ? "border-neutral-800 bg-neutral-950/90" : "border-neutral-200 bg-neutral-50"}`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div
                      className="h-9 w-9 rounded-full border flex items-center justify-center"
                      style={{ backgroundColor: `${acc}18`, borderColor: `${acc}35` }}
                    >
                      <Bot className="h-5 w-5" style={{ color: acc }} />
                    </div>
                    <span
                      className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-neutral-950 animate-pulse"
                      style={{ backgroundColor: acc }}
                    />
                  </div>
                  <div>
                    <h3
                      className={`text-xs font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
                    >
                      {displayBusinessName} — Asistente Digital
                    </h3>
                    <p
                      className={`text-[10px] ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                    >
                      {caps[0]?.label ?? "Responde automáticamente"}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border ${isDark ? "text-neutral-400 bg-neutral-800 border-neutral-700" : "text-neutral-600 bg-neutral-100 border-neutral-200"}`}
                >
                  {"< 2 s"}
                </span>
              </div>
              <div
                className={`flex-1 overflow-y-auto p-4 space-y-3.5 ${isDark ? "bg-neutral-950/40" : "bg-neutral-50/60"}`}
              >
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                    style={{
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? "none" : "translateY(6px)",
                      transition: `opacity 0.3s ${idx * 60}ms, transform 0.3s ${idx * 60}ms`,
                    }}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[72%] p-3 rounded-2xl text-xs space-y-1.5 leading-relaxed ${
                        msg.sender === "user"
                          ? "rounded-br-none font-semibold shadow-sm text-neutral-950"
                          : isDark
                            ? "bg-neutral-900 border border-neutral-800 text-neutral-200 rounded-bl-none"
                            : "bg-white border border-neutral-200 text-neutral-800 shadow-xs rounded-bl-none"
                      }`}
                      style={msg.sender === "user" ? { backgroundColor: acc } : {}}
                    >
                      <p>{msg.text}</p>
                      {msg.tag && (
                        <div
                          className={`flex items-center gap-1 text-[9px] font-mono pt-1 border-t ${isDark ? "border-neutral-800" : "border-neutral-100"}`}
                          style={{ color: acc }}
                        >
                          <Check className="h-3 w-3" />
                          <span>{msg.tag}</span>
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[9px] mt-1 font-mono ${isDark ? "text-neutral-500" : "text-neutral-400"}`}
                    >
                      {msg.time}
                    </span>
                  </div>
                ))}
                {isTyping && (
                  <div
                    className={`flex items-center gap-2 text-xs p-2.5 rounded-2xl w-fit border ${isDark ? "text-neutral-400 bg-neutral-900 border-neutral-800" : "text-neutral-600 bg-white border-neutral-200 shadow-xs"}`}
                  >
                    <Bot className="h-4 w-4 animate-bounce" style={{ color: acc }} />
                    <span>Procesando respuesta...</span>
                  </div>
                )}
              </div>
              <div
                className={`px-3 py-2 border-t flex items-center gap-2 overflow-x-auto ${isDark ? "border-neutral-800/60 bg-neutral-900/30" : "border-neutral-200 bg-neutral-100/60"}`}
              >
                <span
                  className={`text-[10px] font-mono shrink-0 ${isDark ? "text-neutral-500" : "text-neutral-400"}`}
                >
                  Probar:
                </span>
                {quickPrompts.slice(0, 3).map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendChat(p)}
                    className={`text-[10px] px-2.5 py-1 rounded-full shrink-0 transition-colors cursor-pointer border ${isDark ? "text-neutral-300 bg-neutral-800/80 hover:bg-neutral-800 border-neutral-700/80" : "text-neutral-700 bg-white hover:bg-neutral-50 border-neutral-200 shadow-xs"}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat();
                }}
                className={`p-3 border-t flex items-center gap-2 ${isDark ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"}`}
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Escribe para interactuar..."
                  className={`flex-1 rounded-xl border px-3.5 py-2 text-xs focus:outline-none transition-colors ${isDark ? "bg-neutral-900 border-neutral-800 text-neutral-100 placeholder-neutral-500" : "bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400"}`}
                  onFocus={(e) => {
                    e.target.style.borderColor = acc;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "";
                  }}
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl font-bold transition-all cursor-pointer shrink-0 hover:opacity-90 active:scale-95"
                  style={{ backgroundColor: acc, color: "#0a0a0a" }}
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* SALES */}
          {format === "sales" && (
            <div
              className={`rounded-2xl border overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${isDark ? "border-neutral-800 bg-neutral-900/80 divide-neutral-800" : "border-neutral-200 bg-white divide-neutral-200"}`}
            >
              <div className="md:col-span-2 p-4 space-y-3">
                <div
                  className={`flex items-center justify-between pb-2 border-b ${isDark ? "border-neutral-800" : "border-neutral-200"}`}
                >
                  <h3
                    className={`text-xs font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-neutral-900"}`}
                  >
                    <ShoppingCart className="h-4 w-4" style={{ color: acc }} />
                    <span>Módulos de Solución — {displayBusinessName}</span>
                  </h3>
                  <span
                    className={`text-[10px] font-mono ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                  >
                    {caps.length} capacidades
                  </span>
                </div>
                <div className="space-y-2">
                  {(caps.length > 0
                    ? caps
                    : [{ id: "f", label: solutionOneLiner, relevance: solutionDescription ?? "" }]
                  ).map((cap, idx) => (
                    <div
                      key={cap.id}
                      onClick={() => {
                        setSelectedItem(idx);
                        showToast(`Seleccionado: ${cap.label}`);
                      }}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                        selectedItem === idx
                          ? isDark
                            ? "border-neutral-700 bg-neutral-900"
                            : "border-neutral-300 bg-neutral-50"
                          : isDark
                            ? "border-neutral-800/80 bg-neutral-950/60 hover:border-neutral-700"
                            : "border-neutral-200 bg-white hover:border-neutral-300 shadow-xs"
                      }`}
                      style={selectedItem === idx ? { borderColor: acc } : {}}
                    >
                      <IconBox idx={idx} />
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs font-semibold leading-snug ${isDark ? "text-white" : "text-neutral-900"}`}
                        >
                          {cap.label}
                        </p>
                        <p
                          className={`text-[10px] leading-snug mt-0.5 line-clamp-2 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                        >
                          {cap.relevance}
                        </p>
                      </div>
                      {selectedItem === idx && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: acc }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div
                className={`p-4 flex flex-col justify-between space-y-4 ${isDark ? "bg-neutral-950/60" : "bg-neutral-50/80"}`}
              >
                <div className="space-y-3">
                  <div
                    className={`pb-2 border-b ${isDark ? "border-neutral-800" : "border-neutral-200"}`}
                  >
                    <span className={`text-[10px] font-mono font-bold uppercase block ${accText}`}>
                      OBJETIVO
                    </span>
                    <p
                      className={`text-xs font-bold mt-1 ${isDark ? "text-white" : "text-neutral-900"}`}
                    >
                      {displayBusinessName}
                    </p>
                  </div>
                  <div
                    className={`p-3 rounded-xl border text-xs leading-relaxed ${isDark ? "border-neutral-800 bg-neutral-900/60 text-neutral-300" : "border-neutral-200 bg-white text-neutral-600"}`}
                  >
                    {desiredOutcome || solutionDescription}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast("Solución seleccionada — contactando equipo")}
                  className="w-full py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 active:scale-[0.98]"
                  style={{ backgroundColor: acc, color: "#0a0a0a" }}
                >
                  <FileText className="h-4 w-4" />
                  <span>Solicitar esta solución</span>
                </button>
              </div>
            </div>
          )}

          {/* DASHBOARD */}
          {format === "dashboard" && (
            <div className="space-y-4">
              <div
                className={`grid gap-3 ${caps.length <= 1 ? "grid-cols-1 max-w-sm" : caps.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"}`}
              >
                {(caps.length > 0
                  ? caps
                  : [{ id: "f", label: solutionOneLiner, relevance: solutionDescription ?? "" }]
                ).map((cap, idx) => (
                  <div
                    key={cap.id}
                    onClick={() => showToast(cap.label)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 group ${isDark ? "border-neutral-800 bg-neutral-900/80 hover:border-neutral-700" : "border-neutral-200 bg-white hover:border-neutral-300 shadow-xs"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <IconBox idx={idx} />
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${accBadge}`}
                      >
                        ACTIVO
                      </span>
                    </div>
                    <div>
                      <p
                        className={`text-xs font-bold leading-snug ${isDark ? "text-white" : "text-neutral-900"}`}
                      >
                        {cap.label}
                      </p>
                      <p
                        className={`text-[11px] leading-snug mt-1 ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                      >
                        {cap.relevance}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FORM */}
          {format === "form" && (
            <div
              className={`rounded-2xl border p-5 space-y-4 max-w-xl mx-auto shadow-xl ${isDark ? "border-neutral-800 bg-neutral-900/80" : "border-neutral-200 bg-white"}`}
            >
              <div
                className={`pb-3 border-b flex items-center justify-between ${isDark ? "border-neutral-800" : "border-neutral-200"}`}
              >
                <div>
                  <span className={`text-[10px] font-mono uppercase font-bold ${accText}`}>
                    FLUJO DE ATENCIÓN
                  </span>
                  <h3
                    className={`text-sm font-bold leading-snug mt-0.5 ${isDark ? "text-white" : "text-neutral-900"}`}
                  >
                    {solutionOneLiner}
                  </h3>
                </div>
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${accBadge}`}
                >
                  Paso {formStep} de 2
                </span>
              </div>
              {!formSubmitted ? (
                <div className="space-y-3.5 text-xs">
                  {formStep === 1 ? (
                    <>
                      <div className="space-y-1">
                        <label
                          className={
                            isDark ? "text-neutral-300 font-medium" : "text-neutral-700 font-medium"
                          }
                        >
                          Nombre o Razón Social
                        </label>
                        <input
                          type="text"
                          defaultValue={displayBusinessName}
                          className={`w-full border rounded-xl px-3.5 py-2 focus:outline-none transition-colors ${isDark ? "bg-neutral-950 border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"}`}
                          onFocus={(e) => {
                            e.target.style.borderColor = acc;
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = "";
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          className={
                            isDark ? "text-neutral-300 font-medium" : "text-neutral-700 font-medium"
                          }
                        >
                          Problema principal a resolver
                        </label>
                        <textarea
                          rows={3}
                          defaultValue={mainPain.slice(0, 200)}
                          className={`w-full border rounded-xl px-3.5 py-2 focus:outline-none resize-none text-[11px] leading-relaxed transition-colors ${isDark ? "bg-neutral-950 border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"}`}
                          onFocus={(e) => {
                            e.target.style.borderColor = acc;
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = "";
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormStep(2)}
                        className="w-full py-2.5 rounded-xl font-bold text-xs cursor-pointer mt-2 hover:opacity-90 active:scale-[0.98]"
                        style={{ backgroundColor: acc, color: "#0a0a0a" }}
                      >
                        Continuar
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <label
                          className={
                            isDark ? "text-neutral-300 font-medium" : "text-neutral-700 font-medium"
                          }
                        >
                          Resultado que espera lograr
                        </label>
                        <textarea
                          rows={3}
                          defaultValue={desiredOutcome.slice(0, 200)}
                          className={`w-full border rounded-xl px-3.5 py-2 focus:outline-none resize-none text-[11px] leading-relaxed transition-colors ${isDark ? "bg-neutral-950 border-neutral-800 text-white" : "bg-neutral-50 border-neutral-200 text-neutral-900"}`}
                          onFocus={(e) => {
                            e.target.style.borderColor = acc;
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = "";
                          }}
                        />
                      </div>
                      {caps.length > 0 && (
                        <div
                          className={`p-3 rounded-xl border text-xs space-y-2 ${isDark ? "bg-neutral-950 border-neutral-800 text-neutral-300" : "bg-neutral-50 border-neutral-200 text-neutral-700"}`}
                        >
                          <span className={`text-[10px] font-mono block ${accText}`}>
                            CAPACIDADES INCLUIDAS
                          </span>
                          <ul className="space-y-1">
                            {caps.map((c, i) => (
                              <li key={i} className="flex items-start gap-1.5">
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0 mt-0.5"
                                  style={{ color: acc }}
                                />
                                <span>{c.label}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setFormSubmitted(true);
                          showToast("Solicitud registrada y enviada al equipo");
                        }}
                        className="w-full py-2.5 rounded-xl font-bold text-xs cursor-pointer hover:opacity-90 active:scale-[0.98]"
                        style={{ backgroundColor: acc, color: "#0a0a0a" }}
                      >
                        Confirmar y Enviar
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <CheckCircle2 className="h-10 w-10 mx-auto" style={{ color: acc }} />
                  <h4 className={`text-sm font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                    Solicitud Registrada
                  </h4>
                  <p
                    className={`text-xs leading-relaxed max-w-xs mx-auto ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
                  >
                    {desiredOutcome
                      ? `Trabajaremos para lograr: ${desiredOutcome.slice(0, 100)}.`
                      : `El equipo de ${displayBusinessName} recibió tu solicitud.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormStep(1);
                    }}
                    className="text-xs hover:underline cursor-pointer pt-2 inline-block font-semibold"
                    style={{ color: acc }}
                  >
                    Probar nuevamente
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ADMIN */}
          {format === "admin" && (
            <div
              className={`rounded-2xl border p-4 space-y-4 ${isDark ? "border-neutral-800 bg-neutral-900/80" : "border-neutral-200 bg-white"}`}
            >
              <div
                className={`flex items-center justify-between pb-2 border-b ${isDark ? "border-neutral-800" : "border-neutral-200"}`}
              >
                <h3
                  className={`text-xs font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-neutral-900"}`}
                >
                  <Briefcase className="h-4 w-4" style={{ color: acc }} />
                  <span>Panel de Operaciones — {displayBusinessName}</span>
                </h3>
                <AccentBadge>{caps.length} capacidades</AccentBadge>
              </div>
              <div className="space-y-2">
                {(caps.length > 0
                  ? caps
                  : [{ id: "f", label: solutionOneLiner, relevance: solutionDescription ?? "" }]
                ).map((cap, idx) => {
                  const statusLabels = ["Activo", "Configurado", "En proceso"];
                  return (
                    <div
                      key={cap.id}
                      onClick={() => showToast(`${cap.label} — activado`)}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${isDark ? "border-neutral-800/80 bg-neutral-950/60 hover:border-neutral-700/80" : "border-neutral-200 bg-neutral-50/80 hover:border-neutral-300"}`}
                    >
                      <div className="flex items-center gap-3">
                        <IconBox idx={idx} />
                        <div>
                          <p
                            className={`text-xs font-semibold ${isDark ? "text-white" : "text-neutral-900"}`}
                          >
                            {cap.label}
                          </p>
                          <span
                            className={`text-[10px] font-mono ${isDark ? "text-neutral-400" : "text-neutral-500"}`}
                          >
                            {cap.relevance.slice(0, 85)}
                            {cap.relevance.length > 85 ? "..." : ""}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold shrink-0 ${accBadge}`}
                      >
                        {statusLabels[idx % statusLabels.length]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 11. CAPACIDADES — MÁXIMO 3 (Presentadas de forma editorial) ── */}
          {caps.length > 0 && (
            <div
              className="space-y-4 pt-4 border-t"
              style={{ borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)" }}
            >
              <span
                className={`text-[10px] font-mono tracking-widest uppercase font-bold block ${accText}`}
              >
                LO ESENCIAL DE LA SOLUCIÓN
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {caps.map((c, i) => (
                  <div
                    key={c.id || i}
                    className={`p-4 rounded-xl border space-y-2 transition-all ${isDark ? "border-neutral-800 bg-neutral-900/50" : "border-neutral-200 bg-white shadow-xs"}`}
                  >
                    <span
                      className="text-xl font-extrabold font-mono block opacity-60"
                      style={{ color: acc }}
                    >
                      0{i + 1}
                    </span>
                    <h4
                      className={`text-xs font-bold leading-snug ${isDark ? "text-white" : "text-neutral-900"}`}
                    >
                      {c.label}
                    </h4>
                    <p
                      className={`text-[11px] leading-relaxed line-clamp-3 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
                    >
                      {c.relevance}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── 13. RESULTADO — Frase única derivada exclusivamente de desiredOutcome ── */}
          {desiredOutcome && (
            <div
              className={`p-5 rounded-2xl border text-center space-y-2 ${isDark ? "border-neutral-800 bg-gradient-to-b from-neutral-900/60 to-neutral-950/80" : "border-neutral-200 bg-white shadow-xs"}`}
            >
              <span
                className={`text-[10px] font-mono tracking-widest uppercase font-bold block ${accText}`}
              >
                RESULTADO BUSCADO
              </span>
              <p
                className={`text-sm sm:text-base font-semibold max-w-xl mx-auto leading-relaxed ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                "{desiredOutcome}"
              </p>
            </div>
          )}

          {/* Bottom CTA */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => showToast("Solicitud registrada — contactando equipo")}
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-xs font-bold transition-all active:scale-[0.97] cursor-pointer shadow-xl hover:opacity-95"
              style={{ backgroundColor: acc, color: "#0a0a0a" }}
            >
              <span>Quiero esta solución para {displayBusinessName}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer — Editorial Clean Footer */}
      <footer
        className={`relative z-10 h-10 border-t px-5 flex items-center justify-between text-[10px] font-mono shrink-0 ${isDark ? "border-neutral-800/80 bg-neutral-950 text-neutral-500" : "border-neutral-200 bg-neutral-100 text-neutral-500"}`}
      >
        <div className="flex items-center gap-2">
          <AccentDot />
          <span>SOLUCIÓN DIGITAL PERSONALIZADA PARA {displayBusinessName.toUpperCase()}</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5">
          <span>
            {displayOrgType} · {displaySector}
          </span>
        </div>
      </footer>
    </div>
  );
}
