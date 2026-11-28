import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Receipt,
  MessageSquare,
  Bot,
  Calculator,
  Users,
  Truck,
  Sparkles,
  ShieldAlert,
  Mic,
  Cpu,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Search,
  MapPin,
  ArrowUpRight,
  ShieldCheck,
  Check,
  Layers,
  FileText,
  Activity,
  Terminal,
  Zap,
  Filter,
  BarChart3,
  TrendingUp,
  UserCheck,
} from "lucide-react";

// Product Type Definition
export interface ShowcaseProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: "Demostración" | "Vista previa";
  icon: typeof Receipt;
}

const PRODUCTS: ShowcaseProduct[] = [
  {
    id: "facturacion",
    name: "Facturación Electrónica",
    category: "Facturación y SUNAT",
    description:
      "Emisión automática de facturas y boletas con validación SUNAT en tiempo real y reportes de impuestos.",
    badge: "Demostración",
    icon: Receipt,
  },
  {
    id: "crm-whatsapp",
    name: "Sistema de Ventas por WhatsApp",
    category: "Ventas y Clientes",
    description:
      "Organización de conversaciones por WhatsApp Business, asignación de vendedores y seguimiento de clientes potenciales.",
    badge: "Vista previa",
    icon: MessageSquare,
  },
  {
    id: "customer-support-ai",
    name: "Atención al Cliente con IA",
    category: "Atención al Cliente",
    description:
      "Asistente virtual 24/7 entrenado con la información de tu negocio para responder preguntas frecuentes.",
    badge: "Demostración",
    icon: Bot,
  },
  {
    id: "accounting-saas",
    name: "Sistema Contable para Empresas",
    category: "Contabilidad y Finanzas",
    description:
      "Control total de ingresos y egresos, flujo de dinero, balances y orden financiero para tu empresa.",
    badge: "Vista previa",
    icon: Calculator,
  },
  {
    id: "payroll-hr",
    name: "Gestión de Personal y Planillas",
    category: "Personal y Pagos",
    description:
      "Cálculo automático de sueldos, beneficios de ley y envío de boletas de pago digitales a tus colaboradores.",
    badge: "Demostración",
    icon: Users,
  },
  {
    id: "logistics-software",
    name: "Gestión de Entregas y Repartos",
    category: "Despachos y Entregas",
    description:
      "Rastreo de vehículos en tiempo real, rutas óptimas de entrega y confirmación de recepción de pedidos.",
    badge: "Vista previa",
    icon: Truck,
  },
  {
    id: "ai-sales-assistant",
    name: "Asistente Inteligente de Ventas",
    category: "Ventas Automáticas",
    description:
      "Identificación de los mejores clientes potenciales y seguimiento automático de cotizaciones.",
    badge: "Demostración",
    icon: Sparkles,
  },
  {
    id: "compliance-grc",
    name: "Control de Riesgos y Cumplimiento",
    category: "Control e Inspecciones",
    description:
      "Revisión de normas de seguridad, políticas internas y preparación para auditorías sin contratiempos.",
    badge: "Vista previa",
    icon: ShieldAlert,
  },
  {
    id: "ai-meeting-notes",
    name: "Resúmenes Automáticos de Reuniones",
    category: "Organización de Reuniones",
    description:
      "Grabación y resumen claro de acuerdos en reuniones de trabajo con tareas asignadas al instante.",
    badge: "Demostración",
    icon: Mic,
  },
  {
    id: "vertical-ai",
    name: "Sistema Inteligente para tu Negocio",
    category: "Inteligencia para Empresas",
    description:
      "Soluciones de tecnología avanzada adaptadas a la medida de tu sector comercial o industrial.",
    badge: "Vista previa",
    icon: Cpu,
  },
];

