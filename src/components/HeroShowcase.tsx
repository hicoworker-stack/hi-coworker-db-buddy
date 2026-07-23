import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  CheckCircle2,
  Zap,
  Bot,
  MessageSquare,
  MessageCircle,
  Globe,
  Sparkles,
  Clock,
  Smartphone,
  Search,
  Star,
  Send,
  ExternalLink,
  Share2,
} from "lucide-react";

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = 4;

  // Auto-slide every 4.5 seconds unless hovered
  useEffect(() => {
    if (isHovered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered]);

  const handleSelect = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <div
      className="lg:col-span-7 xl:col-span-7 relative mt-8 lg:mt-0 w-full lg:translate-x-3 xl:translate-x-6 justify-self-end"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Radial gradient + subtle ambient glow behind mockup */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 sm:-inset-12 rounded-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-sky-500/20 via-primary/10 to-transparent blur-3xl opacity-70"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-sky-500/15 via-primary/10 to-indigo-500/15 blur-xl opacity-60"
      />

      {/* Floating Mockup Card with infinite subtle float (0 -> -6px -> 0) */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
        className="relative rounded-2xl border border-border/80 dark:border-white/10 bg-card/95 p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] dark:shadow-[0_30px_75px_-15px_rgba(0,0,0,0.7)] shadow-sky-500/10 backdrop-blur-xl flex flex-col justify-between min-h-[510px] sm:min-h-[530px] lg:min-h-[560px]"
      >
        {/* Top Solution Tabs / Selector */}
        <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4 gap-1">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/40 border border-border/50 text-xs w-full justify-between">
            <button
              onClick={() => handleSelect(0)}
              className={`flex-1 py-1.5 px-1 sm:px-2 rounded-lg text-[10px] sm:text-[11px] font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                activeIndex === 0
                  ? "bg-background text-foreground shadow-xs border border-border/80 font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="truncate">Diagnóstico</span>
            </button>

            <button
              onClick={() => handleSelect(1)}
              className={`flex-1 py-1.5 px-1 sm:px-2 rounded-lg text-[10px] sm:text-[11px] font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                activeIndex === 1
                  ? "bg-background text-foreground shadow-xs border border-border/80 font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              }`}
            >
              <Bot className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span className="truncate">Chatbot IA</span>
            </button>

            <button
              onClick={() => handleSelect(2)}
              className={`flex-1 py-1.5 px-1 sm:px-2 rounded-lg text-[10px] sm:text-[11px] font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                activeIndex === 2
                  ? "bg-background text-foreground shadow-xs border border-border/80 font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              }`}
            >
              <Globe className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">Página Web</span>
            </button>

            <button
              onClick={() => handleSelect(3)}
              className={`flex-1 py-1.5 px-1 sm:px-2 rounded-lg text-[10px] sm:text-[11px] font-medium transition-all flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer ${
                activeIndex === 3
                  ? "bg-background text-foreground shadow-xs border border-border/80 font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/50"
              }`}
            >
              <Share2 className="h-3.5 w-3.5 text-purple-400 shrink-0" />
              <span className="truncate">Ventas por Redes</span>
            </button>
          </div>
        </div>

        {/* Animated Slide Area */}
        <div className="flex-1 relative overflow-hidden flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {activeIndex === 0 && (
              <motion.div
                key="slide-diagnostico"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-4"
              >
                {/* Card Header with simulated live status */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                      <BarChart3 className="h-4 w-4" aria-hidden />
                    </div>
                    <div>
                      <h2 className="text-xs font-semibold text-foreground tracking-tight">
                        Informe de Diagnóstico MYPE
                      </h2>
                      <p className="text-[11px] text-muted-foreground">Caso: Comercial E.I.R.L.</p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>IA Completado</span>
                  </div>
                </div>

                {/* Score / Overview Badge */}
                <div className="rounded-xl border border-border/60 bg-muted/40 p-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider block">
                      Nivel de Oportunidad
                    </span>
                    <span className="text-sm sm:text-base font-bold text-foreground">
                      Eficiencia Operativa: 88%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                      Alto Impacto
                    </span>
                  </div>
                </div>

                {/* 3 Metric Mini-cards */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg border border-border/50 bg-background/50 p-2 text-center">
                    <span className="block text-[10px] font-medium text-muted-foreground">
                      Retorno
                    </span>
                    <span className="text-xs font-bold text-emerald-400">+$1.4k/mes</span>
                  </div>
                  <div className="rounded-lg border border-border/50 bg-background/50 p-2 text-center">
                    <span className="block text-[10px] font-medium text-muted-foreground">
                      Entrega
                    </span>
                    <span className="text-xs font-bold text-sky-400">48 hrs</span>
                  </div>
                  <div className="rounded-lg border border-border/50 bg-background/50 p-2 text-center">
                    <span className="block text-[10px] font-medium text-muted-foreground">
                      Ejecución
                    </span>
                    <span className="text-xs font-bold text-amber-400">Sin Código</span>
                  </div>
                </div>

                {/* Roadmap / Next Steps Teaser */}
                <div className="space-y-2">
                  <div className="text-[11px] font-medium text-muted-foreground flex items-center justify-between">
                    <span>Hoja de ruta sugerida por la IA:</span>
                    <span className="text-primary font-semibold">3 fases</span>
                  </div>

                  <div className="rounded-lg border border-border/50 bg-background/60 p-2 flex items-center gap-2.5">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                      1
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground truncate">
                        Atención WhatsApp 24/7 con IA
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Responde cotizaciones al instante
                      </p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                  </div>

                  <div className="rounded-lg border border-border/50 bg-background/60 p-2 flex items-center gap-2.5">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-400 text-[11px] font-bold">
                      2
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground truncate">
                        Automatización de Citas
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Sincroniza agenda y recordatorios
                      </p>
                    </div>
                    <span className="text-[10px] font-medium text-sky-400 bg-sky-500/10 border border-sky-500/20 px-1.5 py-0.5 rounded">
                      Listas
                    </span>
                  </div>
                </div>

                {/* Bottom Meta */}
                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5 text-amber-400" aria-hidden />
                    Basado en +120 casos MYPE
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground/80">
                    ID: DIAG-2026
                  </span>
                </div>
              </motion.div>
            )}

            {activeIndex === 1 && (
              <motion.div
                key="slide-chatbot"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3"
              >
                {/* Header Chatbot */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      <Bot className="h-4 w-4" aria-hidden />
                    </div>
                    <div>
                      <h2 className="text-xs font-semibold text-foreground tracking-tight">
                        Asistente IA para tu negocio
                      </h2>
                      <p className="text-[11px] text-muted-foreground">
                        Atención al Cliente • En línea
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>IA En Vivo</span>
                  </div>
                </div>

                {/* Chat Simulated Window */}
                <div className="rounded-xl border border-border/60 bg-muted/30 p-3 space-y-2 text-xs">
                  {/* Message 1: Cliente */}
                  <div className="flex justify-end">
                    <div className="bg-primary/20 border border-primary/30 text-foreground px-3 py-1.5 rounded-2xl rounded-tr-xs max-w-[85%] text-[11px] shadow-xs">
                      <p className="font-medium">Hola, quiero saber el precio.</p>
                      <span className="text-[9px] text-muted-foreground block text-right mt-0.5">
                        10:42 AM
                      </span>
                    </div>
                  </div>

                  {/* Message 2: IA */}
                  <div className="flex justify-start gap-1.5 items-start">
                    <div className="h-5 w-5 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      <Bot className="h-3 w-3" />
                    </div>
                    <div className="bg-background border border-border/70 text-foreground px-3 py-1.5 rounded-2xl rounded-tl-xs max-w-[85%] text-[11px] shadow-xs">
                      <p>Claro. ¿Qué servicio te interesa?</p>
                      <span className="text-[9px] text-muted-foreground block text-left mt-0.5">
                        10:42 AM
                      </span>
                    </div>
                  </div>

                  {/* Message 3: Cliente */}
                  <div className="flex justify-end">
                    <div className="bg-primary/20 border border-primary/30 text-foreground px-3 py-1.5 rounded-2xl rounded-tr-xs max-w-[85%] text-[11px] shadow-xs">
                      <p className="font-medium">Automatización de citas.</p>
                      <span className="text-[9px] text-muted-foreground block text-right mt-0.5">
                        10:43 AM
                      </span>
                    </div>
                  </div>

                  {/* Message 4: IA */}
                  <div className="flex justify-start gap-1.5 items-start">
                    <div className="h-5 w-5 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                      <Bot className="h-3 w-3" />
                    </div>
                    <div className="bg-background border border-border/70 text-foreground px-3 py-2 rounded-2xl rounded-tl-xs max-w-[88%] text-[11px] shadow-xs">
                      <p className="mb-1.5">Perfecto. Agenda una demostración aquí.</p>
                      <div className="inline-flex items-center gap-1 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-400 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer">
                        <Calendar className="h-3 w-3" />
                        <span>Agendar Demostración</span>
                      </div>
                      <span className="text-[9px] text-muted-foreground block text-left mt-1">
                        10:43 AM
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Indicators requested */}
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <Clock className="h-3 w-3 text-sky-400 shrink-0" />
                    <span className="truncate">Disponible 24/7</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <Zap className="h-3 w-3 text-amber-400 shrink-0" />
                    <span className="truncate">Respuesta inmediata</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <MessageCircle className="h-3 w-3 text-emerald-400 shrink-0" />
                    <span className="truncate">WhatsApp</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Bot className="h-3.5 w-3.5 text-sky-400" aria-hidden />
                    Atención omnicanal inteligente
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground/80">
                    STATUS: 24/7
                  </span>
                </div>
              </motion.div>
            )}

            {activeIndex === 2 && (
              <motion.div
                key="slide-web"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3"
              >
                {/* Header Web */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Globe className="h-4 w-4" aria-hidden />
                    </div>
                    <div>
                      <h2 className="text-xs font-semibold text-foreground tracking-tight">
                        Página Web Profesional
                      </h2>
                      <p className="text-[11px] text-muted-foreground">
                        Landing Page de Alta Conversión
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Diseño Premium</span>
                  </div>
                </div>

                {/* Website Mockup Preview */}
                <div className="rounded-xl border border-border/70 bg-slate-950 text-slate-100 overflow-hidden shadow-inner">
                  {/* Browser top bar */}
                  <div className="bg-slate-900 border-b border-slate-800 px-3 py-1.5 flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-red-500/80 inline-block" />
                      <span className="h-2 w-2 rounded-full bg-amber-500/80 inline-block" />
                      <span className="h-2 w-2 rounded-full bg-emerald-500/80 inline-block" />
                    </div>
                    <div className="bg-slate-950 text-[10px] text-slate-400 px-2 py-0.5 rounded-md flex-1 truncate text-center border border-slate-800/80 font-mono">
                      https://tunegocio.com
                    </div>
                  </div>

                  {/* Browser content */}
                  <div className="p-3.5 space-y-2.5">
                    {/* Hero inside mockup */}
                    <div className="text-center py-2 px-2 bg-gradient-to-b from-slate-900 to-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-semibold block mb-0.5">
                        Tu Empresa • Innovación 2026
                      </span>
                      <h3 className="text-xs font-bold text-white tracking-tight">
                        Transforma tu Negocio con Tecnología
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[220px] mx-auto line-clamp-1">
                        Atrae más clientes con una presencia web moderna.
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1 bg-emerald-500 text-slate-950 font-bold px-2.5 py-1 rounded text-[10px] shadow-xs">
                        <span>Contactar Ahora</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </div>
                    </div>

                    {/* Service cards inside mockup */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 rounded bg-slate-900/90 border border-slate-800 text-[10px]">
                        <p className="font-semibold text-slate-200">⚡ Carga Rápida</p>
                        <p className="text-[9px] text-slate-400">Optimizada para móviles</p>
                      </div>
                      <div className="p-2 rounded bg-slate-900/90 border border-slate-800 text-[10px]">
                        <p className="font-semibold text-slate-200">🎯 Alta Conversión</p>
                        <p className="text-[9px] text-slate-400">Formularios e IA</p>
                      </div>
                    </div>

                    {/* Testimonials snippet */}
                    <div className="p-1.5 rounded bg-emerald-950/30 border border-emerald-500/20 text-[9px] text-emerald-200/90 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-amber-400 font-bold">★★★★★</span>
                        <span className="truncate max-w-[170px]">
                          &quot;Incrementamos ventas un 40%&quot;
                        </span>
                      </div>
                      <span className="text-[8px] text-emerald-400 font-semibold shrink-0">
                        Verificado
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Badges requested: Responsive, SEO, Alto rendimiento */}
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                    <span className="truncate">Responsive</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-sky-400 shrink-0" />
                    <span className="truncate">SEO</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-amber-400 shrink-0" />
                    <span className="truncate">Alto rendimiento</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
                    Carga ultrarrápida & 100% Personalizable
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground/80">WEB: 2026</span>
                </div>
              </motion.div>
            )}

            {activeIndex === 3 && (
              <motion.div
                key="slide-redes"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col justify-between h-full space-y-3"
              >
                {/* Header Redes */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      <Share2 className="h-4 w-4" aria-hidden />
                    </div>
                    <div>
                      <h2 className="text-xs font-semibold text-foreground tracking-tight">
                        Automatización para WhatsApp, Instagram y TikTok
                      </h2>
                      <p className="text-[11px] text-muted-foreground">
                        Vende y atiende en automático donde están tus clientes
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[11px] font-medium text-purple-400 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                    <span>Venta 24/7</span>
                  </div>
                </div>

                {/* Preview del link & Bloque central */}
                <div className="rounded-xl border border-border/70 bg-slate-950 text-slate-100 overflow-hidden shadow-inner">
                  {/* Browser / link preview bar */}
                  <div className="bg-slate-900 border-b border-slate-800 px-3 py-1.5 flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-red-500/80 inline-block" />
                      <span className="h-2 w-2 rounded-full bg-amber-500/80 inline-block" />
                      <span className="h-2 w-2 rounded-full bg-emerald-500/80 inline-block" />
                    </div>
                    <div className="bg-slate-950 text-[10px] text-slate-400 px-2 py-0.5 rounded-md flex-1 truncate text-center border border-slate-800/80 font-mono">
                      https://tu-negocio.com
                    </div>
                  </div>

                  {/* Browser content */}
                  <div className="p-3.5 space-y-2.5">
                    {/* Bloque central */}
                    <div className="text-center py-2 px-2 bg-gradient-to-b from-slate-900 to-slate-950 rounded-lg border border-slate-800/60">
                      <span className="text-[9px] uppercase tracking-wider text-purple-400 font-semibold block mb-0.5">
                        TU NEGOCIO - SOCIAL COMMERCE 2026
                      </span>
                      <h3 className="text-xs font-bold text-white tracking-tight">
                        Transforma tus redes en un canal de ventas
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[280px] mx-auto">
                        Deja de responder manualmente y convierte comentarios y DMs en pedidos
                        reales.
                      </p>
                      <div className="mt-2.5 inline-flex items-center gap-1 bg-purple-500 hover:bg-purple-600 text-white font-bold px-3 py-1.5 rounded text-[10px] shadow-xs cursor-pointer transition-colors">
                        <span>Quiero Automatizar Mis Redes</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </div>
                    </div>

                    {/* 2 features abajo */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 rounded bg-slate-900/90 border border-slate-800 text-[10px]">
                        <p className="font-semibold text-slate-200">⚡ Respuesta Instantánea</p>
                        <p className="text-[9px] text-slate-400">
                          Atiende en WhatsApp, Messenger e Instagram 24/7
                        </p>
                      </div>
                      <div className="p-2 rounded bg-slate-900/90 border border-slate-800 text-[10px]">
                        <p className="font-semibold text-slate-200">🛍️ Venta Directa</p>
                        <p className="text-[9px] text-slate-400">
                          Catálogo sincronizado y cierre de pedidos automático
                        </p>
                      </div>
                    </div>

                    {/* Testimonio abajo */}
                    <div className="p-1.5 rounded bg-purple-950/30 border border-purple-500/20 text-[9px] text-purple-200/90 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-amber-400 font-bold">★★★★★</span>
                        <span className="truncate max-w-[200px]">
                          &quot;Duplicamos pedidos por WhatsApp en 15 días&quot;
                        </span>
                      </div>
                      <span className="text-[8px] text-purple-400 font-semibold shrink-0">
                        Verificado
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3 Indicators */}
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-purple-400 shrink-0" />
                    <span className="truncate">WhatsApp API</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-sky-400 shrink-0" />
                    <span className="truncate">Instagram DMs</span>
                  </div>
                  <div className="flex items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/60 p-1.5 text-[10px] font-medium text-foreground">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                    <span className="truncate">TikTok Auto</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-2 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-purple-400" aria-hidden />
                    Ventas automatizadas en redes sociales
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground/80">
                    REDES: 2026
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Pagination Dots & Auto-rotation state */}
        <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                aria-label={`Ver solución ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  activeIndex === idx
                    ? "w-6 h-2 bg-primary"
                    : "w-2 h-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                }`}
              />
            ))}
          </div>

          <span className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
            {isHovered ? (
              <span className="text-amber-400/90 font-medium animate-pulse">
                • Rotación pausada (Hover)
              </span>
            ) : (
              <span>Solución {activeIndex + 1} de 4</span>
            )}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

function Calendar({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}
