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
  BarChart2,
  DollarSign,
  Briefcase,
} from "lucide-react";
import type { SolutionPreviewInput } from "./types";

interface DemoRendererProps {
  input: SolutionPreviewInput;
  onClose?: () => void;
}

export function DemoRenderer({ input, onClose }: DemoRendererProps) {
  const {
    solutionTitle,
    solutionDescription,
    solutionType = "dashboard",
    businessSector = "Negocio",
    problemSummary,
    expectedBenefits = [],
    estimatedROI,
    timeToImplement,
  } = input;

  // Derive business name dynamically if possible, or build sector-tailored name
  const rawSector = businessSector || "Negocio";
  const getBusinessName = (sector: string) => {
    const s = sector.toLowerCase();
    if (s.includes("restaurante") || s.includes("comida")) return "Gourmet Express";
    if (s.includes("salud") || s.includes("médic")) return "Clínica VidaSanar";
    if (s.includes("legal") || s.includes("abogad")) return "Estudio Jurídico & Asoc.";
    if (s.includes("construc") || s.includes("inmobil")) return "Constructora Altura";
    if (s.includes("tecnolog") || s.includes("software")) return "TechSolutions IA";
    if (s.includes("comercio") || s.includes("retail")) return "Importaciones & Retail";
    return `${sector} Pro`;
  };
  const displayBusinessName = getBusinessName(rawSector);

  // Infer optimal format based on solution type or title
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
      text: `¡Hola! Bienvenid@ a ${displayBusinessName}. Soy el asistente automatizado con IA desarrollado para optimizar tu atención 24/7. ¿En qué te puedo ayudar hoy?`,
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
      let replyText = `Con gusto te brindo información sobre "${text}". Hemos registrado tu solicitud de manera automática en el sistema central de ${displayBusinessName} con tiempo de respuesta < 2 minutos.`;

      if (text.toLowerCase().includes("cotiz")) {
        replyText = `¡Perfecto! Basado en los parámetros de tu negocio, he generado el presupuesto preliminar en tiempo real. Se ha enviado un duplicado al área de ventas para confirmación.`;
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
    }, 900);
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
    <div className="relative flex flex-col h-full bg-zinc-950 text-zinc-100 font-sans selection:bg-[#EAB308]/20 selection:text-[#EAB308]">
      {/* ── Toast Notification ── */}
      {toast && (
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/95 px-4 py-2.5 text-xs font-medium text-zinc-200 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="h-4 w-4 text-[#EAB308] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ── Header Toolbar (95% Monochromatic, Apple/Linear style) ── */}
      <header className="flex items-center justify-between px-5 h-14 border-b border-zinc-800/80 bg-zinc-900/40 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-7 w-7 rounded-lg bg-[#EAB308]/10 border border-[#EAB308]/30 flex items-center justify-center text-[#EAB308]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white tracking-tight truncate max-w-[220px] sm:max-w-xs">
                {solutionTitle}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#EAB308]/10 border border-[#EAB308]/30 text-[#EAB308]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308] animate-pulse" />
                DEMO REAL
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 truncate max-w-[280px] sm:max-w-md">
              Diseñado para{" "}
              <strong className="text-zinc-200 font-medium">{displayBusinessName}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {estimatedROI && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-lg border border-zinc-800 bg-zinc-900 text-[11px] font-mono text-zinc-300">
              <TrendingUp className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>Retorno: {estimatedROI}</span>
            </div>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900/80 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Cerrar vista previa"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* ── Main Content Area (80% Visual, 20% Context) ── */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* Top Hero Pitch Strip */}
        <div className="p-4 sm:p-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#EAB308]">
              Vista Previa Interactiva • {businessSector}
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Así lucirá la solución construida para tu negocio
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
              {solutionDescription || problemSummary}
            </p>
          </div>

          <div className="flex items-center gap-3 self-stretch sm:self-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-800/60">
            <div className="text-left sm:text-right text-xs">
              <span className="block text-[10px] text-zinc-400 font-mono">TIEMPO DE ENTREGA</span>
              <span className="font-bold text-white font-mono">
                {timeToImplement || "2 a 3 semanas"}
              </span>
            </div>
            <button
              onClick={() => showToast("Solicitud enviada al equipo de desarrollo")}
              className="px-4 py-2.5 rounded-xl bg-[#EAB308] text-zinc-950 font-bold text-xs hover:bg-[#EAB308]/90 transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center gap-1.5"
            >
              <span>Implementar esto</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ── SPECIFIC DYNAMIC INTERFACE FORMAT ── */}

        {/* FORMAT 1: CHATBOT IA INTELIGENTE */}
        {format === "chat" && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 overflow-hidden shadow-2xl flex flex-col h-[460px]">
            {/* Chat Header */}
            <div className="p-3.5 border-b border-zinc-800 bg-zinc-950/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="h-9 w-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[#EAB308]">
                    <Bot className="h-5 w-5" />
                  </div>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#EAB308] ring-2 ring-zinc-950" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{displayBusinessName} • Asistente IA</span>
                    <ShieldCheck className="h-3.5 w-3.5 text-[#EAB308]" />
                  </h3>
                  <p className="text-[10px] text-zinc-400">
                    Responde consultas, cotiza y atiende 24/7 sin demoras
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono text-zinc-400 bg-zinc-800 border border-zinc-700">
                  Respuesta &lt; 2s
                </span>
              </div>
            </div>

            {/* Chat Body Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-zinc-950/40">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[70%] p-3 rounded-2xl text-xs space-y-1.5 ${
                      msg.sender === "user"
                        ? "bg-[#EAB308] text-zinc-950 rounded-br-none font-medium"
                        : "bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-none"
                    }`}
                  >
                    <p className="leading-relaxed">{msg.text}</p>
                    {msg.tag && (
                      <div className="flex items-center gap-1 text-[9px] text-[#EAB308] font-mono pt-1 border-t border-zinc-800/80">
                        <Sparkles className="h-3 w-3" />
                        <span>{msg.tag}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-zinc-500 mt-1 font-mono">{msg.time}</span>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 p-2.5 rounded-2xl w-fit">
                  <Bot className="h-4 w-4 text-[#EAB308] animate-bounce" />
                  <span>IA procesando respuesta para {displayBusinessName}...</span>
                </div>
              )}
            </div>

            {/* Suggested Prompts */}
            {defaultPrompts.length > 0 && (
              <div className="px-3 py-2 border-t border-zinc-800/60 bg-zinc-900/30 flex items-center gap-2 overflow-x-auto">
                <span className="text-[10px] text-zinc-500 font-mono shrink-0">Sugeridos:</span>
                {defaultPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendChat(p)}
                    className="text-[10px] text-zinc-300 bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 hover:border-zinc-600 px-2.5 py-1 rounded-full shrink-0 transition-colors cursor-pointer"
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
              className="p-3 border-t border-zinc-800 bg-zinc-950 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Escribe una pregunta para probar el bot de tu negocio..."
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#EAB308]"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-[#EAB308] text-zinc-950 font-bold hover:bg-[#EAB308]/90 transition-colors cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* FORMAT 2: SISTEMA DE VENTAS / POS / COTIZADOR */}
        {format === "sales" && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
            {/* Products List */}
            <div className="md:col-span-2 p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-[#EAB308]" />
                  <span>Catálogo de Servicios & Ventas</span>
                </h3>
                <span className="text-[10px] font-mono text-zinc-400">Emisión Inmediata</span>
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
                        ? "border-[#EAB308] bg-zinc-900 text-white shadow-sm"
                        : "border-zinc-800/80 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500">{item.code}</span>
                      <p className="text-xs font-semibold">{item.name}</p>
                      <span className="text-[10px] text-[#EAB308]">{item.status}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold font-mono text-white">
                        S/ {item.price.toFixed(2)}
                      </span>
                      <span className="block text-[9px] text-zinc-500">IGV Incluido</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Checkout Panel */}
            <div className="p-4 bg-zinc-950/60 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="pb-2 border-b border-zinc-800">
                  <span className="text-[10px] font-mono text-[#EAB308] font-bold uppercase block">
                    RESUMEN DE OPERACIÓN
                  </span>
                  <p className="text-xs font-bold text-white">{displayBusinessName}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Ítem seleccionado:</span>
                    <span className="text-zinc-200 font-medium truncate max-w-[120px]">
                      {salesItems[selectedProduct].name}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal:</span>
                    <span className="font-mono text-zinc-200">
                      S/ {(salesItems[selectedProduct].price * 0.82).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>IGV (18%):</span>
                    <span className="font-mono text-zinc-200">
                      S/ {(salesItems[selectedProduct].price * 0.18).toFixed(2)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-zinc-800 flex justify-between font-bold text-sm text-white">
                    <span>Total a cobrar:</span>
                    <span className="font-mono text-[#EAB308]">
                      S/ {salesItems[selectedProduct].price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <button
                  onClick={() => showToast("Comprobante enviado a SUNAT y WhatsApp del cliente")}
                  className="w-full py-2.5 rounded-xl bg-[#EAB308] text-zinc-950 font-bold text-xs hover:bg-[#EAB308]/90 transition-all cursor-pointer flex items-center justify-center gap-1.5"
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
                  label: "Atenciones Automatizadas",
                  value: "1,240",
                  change: "24/7 activo",
                  icon: Bot,
                },
                {
                  label: "Satisfaction Rate",
                  value: "4.9 / 5.0",
                  change: "Excelente",
                  icon: CheckCircle2,
                },
              ].map((kpi, idx) => (
                <div
                  key={idx}
                  onClick={() => showToast(`Indicador: ${kpi.label}`)}
                  className="p-3.5 rounded-2xl border border-zinc-800 bg-zinc-900/80 hover:border-zinc-700 transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 font-mono uppercase">
                      {kpi.label}
                    </span>
                    <kpi.icon className="h-4 w-4 text-[#EAB308]" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-bold text-white font-mono">{kpi.value}</span>
                    <span className="text-[10px] text-[#EAB308] font-mono font-medium">
                      {kpi.change}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Activity Stream */}
            <div className="p-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <BarChart2 className="h-4 w-4 text-[#EAB308]" />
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
                    className="p-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[10px] font-mono text-zinc-500">{act.time}</span>
                      <span className="text-zinc-200">{act.text}</span>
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
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-4 max-w-xl mx-auto shadow-2xl">
            <div className="pb-3 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-[#EAB308] uppercase font-bold">
                  REGISTRO INTELIGENTE
                </span>
                <h3 className="text-sm font-bold text-white">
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
                      <label className="text-zinc-300 font-medium">Nombre o Razón Social</label>
                      <input
                        type="text"
                        defaultValue={displayBusinessName}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#EAB308]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-300 font-medium">Requerimiento Principal</label>
                      <select className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#EAB308]">
                        <option>Automatización de atención y ventas</option>
                        <option>Integración con facturación SUNAT</option>
                        <option>Optimización de procesos internos</option>
                      </select>
                    </div>
                    <button
                      onClick={() => setFormStep(2)}
                      className="w-full py-2.5 rounded-xl bg-[#EAB308] text-zinc-950 font-bold text-xs hover:bg-[#EAB308]/90 transition-colors cursor-pointer mt-2"
                    >
                      Siguiente paso
                    </button>
                  </>
                ) : (
                  <>
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 space-y-1">
                      <span className="text-[10px] text-[#EAB308] font-mono">
                        SCORING AUTOMÁTICO IA
                      </span>
                      <p className="font-bold text-white">
                        Calificación estimada: 95/100 (Alta Prioridad)
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setFormSubmitted(true);
                        showToast("Prospecto guardado y notificado al equipo");
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#EAB308] text-zinc-950 font-bold text-xs hover:bg-[#EAB308]/90 transition-colors cursor-pointer"
                    >
                      Enviar y Calificar
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="h-10 w-10 text-[#EAB308] mx-auto" />
                <h4 className="text-sm font-bold text-white">¡Registro Procesado con Éxito!</h4>
                <p className="text-xs text-zinc-400">
                  El sistema envió la información al CRM central de {displayBusinessName}.
                </p>
                <button
                  onClick={() => {
                    setFormSubmitted(false);
                    setFormStep(1);
                  }}
                  className="text-xs text-[#EAB308] hover:underline cursor-pointer pt-2 inline-block"
                >
                  Probar nuevamente
                </button>
              </div>
            )}
          </div>
        )}

        {/* FORMAT 5: PLATAFORMA ADMINISTRATIVA / KANBAN */}
        {format === "admin" && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#EAB308]" />
                <span>Panel de Control & Tareas de {displayBusinessName}</span>
              </h3>
              <span className="text-[10px] font-mono text-zinc-400">3 Registros</span>
            </div>

            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => showToast(`Estado actualizado para: ${task.title}`)}
                  className="p-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 flex items-center justify-between hover:border-zinc-700 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-[#EAB308]" />
                    <div>
                      <p className="text-xs font-semibold text-white">{task.title}</p>
                      <span className="text-[10px] text-zinc-400 font-mono">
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
            <span className="text-[10px] font-mono uppercase font-bold text-zinc-400 block mb-2.5">
              RESULTADOS GARANTIZADOS CON HI COWORKER
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {primaryBenefitsList.map((b, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-zinc-800 bg-zinc-900/40 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{b.title}</span>
                    {b.metric && (
                      <span className="text-[10px] font-mono font-bold text-[#EAB308]">
                        {b.metric}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">
                    {b.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Footer Status Bar ── */}
      <footer className="h-8 border-t border-zinc-800/80 bg-zinc-950 px-5 flex items-center justify-between text-[10px] font-mono text-zinc-400 shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EAB308] animate-pulse" />
          <span>MOTOR HI COWORKER IA • PROPUESTA DE SOFTWARE PERSONALIZADA</span>
        </div>
        <span className="hidden sm:block text-zinc-400">STATUS: READY TO DEPLOY</span>
      </footer>
    </div>
  );
}