export function Showcase3DCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const total = PRODUCTS.length;

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  // Autoplay every 3 seconds unless user hovers
  useEffect(() => {
    if (isHovered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered, total]);

  const currentProduct = PRODUCTS[activeIndex];

  return (
    <section
      id="ejemplos"
      className="relative border-b border-border/60 py-20 lg:py-28 overflow-hidden bg-transparent text-foreground selection:bg-zinc-800 selection:text-white"
    >
      {/* Background ambient lighting - Pure Monochrome Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[900px] rounded-full blur-[160px] opacity-[0.03] dark:opacity-[0.07]"
        style={{
          background: "radial-gradient(ellipse at center, #ffffff, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 z-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          {/* Eyebrow badge text without outer box container */}
          <div className="mb-4">
            <span className="tracking-[0.2em] uppercase text-xs font-mono text-muted-foreground">
              Productos
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.02em] text-foreground">
            Soluciones que construimos
          </h2>
        </div>

        {/* 3D Roulette Carousel Stage */}
        <div
          className="relative w-full py-2 min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex flex-col items-center justify-center group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Product Category Pills Filter / Selector Bar - Hidden Scrollbar */}
          <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden mb-6 sm:mb-10 flex items-center justify-start sm:justify-center gap-2 px-2 py-1">
            {PRODUCTS.map((prod, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={prod.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`font-sans px-3 py-1 text-[11px] transition-all duration-300 whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? "text-foreground font-medium opacity-100"
                      : "text-muted-foreground font-normal opacity-60 hover:opacity-95 hover:text-foreground"
                  }`}
                >
                  <prod.icon
                    className={`h-3 w-3 transition-colors duration-300 ${isActive ? "text-foreground" : "text-muted-foreground"}`}
                  />
                  <span>{prod.name.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>

          {/* 3D Stage Container with Hover Floating Subtle Side Arrows */}
          <div className="relative w-full max-w-5xl h-[400px] sm:h-[460px] lg:h-[500px] flex items-center justify-center perspective-[1200px]">
            {/* Subtle Hover Left Arrow */}
            <button
              onClick={prevSlide}
              aria-label="Anterior"
              className="absolute left-1 sm:left-3 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-background/90 text-muted-foreground opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300 hover:border-foreground/40 hover:text-foreground hover:bg-card shadow-lg cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {/* Subtle Hover Right Arrow */}
            <button
              onClick={nextSlide}
              aria-label="Siguiente"
              className="absolute right-1 sm:right-3 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-background/90 text-muted-foreground opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300 hover:border-foreground/40 hover:text-foreground hover:bg-card shadow-lg cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {PRODUCTS.map((product, idx) => {
              // Calculate wrapped offset relative to activeIndex (-5 to +4)
              let offset = (idx - activeIndex + total) % total;
              if (offset > total / 2) offset -= total;

              const absOffset = Math.abs(offset);
              const isCenter = offset === 0;

              // Hide items far away from center to keep smooth rendering
              if (absOffset > 2) return null;

              // 3D positioning parameters for Center Mode
              const xPos = offset * 54; // percentage offset
              const scale = isCenter ? 1.04 : absOffset === 1 ? 0.78 : 0.58;
              const rotateY = offset * -18; // 3D rotation in degrees
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.35 : 0.12;
              const zIndex = 30 - absOffset * 10;

              return (
                <motion.div
                  key={product.id}
                  onClick={() => setActiveIndex(idx)}
                  animate={{
                    x: `${xPos}%`,
                    scale,
                    rotateY,
                    opacity,
                  }}
                  transition={{
                    duration: 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    zIndex,
                    transformStyle: "preserve-3d",
                  }}
                  className={`absolute w-[94%] sm:w-[82%] md:w-[72%] lg:w-[65%] h-full rounded-2xl border p-4 sm:p-5 backdrop-blur-md flex flex-col justify-between select-none cursor-pointer transition-all duration-500 text-zinc-100 ${
                    isCenter
                      ? "border-zinc-800 dark:border-white/10 bg-zinc-950/95 dark:bg-white/[0.02] shadow-[0_20px_50px_rgba(0,0,0,0.22)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                      : "border-zinc-800/70 dark:border-white/5 bg-zinc-950/85 dark:bg-white/[0.005] shadow-none"
                  }`}
                >
                  {/* Header Bar inside SaaS Mockup */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3 shrink-0">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-1.5 pr-2.5 border-r border-white/10">
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-800/80 border border-white/5" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-800/80 border border-white/5" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-800/80 border border-white/5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <product.icon className="h-4 w-4 text-zinc-100" />
                        <span className="font-display text-xs font-semibold text-zinc-100 tracking-[-0.02em] truncate max-w-[160px] sm:max-w-[220px]">
                          {product.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Category Pill */}
                      <span className="hidden sm:inline-block font-sans px-2 py-0.5 rounded bg-zinc-900/50 border border-white/5 text-[10px] font-medium text-zinc-400">
                        {product.category}
                      </span>
                      {/* Demo Badge */}
                      <span className="font-mono font-normal px-2.5 py-0.5 rounded-full bg-zinc-100 text-black text-[10px]">
                        {product.badge}
                      </span>
                    </div>
                  </div>

                  {/* Main Product Interactive UI Mockup */}
                  <div className="flex-1 overflow-hidden relative rounded-xl bg-black/40 border border-white/5 p-3 sm:p-4 flex flex-col justify-between">
                    <ProductMockupContent productId={product.id} />
                  </div>

                  {/* Footer Info inside Card */}
                  <div className="pt-3 mt-2 border-t border-white/10 flex items-center justify-between shrink-0">
                    <div className="pr-4">
                      <p className="font-sans text-xs sm:text-sm font-normal text-zinc-300 line-clamp-1">
                        {product.description}
                      </p>
                    </div>

                    <div className="font-sans shrink-0 flex items-center gap-1 text-[11px] font-medium text-zinc-200 group-hover:translate-x-1 transition-transform">
                      <span>Vista Previa</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Subdued Bottom Counter Info - Non-Intrusive */}
          <div className="mt-6 sm:mt-8 flex items-center justify-center gap-2 text-[11px] font-mono text-muted-foreground opacity-75 group-hover:opacity-100 transition-opacity duration-300">
            <span className="font-display text-foreground font-bold tracking-[-0.02em] tabular-nums">
              0{activeIndex + 1}
            </span>
            <span>/</span>
            <span className="font-display tracking-[-0.02em] tabular-nums font-semibold">10</span>
            <span className="hidden sm:inline font-sans text-muted-foreground pl-1">
              — {currentProduct.name}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

// Subcomponent to render live distinct SaaS interfaces for each of the 10 products
function ProductMockupContent({ productId }: { productId: string }) {
  switch (productId) {
    case "facturacion":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Top Bar with Filter & Actions */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800 text-[11px]">
            <div className="flex items-center gap-2">
              <div className="relative flex items-center">
                <Search className="h-3 w-3 absolute left-2 text-zinc-500" />
                <span className="pl-6 pr-3 py-1 bg-black rounded border border-zinc-800 text-[10px] text-zinc-400 font-mono">
                  Buscar RUC / Serie...
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] border border-zinc-700 flex items-center gap-1 font-mono">
                <Filter className="h-2.5 w-2.5" /> Serie F001
              </span>
              <span className="font-sans px-2 py-0.5 rounded bg-white text-black text-[10px] font-medium">
                + Nueva Factura
              </span>
            </div>
          </div>

          {/* Metrics Overview */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800">
              <span className="font-sans text-[10px] text-zinc-400 block font-medium">
                Facturado Mes
              </span>
              <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white text-sm">
                S/ 148,250.00
              </span>
              <span className="font-display text-[9px] font-semibold tracking-[-0.02em] tabular-nums text-zinc-400 block mt-0.5">
                +14.2% vs mes anterior
              </span>
            </div>
            <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800">
              <span className="font-sans text-[10px] text-zinc-400 block font-medium">
                Comprobantes SUNAT
              </span>
              <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white text-sm">
                1,420 Emitidos
              </span>
              <span className="text-[9px] text-zinc-300 font-mono block mt-0.5">
                0 Observaciones
              </span>
            </div>
            <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800">
              <span className="font-sans text-[10px] text-zinc-400 block font-medium">
                Conexión con SUNAT
              </span>
              <span className="font-mono font-normal text-white text-xs flex items-center gap-1 mt-0.5">
                <ShieldCheck className="h-3.5 w-3.5 text-zinc-200" /> CONECTADO
              </span>
              <span className="text-[9px] text-zinc-500 font-mono block">En línea</span>
            </div>
          </div>

          {/* Data Table */}
          <div className="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950 flex-1 flex flex-col justify-between">
            <div className="bg-zinc-900/90 px-3 py-1.5 flex justify-between items-center border-b border-zinc-800 text-[10px] text-zinc-400 font-mono">
              <span>SERIE</span>
              <span>CLIENTE / RUC</span>
              <span>MONTO</span>
              <span>ESTADO</span>
            </div>
            <div className="p-2 space-y-1.5 text-[11px] font-mono">
              <div className="flex justify-between items-center border-b border-zinc-800/40 pb-1">
                <span className="text-zinc-200 font-normal">F001-008920</span>
                <span className="font-sans text-zinc-400 truncate max-w-[120px]">
                  Constructora del Sur S.A.C.
                </span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                  S/ 34,800.00
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-200 border border-zinc-700 font-mono font-normal">
                  Aceptado por SUNAT
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-800/40 pb-1">
                <span className="text-zinc-200 font-normal">B001-001429</span>
                <span className="font-sans text-zinc-400 truncate max-w-[120px]">
                  Comercializadora Perú S.R.L.
                </span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                  S/ 4,250.00
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-200 border border-zinc-700 font-mono font-normal">
                  Aceptado por SUNAT
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-200 font-normal">F001-008919</span>
                <span className="font-sans text-zinc-400 truncate max-w-[120px]">
                  Inversiones Huancayo
                </span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                  S/ 18,900.00
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-200 border border-zinc-700 font-mono font-normal">
                  Aceptado por SUNAT
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case "crm-whatsapp":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-white" />
              <span className="font-display font-semibold tracking-[-0.02em] text-white">
                Bandeja de WhatsApp Business
              </span>
            </div>
            <span className="text-zinc-400 text-[10px] font-mono">18 Vendedores Activos</span>
          </div>

          {/* Kanban Board Columns */}
          <div className="grid grid-cols-3 gap-2 flex-1">
            <div className="bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/80 flex flex-col justify-between">
              <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono font-normal border-b border-zinc-800 pb-1 mb-1.5">
                <span>NUEVA CONSULTA (4)</span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-zinc-200">
                  S/ 45k
                </span>
              </div>
              <div className="bg-zinc-950 p-2 rounded border border-zinc-800 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-sans font-medium text-zinc-200 text-[11px]">
                    Inversiones San Antonio
                  </span>
                </div>
                <p className="text-[9px] text-zinc-400">Solicitó catálogo y precios</p>
                <div className="pt-1 border-t border-zinc-800/60 flex justify-between items-center text-[9px] text-zinc-500 font-mono">
                  <span>Hace 3m</span>
                  <span className="font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-300">
                    S/ 25,000
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/80 flex flex-col justify-between">
              <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono font-normal border-b border-zinc-800 pb-1 mb-1.5">
                <span>COTIZACIÓN (3)</span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-zinc-200">
                  S/ 80k
                </span>
              </div>
              <div className="bg-zinc-950 p-2 rounded border border-zinc-700 shadow-md space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-sans font-medium text-white text-[11px]">
                    Minera Huancavelica
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </div>
                <p className="text-[9px] text-zinc-300">Propuesta enviada por chat</p>
                <div className="pt-1 border-t border-zinc-800/60 flex justify-between items-center text-[9px] text-zinc-400 font-mono">
                  <span>Hoy 11:20 am</span>
                  <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                    S/ 80,000
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/80 flex flex-col justify-between">
              <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono font-normal border-b border-zinc-800 pb-1 mb-1.5">
                <span>VENTAS (8)</span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-zinc-200">
                  S/ 120k
                </span>
              </div>
              <div className="bg-zinc-950 p-2 rounded border border-zinc-800 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-sans font-medium text-zinc-200 text-[11px]">
                    Grupo Retail Perú
                  </span>
                  <Check className="h-3 w-3 text-white" />
                </div>
                <p className="text-[9px] text-zinc-400">Pago Recibido y Confirmado</p>
                <div className="pt-1 border-t border-zinc-800/60 flex justify-between items-center text-[9px] text-zinc-500 font-mono">
                  <span>Ayer</span>
                  <span className="font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-300">
                    S/ 120,000
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "customer-support-ai":
      return (
        <div className="flex flex-col h-full justify-between space-y-2 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-white" />
              <span className="font-display font-semibold tracking-[-0.02em] text-white">
                Asistente Virtual de Atención
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-[10px] font-mono border border-zinc-700">
              Precisión: 99.4%
            </span>
          </div>

          {/* Conversation Stream */}
          <div className="space-y-2 bg-zinc-950 p-3 rounded-lg border border-zinc-800/80 flex-1 overflow-hidden flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded bg-zinc-800 text-zinc-300 flex items-center justify-center text-[9px] font-mono font-normal shrink-0 border border-zinc-700">
                  U
                </div>
                <div className="font-sans bg-zinc-900 p-2 rounded-lg rounded-tl-none border border-zinc-800 text-[10px] text-zinc-300 max-w-[85%]">
                  ¿Cómo puedo activar la emisión automática de mis boletas de venta?
                </div>
              </div>

              <div className="flex items-start gap-2 flex-row-reverse">
                <div className="h-5 w-5 rounded bg-white text-black flex items-center justify-center text-[9px] font-mono font-normal shrink-0">
                  IA
                </div>
                <div className="bg-zinc-900/90 p-2.5 rounded-lg rounded-tr-none border border-zinc-700 text-[10px] text-zinc-200 max-w-[88%] space-y-1.5">
                  <p>
                    Puedes activarlo en segundos ingresando a tu Panel de Control en el menú de
                    Configuración de Ventas.
                  </p>
                  <div className="font-mono bg-black p-1.5 rounded text-[9px] text-zinc-400 border border-zinc-800 truncate">
                    Ir a: Panel de Control ➔ Configuración ➔ Facturación Automática
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
              <span>Atención automática: 94% de casos</span>
              <span className="font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-200">
                Satisfacción: 4.9 / 5.0
              </span>
            </div>
          </div>
        </div>
      );

    case "accounting-saas":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Top Key Metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-800">
              <span className="font-sans text-[10px] text-zinc-400 block font-medium">
                Flujo de Caja Real
              </span>
              <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white text-sm">
                S/ 342,800.00
              </span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-800">
              <span className="font-sans text-[10px] text-zinc-400 block font-medium">
                Gastos del Mes
              </span>
              <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-zinc-300 text-sm">
                S/ 89,400.00
              </span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-800">
              <span className="font-sans text-[10px] text-zinc-400 block font-medium">
                Ganancia Neta
              </span>
              <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white text-sm">
                38.4%
              </span>
            </div>
          </div>

          {/* Split Chart + Reconciliation View */}
          <div className="grid grid-cols-2 gap-2 flex-1">
            <div className="bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
              <span className="text-[10px] text-zinc-400 font-mono font-normal">
                Crecimiento de Ventas
              </span>
              <div className="flex items-end gap-1.5 h-16 pt-2">
                <div className="flex-1 bg-zinc-800 rounded-t h-[45%]" />
                <div className="flex-1 bg-zinc-800 rounded-t h-[60%]" />
                <div className="flex-1 bg-zinc-800 rounded-t h-[50%]" />
                <div className="flex-1 bg-zinc-700 rounded-t h-[80%]" />
                <div className="flex-1 bg-zinc-800 rounded-t h-[70%]" />
                <div className="flex-1 bg-white rounded-t h-[100%]" />
              </div>
            </div>

            <div className="bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 space-y-1.5 flex flex-col justify-between text-[10px] font-mono">
              <span className="text-zinc-400 font-normal">Cuentas Bancarias</span>
              <div className="space-y-1">
                <div className="flex justify-between items-center bg-black p-1 rounded border border-zinc-800">
                  <span className="text-zinc-300">BCP Cta Cte ****4921</span>
                  <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                    S/ 182,400
                  </span>
                </div>
                <div className="flex justify-between items-center bg-black p-1 rounded border border-zinc-800">
                  <span className="text-zinc-300">BBVA Cta Cte ****1092</span>
                  <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                    S/ 160,400
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case "payroll-hr":
      return (
        <div className="flex flex-col h-full justify-between space-y-2 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <span className="font-display font-semibold tracking-[-0.02em] text-white">
              Planilla de Personal (34 Colaboradores)
            </span>
            <span className="text-zinc-400 text-[10px] font-mono">Periodo Julio 2026</span>
          </div>

          {/* Employee Table */}
          <div className="border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950 flex-1 flex flex-col justify-between text-[11px]">
            <div className="bg-zinc-900 px-3 py-1.5 text-[10px] text-zinc-400 flex justify-between font-mono">
              <span>COLABORADOR</span>
              <span>CARGO</span>
              <span>NETO A PAGAR</span>
              <span>BOLETA</span>
            </div>
            <div className="p-2 space-y-1.5 font-sans">
              <div className="flex justify-between items-center border-b border-zinc-800/40 pb-1">
                <span className="font-medium text-white">Carlos Mendoza</span>
                <span className="text-zinc-400 text-[10px]">Jefe de Operaciones</span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                  S/ 6,500.00
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono">
                  Firmada
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-800/40 pb-1">
                <span className="font-medium text-white">Ana Torres</span>
                <span className="text-zinc-400 text-[10px]">Gerente de Tienda</span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                  S/ 5,800.00
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono">
                  Firmada
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-white">Jorge Benavides</span>
                <span className="text-zinc-400 text-[10px]">Contador Principal</span>
                <span className="font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                  S/ 4,900.00
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono">
                  Firmada
                </span>
              </div>
            </div>
            <div className="bg-zinc-900/60 px-3 py-1 text-[10px] text-zinc-400 font-mono flex justify-between border-t border-zinc-800">
              <span>
                Total Planilla:{" "}
                <span className="font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-200">
                  S/ 142,600.00
                </span>
              </span>
              <span>Aportes EsSalud: Al día</span>
            </div>
          </div>
        </div>
      );

    case "logistics-software":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Telemetry Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-white" />
              <span className="font-display font-semibold tracking-[-0.02em] text-white">
                Ubicación de Unidades en Vivo
              </span>
            </div>
            <span className="text-xs font-display font-semibold tracking-[-0.02em] tabular-nums text-zinc-300">
              14 Rutas Activas
            </span>
          </div>

          {/* Active Unit Card */}
          <div className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 space-y-2 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-sans text-white font-medium block text-[11px]">
                  Unidad #04 — Camión Reparto (Placa W3T-892)
                </span>
                <span className="text-[9px] text-zinc-400 font-mono">
                  Ruta: Lima ➔ Huancayo ➔ Ayacucho
                </span>
              </div>
              <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-[9px] font-mono font-normal">
                Velocidad: 72 km/h
              </span>
            </div>

            {/* Route Waypoints Progress */}
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] text-zinc-400 font-mono">
                <span>Almacén Ate</span>
                <span className="font-display text-white font-semibold tracking-[-0.02em] tabular-nums">
                  78% Entregado (Llegada 16:45)
                </span>
                <span>Planta Huancayo</span>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden p-0.5">
                <div className="bg-white h-full w-[78%] rounded-full shadow-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1 border-t border-zinc-800/60">
              <div className="bg-black p-1.5 rounded border border-zinc-800">
                <span className="text-zinc-500 block">Temperatura de Carga:</span>
                <span className="font-display text-zinc-200 font-semibold tracking-[-0.02em] tabular-nums">
                  4.2°C (Correcto)
                </span>
              </div>
              <div className="bg-black p-1.5 rounded border border-zinc-800">
                <span className="text-zinc-500 block">Estado del Vehículo:</span>
                <span className="font-mono text-zinc-200 font-normal">Sin observaciones</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "ai-sales-assistant":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <span className="font-display font-semibold tracking-[-0.02em] text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-white" /> Clasificación de Clientes Potenciales
            </span>
            <span className="text-xs font-mono text-zinc-300">Automático</span>
          </div>

          {/* Lead Table */}
          <div className="space-y-1.5 flex-1">
            <div className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-700 flex items-center justify-between">
              <div>
                <p className="font-sans font-medium text-white text-[11px]">
                  Corporación Aceros Arequipa S.A.
                </p>
                <p className="text-[9px] text-zinc-400 font-mono">
                  Rubro: Industrial | Empresa Grande
                </p>
              </div>
              <div className="text-right">
                <span className="font-display px-2 py-0.5 rounded bg-white text-black font-bold tracking-[-0.02em] tabular-nums text-[10px]">
                  98/100
                </span>
                <span className="font-sans text-[9px] text-zinc-400 block mt-0.5">
                  Prioridad Alta
                </span>
              </div>
            </div>

            <div className="bg-zinc-900/50 p-2.5 rounded-lg border border-zinc-800 flex items-center justify-between">
              <div>
                <p className="font-sans font-medium text-zinc-200 text-[11px]">
                  Sociedad Nacional de Minería
                </p>
                <p className="text-[9px] text-zinc-400 font-mono">
                  Rubro: Minero | Cotización Enviada
                </p>
              </div>
              <div className="text-right">
                <span className="font-display px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 font-bold tracking-[-0.02em] tabular-nums text-[10px] border border-zinc-700">
                  92/100
                </span>
                <span className="text-[9px] text-zinc-500 block mt-0.5 font-mono">Reunión hoy</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "compliance-grc":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <span className="font-display font-semibold tracking-[-0.02em] text-white">
              Control de Riesgos y Auditoría
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-[10px] font-mono border border-zinc-700">
              Cumplimiento: 99/100
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-1">
            <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
              <span className="text-[10px] text-zinc-400 font-mono block">
                Normativa SUNAT Anti-Lavado
              </span>
              <span className="text-[11px] font-display font-bold tracking-[-0.02em] tabular-nums text-white flex items-center gap-1 mt-1">
                <ShieldCheck className="h-3.5 w-3.5" /> 100% Conforme
              </span>
            </div>
            <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
              <span className="text-[10px] text-zinc-400 font-mono block">
                Norma de Seguridad Digital
              </span>
              <span className="text-[11px] font-display font-bold tracking-[-0.02em] tabular-nums text-white flex items-center gap-1 mt-1">
                <Check className="h-3.5 w-3.5" /> 42 Verificaciones Pasadas
              </span>
            </div>
          </div>

          <div className="bg-black p-2 rounded border border-zinc-800 font-mono text-[9px] text-zinc-400 truncate">
            Registro de Control: Copia de seguridad guardada y verificada correctamente.
          </div>
        </div>
      );

    case "ai-meeting-notes":
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              <span className="font-display font-semibold tracking-[-0.02em] text-white">
                Reunión de Gerencia — Resumen Automático
              </span>
            </div>
            <span className="text-[10px] text-zinc-400 font-mono">00:42:15</span>
          </div>

          {/* AI Meeting Summary */}
          <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800/80 space-y-2 text-[10px] flex-1 flex flex-col justify-between">
            <div className="space-y-1.5">
              <p className="font-sans text-zinc-300 leading-relaxed">
                <strong className="text-white font-medium">Resumen de la Reunión:</strong> Aprobar
                presupuesto de S/ 85,000 para renovación de equipamiento en locales.
              </p>
              <div className="pt-1 border-t border-zinc-800 text-zinc-400 font-mono">
                3 Tareas asignadas automáticamente al equipo de trabajo.
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-zinc-400 text-[9px] font-mono">
              <span>Participantes: Ing. Marco V. &amp; Dra. Elena R.</span>
              <span className="font-sans text-white font-medium flex items-center gap-0.5">
                Ver Acuerdos <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>
      );

    case "vertical-ai":
    default:
      return (
        <div className="flex flex-col h-full justify-between space-y-2.5 text-xs">
          {/* Header */}
          <div className="flex items-center justify-between bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
            <span className="font-display font-semibold tracking-[-0.02em] text-white flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-white" /> Sistema Inteligente para Calidad
            </span>
            <span className="text-[10px] font-mono text-zinc-300">Control Automático</span>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-1">
            <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
              <span className="text-[10px] text-zinc-400 font-mono block">Detección de Fallas</span>
              <span className="text-sm font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                99.9% Precisión
              </span>
            </div>
            <div className="bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 flex flex-col justify-between">
              <span className="text-[10px] text-zinc-400 font-mono block">
                Ahorro en Mantenimiento
              </span>
              <span className="text-sm font-display font-bold tracking-[-0.02em] tabular-nums text-white">
                99.8% Eficiencia
              </span>
            </div>
          </div>

          <div className="bg-black p-2 rounded border border-zinc-800 font-mono text-[9px] text-zinc-400 flex justify-between items-center">
            <span>Aviso Inmediato: &lt; 1 seg</span>
            <span className="text-zinc-200 font-normal">Supervisión Activa</span>
          </div>
        </div>
      );
  }
}
