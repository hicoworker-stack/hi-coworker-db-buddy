import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Headphones,
  Target,
  Boxes,
  Activity,
  CheckCircle2,
  Clock,
  Zap,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  FileText,
  ChevronRight,
} from "lucide-react";

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = 5;

  // Auto-slide every 5 seconds unless hovered
  useEffect(() => {
    if (isHovered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered]);

  const handleSelect = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <div
      className="lg:col-span-7 xl:col-span-7 relative mt-6 lg:mt-0 w-full lg:translate-x-3 xl:translate-x-6 justify-self-end"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Ambient glow behind mockup */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 sm:-inset-12 rounded-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/15 via-primary/5 to-transparent blur-3xl opacity-60"
      />

      {/* Floating SaaS Mockup Container */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
        className="relative rounded-2xl border border-border/80 dark:border-white/10 bg-zinc-950 text-zinc-100 p-3 xs:p-4 sm:p-7 shadow-2xl backdrop-blur-xl flex flex-col justify-between min-h-[440px] xs:min-h-[470px] sm:min-h-[530px] lg:min-h-[560px]"
      >
        {/* Top Solution Tabs / Navigation Bar */}
        <div className="border-b border-zinc-800/80 pb-2 sm:pb-3 mb-2.5 sm:mb-4">
          <div className="flex sm:grid sm:grid-cols-5 gap-1 p-1 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs w-full overflow-x-auto no-scrollbar scroll-smooth touch-pan-x">
            <button
              onClick={() => handleSelect(0)}
              className={`py-1.5 px-2 sm:px-2 rounded-lg text-[10px] xs:text-[11px] sm:text-xs font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 sm:shrink ${
                activeIndex === 0
                  ? "bg-zinc-800 text-white shadow-xs border border-zinc-700 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Vendedor IA</span>
              <span className="sm:hidden truncate">Vendedor</span>
            </button>

            <button
              onClick={() => handleSelect(1)}
              className={`py-1.5 px-2 sm:px-2 rounded-lg text-[10px] xs:text-[11px] sm:text-xs font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 sm:shrink ${
                activeIndex === 1
                  ? "bg-zinc-800 text-white shadow-xs border border-zinc-700 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Headphones className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Atención IA</span>
              <span className="sm:hidden truncate">Atención</span>
            </button>

            <button
              onClick={() => handleSelect(2)}
              className={`py-1.5 px-2 sm:px-2 rounded-lg text-[10px] xs:text-[11px] sm:text-xs font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 sm:shrink ${
                activeIndex === 2
                  ? "bg-zinc-800 text-white shadow-xs border border-zinc-700 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Target className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Marketing IA</span>
              <span className="sm:hidden truncate">Marketing</span>
            </button>

            <button
              onClick={() => handleSelect(3)}
              className={`py-1.5 px-2 sm:px-2 rounded-lg text-[10px] xs:text-[11px] sm:text-xs font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 sm:shrink ${
                activeIndex === 3
                  ? "bg-zinc-800 text-white shadow-xs border border-zinc-700 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Boxes className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Inventario</span>
              <span className="sm:hidden truncate">Stock</span>
            </button>

            <button
              onClick={() => handleSelect(4)}
              className={`py-1.5 px-2 sm:px-2 rounded-lg text-[10px] xs:text-[11px] sm:text-xs font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 sm:shrink ${
                activeIndex === 4
                  ? "bg-zinc-800 text-white shadow-xs border border-zinc-700 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline truncate">Escáner</span>
              <span className="sm:hidden truncate">Escáner</span>
            </button>
          </div>
        </div>

        {/* Animated Slide Content Area */}
        <div className="flex-1 relative overflow-hidden flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {/* ---------------- SLIDE 1: VENDEDOR IA ---------------- */}
            {activeIndex === 0 && (
              <motion.div
                key="slide-vendedor"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3.5"
              >
                {/* Product Name & Short Value Phrase */}
                <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5">
                  <div>
                    <h2 className="font-display text-xs font-bold text-white tracking-[-0.02em] flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-zinc-100 shrink-0" />
                      <span>Vendedor IA</span>
                    </h2>
                    <p className="font-sans text-[11px] text-zinc-400 mt-0.5 text-pretty">
                      Ventas y cotizaciones automáticas 24/7 en canales de chat.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-mono font-normal text-zinc-100 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-100 animate-pulse" />
                    <span>Lead Calificado</span>
                  </div>
                </div>

                {/* WhatsApp Style Conversation Mockup */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 space-y-2.5 text-xs">
                  {/* Customer message */}
                  <div className="flex justify-end">
                    <div className="bg-zinc-800 border border-zinc-700 text-zinc-200 px-3 py-2 rounded-2xl rounded-tr-xs max-w-[85%] text-[11px]">
                      <p>¿Tienen cupos disponibles para el Plan Pro y su costo?</p>
                      <span className="text-[9px] text-zinc-400 block text-right mt-1">
                        10:42 AM
                      </span>
                    </div>
                  </div>

                  {/* AI Response */}
                  <div className="flex justify-start gap-2 items-start">
                    <div className="h-5 w-5 rounded-full border border-white/25 bg-white/10 text-zinc-100 flex items-center justify-center shrink-0 mt-0.5">
                      <Zap className="h-3 w-3" />
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 text-zinc-100 px-3 py-2 rounded-2xl rounded-tl-xs max-w-[88%] text-[11px]">
                      <p className="font-medium text-white mb-1">
                        ¡Hola! Sí, tenemos disponibilidad. El Plan Pro incluye IA conversacional
                        activa por $99/mes.
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1.5 bg-white/10 border border-white/25 text-zinc-100 px-2.5 py-1 rounded-lg text-[10px] font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Venta en Proceso • Link de Pago Enviado</span>
                      </div>
                      <span className="text-[9px] text-zinc-400 block text-left mt-1">
                        10:42 AM • Respondido en 0.8s
                      </span>
                    </div>
                  </div>
                </div>

                {/* Conversion Indicator Bar */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">Conversiones</span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-zinc-100">
                      +38% este mes
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">
                      Cierre Automático
                    </span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-white">
                      24 / 7
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">Score Lead</span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-white">
                      96 / 100
                    </span>
                  </div>
                </div>

                {/* Footer status */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-zinc-100" />
                    Agente comercial autónomo integrado
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">ESTADO: ACTIVO</span>
                </div>
              </motion.div>
            )}

            {/* ---------------- SLIDE 2: ATENCIÓN IA ---------------- */}
            {activeIndex === 1 && (
              <motion.div
                key="slide-atencion"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5">
                  <div>
                    <h2 className="font-display text-xs font-bold text-white tracking-[-0.02em] flex items-center gap-2">
                      <Headphones className="h-4 w-4 text-zinc-100 shrink-0" />
                      <span>Atención IA</span>
                    </h2>
                    <p className="font-sans text-[11px] text-zinc-400 mt-0.5 text-pretty">
                      Bandeja unificada con respuesta automatizada e instantánea.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-mono font-normal text-zinc-100 shrink-0">
                    <Clock className="h-3 w-3" />
                    <span>Respuesta &lt; 2s</span>
                  </div>
                </div>

                {/* Unified Inbox Mockup */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold mb-1">
                    Bandeja Unificada de Chats
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <MessageSquare className="h-3.5 w-3.5 text-zinc-100 shrink-0" />
                        <div className="truncate">
                          <p className="font-semibold text-white truncate">Soporte Técnico #4102</p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            IA: &quot;Tu solicitud fue resuelta con éxito.&quot;
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] bg-white/10 border border-white/25 text-zinc-100 px-2 py-0.5 rounded font-medium shrink-0">
                        Resuelto
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/60 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <MessageSquare className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        <div className="truncate">
                          <p className="font-semibold text-zinc-200 truncate">
                            Consulta de Horarios
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            IA: &quot;Atendemos de Lunes a Sábado de 8am a 8pm.&quot;
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-medium shrink-0">
                        Auto
                      </span>
                    </div>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-sans text-[10px] text-zinc-400 block">
                        Conversaciones Resueltas
                      </span>
                      <span className="font-display text-sm font-bold tracking-[-0.02em] tabular-nums text-white">
                        1,420 tickets
                      </span>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-zinc-100" />
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-sans text-[10px] text-zinc-400 block">
                        Tiempo Reducido
                      </span>
                      <span className="font-display text-sm font-bold tracking-[-0.02em] tabular-nums text-zinc-100">
                        -85% espera
                      </span>
                    </div>
                    <Clock className="h-4 w-4 text-zinc-100" />
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <Headphones className="h-3.5 w-3.5 text-zinc-100" />
                    Omnicanalidad inteligente activa
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">DISPONIBLE: 24/7</span>
                </div>
              </motion.div>
            )}

            {/* ---------------- SLIDE 3: MARKETING IA ---------------- */}
            {activeIndex === 2 && (
              <motion.div
                key="slide-marketing"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5">
                  <div>
                    <h2 className="font-display text-xs font-bold text-white tracking-[-0.02em] flex items-center gap-2">
                      <Target className="h-4 w-4 text-zinc-100 shrink-0" />
                      <span>Marketing IA</span>
                    </h2>
                    <p className="font-sans text-[11px] text-zinc-400 mt-0.5 truncate max-w-[280px] sm:max-w-none">
                      Dashboard de campañas y embudo de conversión automatizado.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-mono font-normal text-zinc-100 shrink-0">
                    <TrendingUp className="h-3 w-3" />
                    <span>ROAS 4.8x</span>
                  </div>
                </div>

                {/* Campaign Funnel Mockup */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="font-sans text-zinc-300">Embudo de Conversión Activo</span>
                    <span className="font-display text-zinc-100 font-bold tracking-[-0.02em] tabular-nums">
                      1,840 Leads Generados
                    </span>
                  </div>

                  {/* Visual Funnel Bar */}
                  <div className="space-y-1.5 text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-zinc-400 truncate">Impresiones</span>
                      <div className="flex-1 bg-zinc-800 rounded-full h-2 overflow-hidden">
                        <div className="bg-zinc-500 h-full w-[90%]" />
                      </div>
                      <span className="font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-300 w-10 text-right">
                        42.5k
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-16 text-zinc-400 truncate">Clics</span>
                      <div className="flex-1 bg-zinc-800 rounded-full h-2 overflow-hidden">
                        <div className="bg-zinc-400 h-full w-[60%]" />
                      </div>
                      <span className="font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-300 w-10 text-right">
                        3.8k
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-16 text-zinc-400 truncate">Leads</span>
                      <div className="flex-1 bg-zinc-800 rounded-full h-2 overflow-hidden">
                        <div className="bg-zinc-100 h-full w-[40%]" />
                      </div>
                      <span className="font-display text-zinc-100 font-bold tracking-[-0.02em] tabular-nums w-10 text-right">
                        1.8k
                      </span>
                    </div>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">
                      Automatizaciones
                    </span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-white">
                      4 Activas
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">
                      Costo por Lead
                    </span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-zinc-100">
                      -45% menor
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">Tasa Clic</span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-white">
                      8.9%
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <Target className="h-3.5 w-3.5 text-zinc-100" />
                    Captación continua de prospectos
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">CAMPAÑAS: OK</span>
                </div>
              </motion.div>
            )}

            {/* ---------------- SLIDE 4: INVENTARIO INTELIGENTE ---------------- */}
            {activeIndex === 3 && (
              <motion.div
                key="slide-inventario"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5">
                  <div>
                    <h2 className="font-display text-xs font-bold text-white tracking-[-0.02em] flex items-center gap-2">
                      <Boxes className="h-4 w-4 text-zinc-100 shrink-0" />
                      <span>Inventario Inteligente</span>
                    </h2>
                    <p className="font-sans text-[11px] text-zinc-400 mt-0.5 truncate max-w-[280px] sm:max-w-none">
                      Control de stock, alertas de reposición y predicción de demanda.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-mono font-normal text-zinc-100 shrink-0">
                    <Boxes className="h-3 w-3" />
                    <span>Stock Sincronizado</span>
                  </div>
                </div>

                {/* Inventory Table Mockup */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400 font-mono">
                    <span>Producto</span>
                    <span>Stock / Estado</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                      <div>
                        <p className="font-medium text-white text-[11px]">Servidor Cloud Pro</p>
                        <p className="text-[9px] text-zinc-400">Más vendido este mes</p>
                      </div>
                      <div className="text-right">
                        <span className="font-display text-[11px] font-bold tracking-[-0.02em] tabular-nums text-white block">
                          142 un.
                        </span>
                        <span className="font-mono text-[9px] text-zinc-100">Stock Normal</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                      <div>
                        <p className="font-medium text-zinc-200 text-[11px]">Licencia SaaS Plus</p>
                        <p className="text-[9px] text-zinc-400">Predicción: +28% demanda</p>
                      </div>
                      <div className="text-right">
                        <span className="font-display text-[11px] font-bold tracking-[-0.02em] tabular-nums text-amber-400 block">
                          12 un.
                        </span>
                        <span className="font-mono text-[9px] text-amber-400/90 flex items-center gap-0.5 justify-end">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          <span>Reposición</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prediction Metrics */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2.5">
                    <span className="font-sans text-[10px] text-zinc-400 block">Predicción IA</span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-zinc-100">
                      +28% demanda próxima semana
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2.5">
                    <span className="font-sans text-[10px] text-zinc-400 block">
                      Alertas Automáticas
                    </span>
                    <span className="font-sans text-xs font-medium text-white">
                      Activas sin quiebres
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <Boxes className="h-3.5 w-3.5 text-zinc-100" />
                    Optimización operativa de inventario
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">ALERTA: OK</span>
                </div>
              </motion.div>
            )}

            {/* ---------------- SLIDE 5: ESCÁNER EMPRESARIAL ---------------- */}
            {activeIndex === 4 && (
              <motion.div
                key="slide-escaner"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3.5"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5">
                  <div>
                    <h2 className="font-display text-xs font-bold text-white tracking-[-0.02em] flex items-center gap-2">
                      <Activity className="h-4 w-4 text-zinc-100 shrink-0" />
                      <span>Escáner Empresarial</span>
                    </h2>
                    <p className="font-sans text-[11px] text-zinc-400 mt-0.5 truncate max-w-[280px] sm:max-w-none">
                      Diagnóstico integral con recomendaciones prioritarias.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-mono font-normal text-zinc-100 shrink-0">
                    <FileText className="h-3 w-3" />
                    <span>Informe Listo</span>
                  </div>
                </div>

                {/* Score & Opportunity Card */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-sans text-[10px] uppercase text-zinc-400 font-medium block">
                        Puntaje General del Negocio
                      </span>
                      <span className="font-display text-base font-bold tracking-[-0.02em] tabular-nums text-white">
                        88 / 100 • Salud Digital Alta
                      </span>
                    </div>
                    <div className="font-display h-9 w-9 rounded-full border border-white/25 bg-white/10 text-zinc-100 flex items-center justify-center font-bold tracking-[-0.02em] tabular-nums text-xs">
                      88%
                    </div>
                  </div>

                  <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 space-y-1">
                    <span className="text-[10px] text-zinc-100 font-medium block">
                      Oportunidad Prioritaria Detectada
                    </span>
                    <p className="font-sans text-xs text-zinc-200 font-medium">
                      Automatizar seguimiento de cotizaciones pendientes para incrementar ventas un
                      25%.
                    </p>
                  </div>
                </div>

                {/* Key Indicators */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">
                      Digitalización
                    </span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-white">
                      92%
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">Operación</span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-white">
                      85%
                    </span>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-2 text-center">
                    <span className="font-sans block text-[10px] text-zinc-400">Ventas</span>
                    <span className="font-display text-xs font-bold tracking-[-0.02em] tabular-nums text-zinc-100">
                      87%
                    </span>
                  </div>
                </div>

                {/* Bottom CTA Button mockup */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button className="font-sans flex-1 py-2 px-3 rounded-xl bg-zinc-100 text-zinc-950 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:opacity-95 transition-opacity">
                    <span>Ver diagnóstico</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <Activity className="h-3.5 w-3.5 text-zinc-100" />
                    Evaluación automatizada de 5 áreas clave
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">ID: DIAG-MYPE</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Pagination Dots & Auto-rotation status */}
        <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                aria-label={`Ver producto ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  activeIndex === idx
                    ? "w-6 h-2 bg-zinc-100"
                    : "w-2 h-2 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>

          <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
            {isHovered ? (
              <span className="text-zinc-100 font-medium animate-pulse">• Rotación pausada</span>
            ) : (
              <span>Producto {activeIndex + 1} de 5</span>
            )}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
