import { useState } from "react";
import {
  Sparkles,
  Bot,
  Send,
  CheckCircle2,
  TrendingUp,
  Zap,
  ShoppingBag,
  FileText,
  ShieldCheck,
  X,
  ChevronRight,
  BarChart3,
  DollarSign,
  Briefcase,
  Sun,
  Moon,
  Activity,
  Layers,
  Terminal,
  Download,
  Loader2,
} from "lucide-react";
import type { SolutionPreviewInput } from "./types";
import { generateDemoZipBuffer } from "@/lib/demoZipGenerator";

interface DemoRendererProps {
  input: SolutionPreviewInput;
  onClose?: () => void;
  problemId?: string;
}

export function DemoRenderer({ input, onClose, problemId }: DemoRendererProps) {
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
  } = input;

  // Theme mode: Light / Dark
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  const handleDownloadZip = async () => {
    setIsDownloadingZip(true);
    try {
      const zipBytes = await generateDemoZipBuffer({
        businessName: displayBusinessName,
        solutionTitle: solutionTitle,
        solutionDescription: solutionDescription,
        problemSummary: problemSummary,
        solutionType: solutionType,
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
      a.download = `solucion-demo-${safeSlug || "mype"}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast("¡Código descargado con éxito!");
    } catch (err) {
      console.error("Error generating zip download:", err);
      showToast("Error al generar el archivo ZIP");
    } finally {
      setIsDownloadingZip(false);
    }
  };

  // Multi-source business details resolver:
  // Priority: 1. Input props -> 2. Direct business name item -> 3. Session/Local diagnostic snapshots -> 4. Local profiles -> 5. Wizard draft -> 6. "Tu Negocio" (Strict last resort)
  const resolveBusinessDetails = () => {
    let name = inputName?.trim();
    let orgType = inputOrgType?.trim();
    let sector = inputSector?.trim();

    if (typeof window !== "undefined") {
      try {
        if (!name) {
          const directName =
            sessionStorage.getItem("hi_coworker_last_business_name")?.trim() ||
            localStorage.getItem("hi_coworker_last_business_name")?.trim();
          if (directName) name = directName;
        }
      } catch {
        // ignore
      }

      try {
        if (!name) {
          const lastInputRaw =
            sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
            localStorage.getItem("hi_coworker_last_diagnostic_input");
          if (lastInputRaw) {
            const parsed = JSON.parse(lastInputRaw);
            if (parsed?.nombre?.trim()) name = parsed.nombre.trim();
            if (!orgType && parsed?.tipoOrganizacion?.trim())
              orgType = parsed.tipoOrganizacion.trim();
            if (!sector && parsed?.rubro?.trim()) sector = parsed.rubro.trim();
          }
        }
      } catch {
        // ignore
      }

      try {
        if (!name) {
          const draftRaw = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
          if (draftRaw) {
            const parsed = JSON.parse(draftRaw);
            if (parsed?.data?.nombre?.trim()) name = parsed.data.nombre.trim();
            if (!orgType && parsed?.data?.tipoOrganizacion?.trim())
              orgType = parsed.data.tipoOrganizacion.trim();
            if (!sector && parsed?.data?.rubro?.trim()) sector = parsed.data.rubro.trim();
          }
        }
      } catch {
        // ignore
      }

      try {
        if (!name) {
          const pListRaw = localStorage.getItem("sb-mock-table-perfiles");
          if (pListRaw) {
            const pList = JSON.parse(pListRaw);
            if (Array.isArray(pList) && pList.length > 0) {
              const lastProfile = pList[pList.length - 1];
              if (lastProfile?.nombre_empresa?.trim()) {
                name = lastProfile.nombre_empresa.trim();
              }
              if (!sector && lastProfile?.sector?.trim()) {
                sector = lastProfile.sector.trim();
              }
            }
          }
        }
      } catch {
        // ignore
      }
    }

    return {
      displayBusinessName: name || "Tu Negocio",
      displayOrgType: orgType || "MYPE",
      displaySector: sector || "Servicios",
    };
  };

  const { displayBusinessName, displayOrgType, displaySector } = resolveBusinessDetails();

  // Infer optimal format
  const stLower = (solutionType + " " + solutionTitle + " " + (problemSummary || "")).toLowerCase();
  const format: "chat" | "sales" | "dashboard" | "form" | "admin" =
    stLower.includes("chat") ||
    stLower.includes("bot") ||
    stLower.includes("asistente") ||
    stLower.includes("atención") ||
    stLower.includes("whatsapp")
      ? "chat"
      : stLower.includes("venta") ||
          stLower.includes("pos") ||
          stLower.includes("factura") ||
          stLower.includes("cotiz") ||
          stLower.includes("cobro")
        ? "sales"
        : stLower.includes("form") ||
            stLower.includes("registro") ||
            stLower.includes("captura") ||
            stLower.includes("lead")
          ? "form"
          : stLower.includes("admin") ||
              stLower.includes("erp") ||
              stLower.includes("gestion") ||
              stLower.includes("operac") ||
              stLower.includes("tarea")
            ? "admin"
            : "dashboard";

  // Interactive Toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // State for Chat Demo
  const [chatMessages, setChatMessages] = useState<
    { sender: "user" | "bot"; text: string; time: string; tag?: string }[]
  >([
    {
      sender: "bot",
      text: `Hola, bienvenido a ${displayBusinessName}. Soy el asistente automatizado con IA desarrollado para optimizar tu atención 24/7. ¿En qué puedo ayudarte hoy?`,
      time: "Hace 1 min",
      tag: "Respuesta IA Instantánea",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Quick Chat Prompts
  const defaultPrompts =
    format === "chat"
      ? [
          "¿Cuál es el horario de atención y ubicación?",
          "Quiero solicitar una cotización rápida",
          "¿Tienen promociones o paquetes activos?",
        ]
      : [];

  const handleSendChat = (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim()) return;

    const userMsg = {
      sender: "user" as const,
      text: text,
      time: "Justo ahora",
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setChatInput("");
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let replyText = `Con gusto te brindo información sobre "${text}". Hemos registrado tu solicitud de manera automática en el sistema central de ${displayBusinessName} con tiempo de respuesta inferior a 2 minutos.`;

      if (text.toLowerCase().includes("cotiz")) {
        replyText = `Basado en los parámetros de tu negocio, he generado el presupuesto preliminar en tiempo real. Se ha enviado un duplicado al área de ventas para confirmación.`;
      } else if (
        text.toLowerCase().includes("horario") ||
        text.toLowerCase().includes("ubicación")
      ) {
        replyText = `Atendemos de Lunes a Sábado de 8:00 AM a 8:00 PM. Estamos sincronizados en tiempo real con Google Maps y WhatsApp Business.`;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: replyText,
          time: "Justo ahora",
          tag: "Sincronizado vía Hi COWORKER IA",
        },
      ]);
    }, 800);
  };

  // State for Sales Demo
  const [selectedProduct, setSelectedProduct] = useState<number>(0);
  const salesItems = [
    {
      id: 1,
      name: "Servicio Premium Automatizado",
      price: 350.0,
      status: "En Stock",
      code: "PROD-001",
    },
    {
      id: 2,
      name: "Plan Mensual Recurrente",
      price: 120.0,
      status: "Suscripción",
      code: "PROD-002",
    },
    {
      id: 3,
      name: "Paquete Integración IA",
      price: 580.0,
      status: "Inmediato",
      code: "PROD-003",
    },
  ];

  // State for Form Demo
  const [formStep, setFormStep] = useState(1);
  const [formSubmitted, setFormSubmitted] = useState(false);

  // State for Admin Demo
  const tasks = [
    {
      id: "1",
      title: "Validación de comprobante en SUNAT",
      status: "Completado",
      priority: "Alta",
    },
    {
      id: "2",
      title: "Asignación automática de asesor comercial",
      status: "En Proceso",
      priority: "Urgente",
    },
    {
      id: "3",
      title: "Envío de recordatorio vía WhatsApp",
      status: "Pendiente",
      priority: "Media",
    },
  ];

  const primaryBenefitsList = expectedBenefits.slice(0, 3);

  return (
    <div
      className={`relative flex flex-col h-full font-sans transition-colors duration-200 ${
        isDark
          ? "bg-neutral-950 text-neutral-100 selection:bg-[#EAB308]/20 selection:text-[#EAB308]"
          : "bg-neutral-50 text-neutral-900 selection:bg-[#EAB308]/30 selection:text-neutral-900"
      }`}
    >
      {/* ── Toast Notification ── */}
      {toast && (
        <div
          className={`absolute top-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md animate-in slide-in-from-top-2 duration-200 ${
            isDark
              ? "border-neutral-800 bg-neutral-900/95 text-neutral-200"
              : "border-neutral-200 bg-white/95 text-neutral-800"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-[#EAB308] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ── Header Toolbar (Monochromatic + Theme Switcher) ── */}
      <header
        className={`flex items-center justify-between px-5 h-14 border-b shrink-0 transition-colors ${
          isDark
            ? "border-neutral-800/80 bg-neutral-900/50 backdrop-blur-md"
            : "border-neutral-200/90 bg-white/80 backdrop-blur-md shadow-xs"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 ${
              isDark
                ? "bg-[#EAB308]/10 border-[#EAB308]/30 text-[#EAB308]"
                : "bg-[#EAB308]/15 border-[#EAB308]/40 text-[#EAB308]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-tight truncate max-w-[200px] sm:max-w-xs ${
                  isDark ? "text-white" : "text-neutral-900"
                }`}
              >
                {displayBusinessName}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#EAB308]/10 border border-[#EAB308]/30 text-[#EAB308]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308] animate-pulse" />
                DEMO REAL
              </span>
            </div>
            <p
              className={`text-[11px] truncate max-w-[260px] sm:max-w-md ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              {solutionTitle ? `${solutionTitle} · ` : ""}
              {displayOrgType} · {displaySector}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Selector: Claro / Oscuro */}
          <div
            className={`flex items-center p-0.5 rounded-lg border text-xs ${
              isDark ? "bg-neutral-900 border-neutral-800" : "bg-neutral-100 border-neutral-200"
            }`}
          >
            <button
              type="button"
              onClick={() => setIsDark(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                !isDark
                  ? "bg-white text-neutral-900 shadow-xs border border-neutral-200/80 font-semibold"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <Sun className="h-3 w-3 text-[#EAB308]" />
              <span className="hidden sm:inline">Claro</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDark(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                isDark
                  ? "bg-neutral-800 text-white shadow-xs border border-neutral-700 font-semibold"
                  : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              <Moon className="h-3 w-3 text-[#EAB308]" />
              <span className="hidden sm:inline">Oscuro</span>
            </button>
          </div>

          {estimatedROI && (
            <div
              className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono ${
                isDark
                  ? "border-neutral-800 bg-neutral-900/80 text-neutral-300"
                  : "border-neutral-200 bg-neutral-100/70 text-neutral-700"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>Retorno: {estimatedROI}</span>
            </div>
          )}

          {/* Download Code Button */}
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
              isDark
                ? "bg-[#EAB308]/15 border-[#EAB308]/40 text-[#EAB308] hover:bg-[#EAB308]/25"
                : "bg-[#EAB308] border-[#EAB308] text-neutral-950 hover:bg-[#EAB308]/90"
            }`}
            title="Descargar código generado en ZIP"
          >
            {isDownloadingZip ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>Descargar código</span>
          </button>

          {/* Single Close Button */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isDark
                  ? "border-neutral-800 bg-neutral-900/80 text-neutral-400 hover:text-white hover:bg-neutral-800"
                  : "border-neutral-200 bg-neutral-100 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/80"
              }`}
              title="Cerrar vista previa"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* ── Main Content Area ── */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* ── Encabezado Principal Personalizado (Antes de la Interfaz) ── */}
        <div
          className={`px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 transition-colors ${
            isDark
              ? "border-neutral-800/80 bg-neutral-900/40 backdrop-blur-xs"
              : "border-neutral-200/90 bg-white shadow-xs"
          }`}
        >
          <div className="space-y-1 max-w-xl">
            {/* 1. Nombre del Negocio (Principal - Refinado) */}
            <h1
              className={`text-lg sm:text-xl font-semibold uppercase tracking-tight ${
                isDark ? "text-white" : "text-neutral-900"
              }`}
            >
              {displayBusinessName}
            </h1>

            {/* 2. Nombre de la Solución Recomendada (Secundario - Subtítulo sutil) */}
            <h2
              className={`text-xs sm:text-sm font-medium tracking-tight ${
                isDark ? "text-[#EAB308]" : "text-amber-600"
              }`}
            >
              {solutionTitle || "Solución Recomendada con IA"}
            </h2>

            {/* 3. Tipo de Organización · Sector (Badge discreto) */}
            <div className="flex items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#EAB308]/10 border border-[#EAB308]/25 text-[#EAB308]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308] animate-pulse" />
                {displayOrgType} · {displaySector}
              </span>
            </div>
          </div>

          <div
            className={`flex items-center gap-3 self-stretch sm:self-auto shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 ${
              isDark ? "border-neutral-800/60" : "border-neutral-200/80"
            }`}
          >
            <div className="text-left sm:text-right text-xs">
              <span
                className={`block text-[10px] font-mono ${
                  isDark ? "text-neutral-400" : "text-neutral-500"
                }`}
              >
                ENTREGA ESTIMADA
              </span>
              <span
                className={`font-semibold font-mono ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                {timeToImplement || "2 a 3 semanas"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => showToast("Solicitud enviada al equipo de desarrollo")}
              className="px-3.5 py-2 rounded-lg bg-[#EAB308] text-neutral-950 font-semibold text-xs hover:bg-[#d9a206] transition-all shadow-xs active:scale-[0.98] cursor-pointer flex items-center gap-1.5"
            >
              <span>Implementar esto</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* ── SPECIFIC DYNAMIC INTERFACE FORMAT ── */}

        {/* FORMAT 1: CHATBOT IA INTELIGENTE */}
        {format === "chat" && (
          <div
            className={`rounded-2xl border overflow-hidden shadow-xl flex flex-col h-[460px] transition-colors ${
              isDark ? "border-neutral-800 bg-neutral-900/70" : "border-neutral-200 bg-white"
            }`}
          >
            {/* Chat Header */}
            <div
              className={`p-3.5 border-b flex items-center justify-between ${
                isDark
                  ? "border-neutral-800 bg-neutral-950/80"
                  : "border-neutral-200 bg-neutral-50/90"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div
                    className={`h-9 w-9 rounded-full border flex items-center justify-center text-[#EAB308] ${
                      isDark
                        ? "bg-neutral-800 border-neutral-700"
                        : "bg-neutral-100 border-neutral-200"
                    }`}
                  >
                    <Bot className="h-5 w-5" />
                  </div>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#EAB308] ring-2 ring-neutral-950" />
                </div>
                <div>
                  <h3
                    className={`text-xs font-bold flex items-center gap-1.5 ${
                      isDark ? "text-white" : "text-neutral-900"
                    }`}
                  >
                    <span>{displayBusinessName} • Asistente IA</span>
                    <ShieldCheck className="h-3.5 w-3.5 text-[#EAB308]" />
                  </h3>
                  <p className={`text-[10px] ${isDark ? "text-neutral-400" : "text-neutral-500"}`}>
                    Responde consultas, cotiza y atiende 24/7 sin demoras
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                    isDark
                      ? "text-neutral-400 bg-neutral-800 border border-neutral-700"
                      : "text-neutral-600 bg-neutral-100 border border-neutral-200"
                  }`}
                >
                  Respuesta &lt; 2s
                </span>
              </div>
            </div>

            {/* Chat Messages */}
            <div
              className={`flex-1 overflow-y-auto p-4 space-y-3.5 ${
                isDark ? "bg-neutral-950/40" : "bg-neutral-50/50"
              }`}
            >
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[70%] p-3 rounded-2xl text-xs space-y-1.5 ${
                      msg.sender === "user"
                        ? "bg-[#EAB308] text-neutral-950 rounded-br-none font-semibold shadow-xs"
                        : isDark
                          ? "bg-neutral-900 border border-neutral-800 text-neutral-200 rounded-bl-none"
                          : "bg-white border border-neutral-200 text-neutral-800 shadow-2xs rounded-bl-none"
                    }`}
                  >
                    <p className="leading-relaxed">{msg.text}</p>
                    {msg.tag && (
                      <div
                        className={`flex items-center gap-1 text-[9px] text-[#EAB308] font-mono pt-1 border-t ${
                          isDark ? "border-neutral-800" : "border-neutral-200"
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{msg.tag}</span>
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-[9px] mt-1 font-mono ${
                      isDark ? "text-neutral-500" : "text-neutral-400"
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div
                  className={`flex items-center gap-2 text-xs p-2.5 rounded-2xl w-fit border ${
                    isDark
                      ? "text-neutral-400 bg-neutral-900 border-neutral-800"
                      : "text-neutral-600 bg-white border-neutral-200 shadow-2xs"
                  }`}
                >
                  <Bot className="h-4 w-4 text-[#EAB308] animate-bounce" />
                  <span>IA procesando respuesta para {displayBusinessName}...</span>
                </div>
              )}
            </div>

            {/* Suggested Prompts */}
            {defaultPrompts.length > 0 && (
              <div
                className={`px-3 py-2 border-t flex items-center gap-2 overflow-x-auto ${
                  isDark
                    ? "border-neutral-800/60 bg-neutral-900/30"
                    : "border-neutral-200 bg-neutral-100/60"
                }`}
              >
                <span
                  className={`text-[10px] font-mono shrink-0 ${
                    isDark ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  Sugeridos:
                </span>
                {defaultPrompts.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSendChat(p)}
                    className={`text-[10px] px-2.5 py-1 rounded-full shrink-0 transition-colors cursor-pointer border ${
                      isDark
                        ? "text-neutral-300 bg-neutral-800/80 hover:bg-neutral-800 border-neutral-700/80"
                        : "text-neutral-700 bg-white hover:bg-neutral-50 border-neutral-200 shadow-2xs"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className={`p-3 border-t flex items-center gap-2 ${
                isDark ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"
              }`}
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Escribe una pregunta para probar el bot de tu negocio..."
                className={`flex-1 rounded-xl border px-3.5 py-2 text-xs focus:outline-none focus:border-[#EAB308] ${
                  isDark
                    ? "bg-neutral-900 border-neutral-800 text-neutral-100 placeholder-neutral-500"
                    : "bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400"
                }`}
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-[#EAB308] text-neutral-950 font-bold hover:bg-[#d9a206] transition-colors cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* FORMAT 2: SISTEMA DE VENTAS / POS / COTIZADOR */}
        {format === "sales" && (
          <div
            className={`rounded-2xl border overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x transition-colors ${
              isDark
                ? "border-neutral-800 bg-neutral-900/80 divide-neutral-800"
                : "border-neutral-200 bg-white divide-neutral-200"
            }`}
          >
            {/* Products Catalog */}
            <div className="md:col-span-2 p-4 space-y-3">
              <div
                className={`flex items-center justify-between pb-2 border-b ${
                  isDark ? "border-neutral-800" : "border-neutral-200"
                }`}
              >
                <h3
                  className={`text-xs font-bold flex items-center gap-2 ${
                    isDark ? "text-white" : "text-neutral-900"
                  }`}
                >
                  <ShoppingBag className="h-4 w-4 text-[#EAB308]" />
                  <span>Catálogo de Servicios & Ventas</span>
                </h3>
                <span
                  className={`text-[10px] font-mono ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  Emisión Inmediata
                </span>
              </div>

              <div className="space-y-2">
                {salesItems.map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedProduct(idx);
                      showToast(`Seleccionado: ${item.name}`);
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedProduct === idx
                        ? "border-[#EAB308] ring-1 ring-[#EAB308] " +
                          (isDark ? "bg-neutral-900 text-white" : "bg-neutral-50 text-neutral-900")
                        : isDark
                          ? "border-neutral-800/80 bg-neutral-950/60 text-neutral-300 hover:border-neutral-700"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 shadow-2xs"
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[9px] font-mono ${
                          isDark ? "text-neutral-500" : "text-neutral-400"
                        }`}
                      >
                        {item.code}
                      </span>
                      <p className="text-xs font-semibold">{item.name}</p>
                      <span className="text-[10px] text-[#EAB308] font-medium">{item.status}</span>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-bold font-mono ${
                          isDark ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        S/ {item.price.toFixed(2)}
                      </span>
                      <span
                        className={`block text-[9px] ${
                          isDark ? "text-neutral-500" : "text-neutral-400"
                        }`}
                      >
                        IGV Incluido
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Checkout Panel */}
            <div
              className={`p-4 flex flex-col justify-between space-y-4 ${
                isDark ? "bg-neutral-950/60" : "bg-neutral-50/80"
              }`}
            >
              <div className="space-y-3">
                <div
                  className={`pb-2 border-b ${
                    isDark ? "border-neutral-800" : "border-neutral-200"
                  }`}
                >
                  <span className="text-[10px] font-mono text-[#EAB308] font-bold uppercase block">
                    RESUMEN DE OPERACIÓN
                  </span>
                  <p className={`text-xs font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                    {displayBusinessName}
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div
                    className={`flex justify-between ${
                      isDark ? "text-neutral-400" : "text-neutral-600"
                    }`}
                  >
                    <span>Ítem seleccionado:</span>
                    <span
                      className={`font-medium truncate max-w-[120px] ${
                        isDark ? "text-neutral-200" : "text-neutral-800"
                      }`}
                    >
                      {salesItems[selectedProduct].name}
                    </span>
                  </div>
                  <div
                    className={`flex justify-between ${
                      isDark ? "text-neutral-400" : "text-neutral-600"
                    }`}
                  >
                    <span>Subtotal:</span>
                    <span
                      className={`font-mono ${isDark ? "text-neutral-200" : "text-neutral-800"}`}
                    >
                      S/ {(salesItems[selectedProduct].price * 0.82).toFixed(2)}
                    </span>
                  </div>
                  <div
                    className={`flex justify-between ${
                      isDark ? "text-neutral-400" : "text-neutral-600"
                    }`}
                  >
                    <span>IGV (18%):</span>
                    <span
                      className={`font-mono ${isDark ? "text-neutral-200" : "text-neutral-800"}`}
                    >
                      S/ {(salesItems[selectedProduct].price * 0.18).toFixed(2)}
                    </span>
                  </div>
                  <div
                    className={`pt-2 border-t flex justify-between font-bold text-sm ${
                      isDark
                        ? "border-neutral-800 text-white"
                        : "border-neutral-200 text-neutral-900"
                    }`}
                  >
                    <span>Total a cobrar:</span>
                    <span className="font-mono text-[#EAB308]">
                      S/ {salesItems[selectedProduct].price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`space-y-2 pt-2 border-t ${
                  isDark ? "border-neutral-800" : "border-neutral-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => showToast("Comprobante enviado a SUNAT y WhatsApp del cliente")}
                  className="w-full py-2.5 rounded-xl bg-[#EAB308] text-neutral-950 font-bold text-xs hover:bg-[#d9a206] transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <FileText className="h-4 w-4" />
                  <span>Emitir Factura / Enviar WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FORMAT 3: DASHBOARD DE MÉTRICAS */}
        {format === "dashboard" && (
          <div className="space-y-4">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: "Operaciones del Mes",
                  value: "S/ 28,450",
                  change: "+18.4%",
                  icon: DollarSign,
                },
                {
                  label: "Eficiencia del Proceso",
                  value: "94.2%",
                  change: "+35% tiempo",
                  icon: Zap,
                },
                {
                  label: "Atenciones IA",
                  value: "1,240",
                  change: "24/7 activo",
                  icon: Bot,
                },
                {
                  label: "Nivel de Satisfacción",
                  value: "4.9 / 5.0",
                  change: "Excelente",
                  icon: CheckCircle2,
                },
              ].map((kpi, idx) => (
                <div
                  key={idx}
                  onClick={() => showToast(`Indicador: ${kpi.label}`)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isDark
                      ? "border-neutral-800 bg-neutral-900/80 hover:border-neutral-700"
                      : "border-neutral-200 bg-white hover:border-neutral-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-mono uppercase ${
                        isDark ? "text-neutral-400" : "text-neutral-500"
                      }`}
                    >
                      {kpi.label}
                    </span>
                    <kpi.icon className="h-4 w-4 text-[#EAB308]" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span
                      className={`text-lg font-bold font-mono ${
                        isDark ? "text-white" : "text-neutral-900"
                      }`}
                    >
                      {kpi.value}
                    </span>
                    <span className="text-[10px] text-[#EAB308] font-mono font-medium">
                      {kpi.change}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Activity Stream */}
            <div
              className={`p-4 rounded-2xl border space-y-3 ${
                isDark
                  ? "border-neutral-800 bg-neutral-900/80"
                  : "border-neutral-200 bg-white shadow-2xs"
              }`}
            >
              <div
                className={`flex items-center justify-between pb-2 border-b ${
                  isDark ? "border-neutral-800" : "border-neutral-200"
                }`}
              >
                <h3
                  className={`text-xs font-bold flex items-center gap-2 ${
                    isDark ? "text-white" : "text-neutral-900"
                  }`}
                >
                  <BarChart3 className="h-4 w-4 text-[#EAB308]" />
                  <span>Flujo Operativo en Tiempo Real — {displayBusinessName}</span>
                </h3>
                <span className="text-[10px] font-mono text-[#EAB308] flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308] animate-pulse" />
                  Sincronizado
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {[
                  {
                    time: "Hace 2 min",
                    text: "Nueva consulta automatizada resuelta satisfactoriamente",
                    status: "IA Activa",
                  },
                  {
                    time: "Hace 12 min",
                    text: "Comprobante electrónico validado e informado a SUNAT",
                    status: "SUNAT OK",
                  },
                  {
                    time: "Hace 35 min",
                    text: "Alerta de seguimiento preventivo enviada a cliente",
                    status: "Notificado",
                  },
                ].map((act, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-xl border flex items-center justify-between ${
                      isDark
                        ? "border-neutral-800/80 bg-neutral-950/60"
                        : "border-neutral-200 bg-neutral-50/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-[10px] font-mono ${
                          isDark ? "text-neutral-500" : "text-neutral-400"
                        }`}
                      >
                        {act.time}
                      </span>
                      <span className={isDark ? "text-neutral-200" : "text-neutral-800"}>
                        {act.text}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#EAB308]/10 border border-[#EAB308]/30 text-[#EAB308]">
                      {act.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FORMAT 4: FORMULARIO INTELIGENTE */}
        {format === "form" && (
          <div
            className={`rounded-2xl border p-5 space-y-4 max-w-xl mx-auto shadow-xl transition-colors ${
              isDark ? "border-neutral-800 bg-neutral-900/80" : "border-neutral-200 bg-white"
            }`}
          >
            <div
              className={`pb-3 border-b flex items-center justify-between ${
                isDark ? "border-neutral-800" : "border-neutral-200"
              }`}
            >
              <div>
                <span className="text-[10px] font-mono text-[#EAB308] uppercase font-bold">
                  REGISTRO INTELIGENTE
                </span>
                <h3 className={`text-sm font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                  Captura & Calificación de Prospectos
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#EAB308] bg-[#EAB308]/10 px-2.5 py-1 rounded-full border border-[#EAB308]/30">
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
                        className={`w-full border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#EAB308] ${
                          isDark
                            ? "bg-neutral-950 border-neutral-800 text-white"
                            : "bg-neutral-50 border-neutral-200 text-neutral-900"
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        className={
                          isDark ? "text-neutral-300 font-medium" : "text-neutral-700 font-medium"
                        }
                      >
                        Requerimiento Principal
                      </label>
                      <select
                        className={`w-full border rounded-xl px-3.5 py-2 focus:outline-none focus:border-[#EAB308] ${
                          isDark
                            ? "bg-neutral-950 border-neutral-800 text-white"
                            : "bg-neutral-50 border-neutral-200 text-neutral-900"
                        }`}
                      >
                        <option>Automatización de atención y ventas</option>
                        <option>Integración con facturación SUNAT</option>
                        <option>Optimización de procesos internos</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormStep(2)}
                      className="w-full py-2.5 rounded-xl bg-[#EAB308] text-neutral-950 font-bold text-xs hover:bg-[#d9a206] transition-colors cursor-pointer mt-2"
                    >
                      Siguiente paso
                    </button>
                  </>
                ) : (
                  <>
                    <div
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        isDark
                          ? "bg-neutral-950 border-neutral-800 text-neutral-300"
                          : "bg-neutral-50 border-neutral-200 text-neutral-700"
                      }`}
                    >
                      <span className="text-[10px] text-[#EAB308] font-mono">
                        SCORING AUTOMÁTICO IA
                      </span>
                      <p className={`font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                        Calificación estimada: 95/100 (Alta Prioridad)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubmitted(true);
                        showToast("Prospecto guardado y notificado al equipo");
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#EAB308] text-neutral-950 font-bold text-xs hover:bg-[#d9a206] transition-colors cursor-pointer"
                    >
                      Enviar y Calificar
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="h-10 w-10 text-[#EAB308] mx-auto" />
                <h4 className={`text-sm font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                  Registro Procesado con Éxito
                </h4>
                <p className={`text-xs ${isDark ? "text-neutral-400" : "text-neutral-600"}`}>
                  El sistema envió la información al CRM central de {displayBusinessName}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFormSubmitted(false);
                    setFormStep(1);
                  }}
                  className="text-xs text-[#EAB308] hover:underline cursor-pointer pt-2 inline-block font-semibold"
                >
                  Probar nuevamente
                </button>
              </div>
            )}
          </div>
        )}

        {/* FORMAT 5: PLATAFORMA ADMINISTRATIVA / KANBAN */}
        {format === "admin" && (
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              isDark ? "border-neutral-800 bg-neutral-900/80" : "border-neutral-200 bg-white"
            }`}
          >
            <div
              className={`flex items-center justify-between pb-2 border-b ${
                isDark ? "border-neutral-800" : "border-neutral-200"
              }`}
            >
              <h3
                className={`text-xs font-bold flex items-center gap-2 ${
                  isDark ? "text-white" : "text-neutral-900"
                }`}
              >
                <Briefcase className="h-4 w-4 text-[#EAB308]" />
                <span>Panel de Control & Tareas de {displayBusinessName}</span>
              </h3>
              <span
                className={`text-[10px] font-mono ${
                  isDark ? "text-neutral-400" : "text-neutral-500"
                }`}
              >
                3 Registros
              </span>
            </div>

            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => showToast(`Estado actualizado para: ${task.title}`)}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                    isDark
                      ? "border-neutral-800/80 bg-neutral-950/60 hover:border-neutral-700"
                      : "border-neutral-200 bg-neutral-50/80 hover:border-neutral-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-[#EAB308]" />
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          isDark ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        {task.title}
                      </p>
                      <span
                        className={`text-[10px] font-mono ${
                          isDark ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        Prioridad: {task.priority}
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#EAB308]/10 border border-[#EAB308]/30 text-[#EAB308]">
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Benefits Grid (95% Monochromatic, 5% #EAB308) */}
        {primaryBenefitsList.length > 0 && (
          <div className="pt-2">
            <span
              className={`text-[10px] font-mono uppercase font-bold block mb-2.5 ${
                isDark ? "text-neutral-400" : "text-neutral-500"
              }`}
            >
              RESULTADOS GARANTIZADOS CON HI COWORKER
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {primaryBenefitsList.map((b, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border space-y-1 transition-colors ${
                    isDark
                      ? "border-neutral-800 bg-neutral-900/40"
                      : "border-neutral-200 bg-white shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
                    >
                      {b.title}
                    </span>
                    {b.metric && (
                      <span className="text-[10px] font-mono font-bold text-[#EAB308]">
                        {b.metric}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] leading-snug line-clamp-2 ${
                      isDark ? "text-neutral-400" : "text-neutral-600"
                    }`}
                  >
                    {b.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Footer Status Bar ── */}
      <footer
        className={`h-8 border-t px-5 flex items-center justify-between text-[10px] font-mono shrink-0 ${
          isDark
            ? "border-neutral-800/80 bg-neutral-950 text-neutral-400"
            : "border-neutral-200 bg-neutral-100 text-neutral-500"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308] animate-pulse" />
          <span>MOTOR HI COWORKER IA • PROPUESTA DE SOFTWARE PERSONALIZADA</span>
        </div>
        <span className="hidden sm:block">STATUS: READY TO DEPLOY</span>
      </footer>
    </div>
  );
}
