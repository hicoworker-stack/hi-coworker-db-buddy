import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  MessageSquare,
  Sparkles,
  Rocket,
  Hammer,
  Trophy,
  Medal,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { InstitutionalLogosSection } from "@/components/InstitutionalLogosSection";
import { HeroShowcase } from "@/components/HeroShowcase";
import { LiveCounter } from "@/components/LiveCounter";
import { TypewriterHeading } from "@/components/TypewriterHeading";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Get initial session
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: string, newSession: Session | null) => {
      if (mounted) {
        setSession(newSession);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <Header session={session} loading={loading} />
      <main>
        <Hero session={session} loading={loading} />
        <HowItWorks session={session} />
        <Examples />
        <Builders session={session} loading={loading} />
        <WhyWeExist />
        <ClosingMessage />
      </main>
      <Footer />
    </div>
  );
}

interface AuthProps {
  session: Session | null;
  loading: boolean;
}

function Header({ session, loading }: AuthProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 sm:h-18 max-w-6xl items-center justify-between px-5 sm:px-6">
        <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Hi COWORKER — Inicio">
          <Logo size={26} priority className="h-6.5 w-6.5 sm:h-7 sm:w-7" />
          <span className="text-xs sm:text-sm font-semibold tracking-tight">Hi COWORKER</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground sm:flex">
          <a href="#como-funciona" className="transition-colors hover:text-foreground">
            Cómo funciona
          </a>
          <a href="#ejemplos" className="transition-colors hover:text-foreground">
            Ejemplos
          </a>
          <Link to="/builders" className="transition-colors hover:text-foreground">
            Expertos
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {!loading && session && (
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1 text-[11px] sm:text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
              title="Ir a Mi Dashboard"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="hidden sm:inline font-medium max-w-[140px] truncate">
                {session.user?.email}
              </span>
              <span className="sm:hidden font-medium">Dashboard</span>
            </Link>
          )}

          {session && (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                localStorage.removeItem("hi_coworker_local_user_id");
                localStorage.setItem("sb-mock-session", "none");
                window.location.assign("/login");
              }}
              className="hidden sm:inline-flex h-8 sm:h-9 items-center rounded-full border border-border bg-transparent px-3 sm:px-4 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              Cerrar Sesión
            </button>
          )}

          <Link
            to={session ? "/diagnostico" : "/login"}
            className="inline-flex h-8 sm:h-9 items-center rounded-full bg-foreground px-3.5 sm:px-4 text-[11px] sm:text-xs font-medium text-background transition-opacity hover:opacity-90 shrink-0"
          >
            {session ? "Nuevo Diagnóstico" : "Iniciar Sesión"}
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero({ session, loading }: AuthProps) {
  return (
    <section className="relative overflow-x-hidden border-b border-border/60 flex flex-col justify-center pt-10 pb-12 sm:pt-28 sm:pb-20 lg:pt-36 lg:pb-24">
      {/* Subtle clean radial background glow - noise reduced */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.25]"
        style={{
          backgroundImage:
            "linear-gradient(to right, oklch(1 0 0 / 0.04) 1px, transparent 1px), linear-gradient(to bottom, oklch(1 0 0 / 0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black 35%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-20 top-[-5%] h-[400px] sm:h-[500px] w-[500px] sm:w-[600px] rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.18), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 w-full">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-20 xl:gap-28">
          {/* Left Column: Value Proposition & CTA */}
          <div className="flex flex-col items-start text-left lg:col-span-5 max-w-[520px] w-full">
            {/* Eyebrow / Badge IA */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-border/80 bg-card/60 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-medium text-muted-foreground backdrop-blur-md mb-4 sm:mb-6 shadow-2xs">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-primary shrink-0" aria-hidden />
              <span>Impulsado con Inteligencia Artificial</span>
            </div>

            {/* Headline with Typewriter Effect */}
            <TypewriterHeading />

            {/* Subtitle - max 420px, max 3 lines on mobile */}
            <p className="max-w-[420px] text-pretty text-xs sm:text-base text-muted-foreground leading-relaxed sm:leading-relaxed mb-6 sm:mb-8 line-clamp-3 sm:line-clamp-none">
              Cuéntanos qué quieres mejorar. Nuestra IA lo transforma en un plan de acción con pasos
              prácticos y te conecta con el experto ideal para construirlo.
            </p>

            {/* Single Main CTA */}
            <div className="mb-3 w-full sm:w-auto max-w-sm sm:max-w-none">
              <Link
                to={session ? "/diagnostico" : "/login"}
                className="group flex w-full sm:inline-flex h-12 sm:h-13 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm sm:text-base font-semibold text-background shadow-[0_10px_35px_-8px_oklch(0.65_0.19_265/0.5)] transition-all hover:translate-y-[-1px] hover:shadow-[0_15px_40px_-6px_oklch(0.65_0.19_265/0.65)] active:translate-y-[0px] cursor-pointer"
              >
                <span>Obtener Diagnóstico Gratis</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1 shrink-0"
                  aria-hidden
                />
              </Link>
            </div>

            {/* Session / Micro-copy */}
            <div className="text-[11px] sm:text-xs text-muted-foreground/80 mb-6 sm:mb-8">
              {loading ? (
                "Verificando estado..."
              ) : session ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium truncate max-w-[280px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  Sesión activa: {session.user?.email}
                </span>
              ) : (
                "Acceso inmediato • Sin tarjeta de crédito"
              )}
            </div>

            {/* Trust metric - Live solutions counter */}
            <LiveCounter />
          </div>

          {/* Right Column: Showcase Inteligente de Soluciones */}
          <HeroShowcase />
        </div>
      </div>
    </section>
  );
}

function HowItWorks({ session }: { session?: Session | null }) {
  const steps = [
    {
      stepNumber: "01",
      icon: MessageSquare,
      title: "Cuéntanos tu problema",
      desc: "Describe el reto de tu negocio en lenguaje simple.",
    },
    {
      stepNumber: "02",
      icon: Sparkles,
      title: "La IA lo analiza",
      desc: "Obtén un diagnóstico, prioridad e impacto en minutos.",
    },
    {
      stepNumber: "03",
      icon: Hammer,
      title: "Expertos lo implementan",
      desc: "Recibe propuestas de expertos y elige la mejor.",
    },
  ];

  return (
    <section
      id="como-funciona"
      className="relative border-b border-border/60 py-20 lg:py-24 overflow-hidden"
    >
      {/* Background glow accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-20"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.25), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeader
          eyebrow="Cómo funciona"
          title="En solo Tres pasos."
          subtitle="Crea en minutos. Personaliza a tu medida. Recibe tu producto en menos de 10 días."
        />

        {/* 3 Horizontal Steps Container */}
        <div className="relative mt-14 lg:mt-18">
          {/* Progress Connecting Line (Desktop) */}
          <div
            aria-hidden
            className="hidden md:block absolute top-[36px] left-[15%] right-[15%] h-[2px] bg-border/80 z-0"
          >
            <div className="h-full w-full bg-border opacity-60 transition-all duration-500" />
          </div>

          <ol className="relative z-10 grid gap-6 md:grid-cols-3 md:gap-6 lg:gap-8">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="group relative flex flex-col items-center text-center rounded-2xl border border-border/70 bg-card/60 p-6 sm:p-7 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-border hover:bg-card/80 hover:shadow-xl hover:shadow-primary/5"
              >
                {/* Step Icon Badge */}
                <div className="relative flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/80 bg-background text-foreground shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:border-primary/50">
                    <s.icon
                      className="h-7 w-7 transition-transform duration-300 group-hover:scale-110 text-foreground"
                      aria-hidden
                    />
                  </div>
                  {/* Step Number Badge */}
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-border/80 bg-background text-[11px] font-bold text-muted-foreground shadow-xs">
                    {i + 1}
                  </span>
                </div>

                {/* Title (max 4 words) */}
                <h3 className="mt-5 text-base sm:text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {s.title}
                </h3>

                {/* Description (max 2 lines) */}
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground max-w-xs">
                  {s.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Single CTA at end of section */}
        <div className="mt-12 flex flex-col items-center justify-center text-center">
          <Link
            to={session ? "/diagnostico" : "/login"}
            className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-foreground px-7 text-sm font-semibold text-background shadow-md transition-all hover:translate-y-[-1px] hover:shadow-lg hover:opacity-95 active:translate-y-[0px] cursor-pointer"
          >
            <span>Comenzar Diagnóstico Gratis</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

const svgPathVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (i: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: i * 0.12 },
      opacity: { duration: 0.25, delay: i * 0.12 },
    },
  }),
};

function CustomerSupportIllustration() {
  return (
    <motion.svg
      viewBox="0 0 80 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-16 w-20 text-foreground/80 group-hover:text-foreground transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      {/* Headphone headband */}
      <motion.path
        d="M 22 36 C 22 23.298 30.059 13 40 13 C 49.941 13 58 23.298 58 36"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        variants={svgPathVariants}
        custom={0}
      />
      {/* Left ear cup */}
      <motion.rect
        x="17"
        y="33"
        width="8"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.75"
        variants={svgPathVariants}
        custom={1}
      />
      {/* Right ear cup */}
      <motion.rect
        x="55"
        y="33"
        width="8"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.75"
        variants={svgPathVariants}
        custom={1}
      />
      {/* Conversation bubble */}
      <motion.path
        d="M 33 24 H 47 C 50.314 24 53 26.686 53 30 V 32 C 53 35.314 50.314 38 47 38 H 41 L 35 43 V 38 H 33 C 29.686 38 27 35.314 27 32 V 30 C 27 26.686 29.686 24 33 24 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        variants={svgPathVariants}
        custom={2}
      />
      {/* Conversation dots */}
      <motion.circle
        cx="35"
        cy="31"
        r="1.2"
        fill="currentColor"
        variants={svgPathVariants}
        custom={3}
      />
      <motion.circle
        cx="40"
        cy="31"
        r="1.2"
        fill="currentColor"
        variants={svgPathVariants}
        custom={3}
      />
      <motion.circle
        cx="45"
        cy="31"
        r="1.2"
        fill="currentColor"
        variants={svgPathVariants}
        custom={3}
      />
    </motion.svg>
  );
}

function SchedulingIllustration() {
  return (
    <motion.svg
      viewBox="0 0 80 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-16 w-20 text-foreground/80 group-hover:text-foreground transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      {/* Calendar outer frame */}
      <motion.rect
        x="20"
        y="15"
        width="40"
        height="38"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.75"
        variants={svgPathVariants}
        custom={0}
      />
      {/* Calendar header bar */}
      <motion.path
        d="M 20 26 H 60"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={1}
      />
      {/* Binder pins */}
      <motion.path
        d="M 31 10 V 16 M 49 10 V 16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        variants={svgPathVariants}
        custom={1}
      />
      {/* Calendar grid items */}
      <motion.path
        d="M 28 33 H 32 M 38 33 H 42 M 28 41 H 32"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        variants={svgPathVariants}
        custom={2}
      />
      {/* Appointment badge */}
      <motion.circle
        cx="48"
        cy="40"
        r="7.5"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={2}
      />
      <motion.path
        d="M 44.5 40 L 47 42.5 L 51.5 37.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={svgPathVariants}
        custom={3}
      />
    </motion.svg>
  );
}

function ClientCaptureIllustration() {
  return (
    <motion.svg
      viewBox="0 0 80 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-16 w-20 text-foreground/80 group-hover:text-foreground transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      {/* User icons at top */}
      <motion.circle
        cx="26"
        cy="13"
        r="3"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={0}
      />
      <motion.path
        d="M 21 21 C 21 18.5 23 17 26 17 C 29 17 31 18.5 31 21"
        stroke="currentColor"
        strokeWidth="1.25"
        variants={svgPathVariants}
        custom={0}
      />

      <motion.circle
        cx="40"
        cy="11"
        r="3"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={0}
      />
      <motion.path
        d="M 35 19 C 35 16.5 37 15 40 15 C 43 15 45 16.5 45 19"
        stroke="currentColor"
        strokeWidth="1.25"
        variants={svgPathVariants}
        custom={0}
      />

      <motion.circle
        cx="54"
        cy="13"
        r="3"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={0}
      />
      <motion.path
        d="M 49 21 C 49 18.5 51 17 54 17 C 57 17 59 18.5 59 21"
        stroke="currentColor"
        strokeWidth="1.25"
        variants={svgPathVariants}
        custom={0}
      />

      {/* Funnel body */}
      <motion.path
        d="M 18 24 H 62 L 46 41 V 51 L 34 55 V 41 Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
        variants={svgPathVariants}
        custom={1}
      />

      {/* Qualified Lead spark / target node */}
      <motion.path
        d="M 40 43 L 41.5 47 L 45.5 48.5 L 41.5 50 L 40 54 L 38.5 50 L 34.5 48.5 L 38.5 47 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        variants={svgPathVariants}
        custom={2}
      />
    </motion.svg>
  );
}

function AutomationIllustration() {
  return (
    <motion.svg
      viewBox="0 0 80 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-16 w-20 text-foreground/80 group-hover:text-foreground transition-colors duration-300"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      {/* Input node */}
      <motion.rect
        x="15"
        y="16"
        width="14"
        height="14"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={0}
      />
      {/* Gear / Automation engine in middle */}
      <motion.circle
        cx="40"
        cy="23"
        r="6.5"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={1}
      />
      <motion.path
        d="M 40 14 V 16 M 40 30 V 32 M 31 23 H 33 M 47 23 H 49 M 33.6 16.6 L 35 18 M 45 28 L 46.4 29.4 M 33.6 29.4 L 35 28 M 45 18 L 46.4 16.6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        variants={svgPathVariants}
        custom={1}
      />

      {/* Connecting flow arrows */}
      <motion.path
        d="M 29 23 H 33.5 M 46.5 23 H 52 C 56 23 59 26 59 30 V 36"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        variants={svgPathVariants}
        custom={2}
      />

      {/* Output Node */}
      <motion.rect
        x="52"
        y="36"
        width="14"
        height="14"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.5"
        variants={svgPathVariants}
        custom={3}
      />
      {/* Output node check */}
      <motion.path
        d="M 56 43 L 58.5 45.5 L 62 40.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={svgPathVariants}
        custom={3}
      />
    </motion.svg>
  );
}

function Examples() {
  const items = [
    {
      Illustration: CustomerSupportIllustration,
      title: "Atención al cliente",
      desc: "Responde consultas frecuentes 24/7 sin saturar a tu equipo.",
    },
    {
      Illustration: SchedulingIllustration,
      title: "Agendamiento",
      desc: "Automatiza reservas y recordatorios para reducir ausencias.",
    },
    {
      Illustration: ClientCaptureIllustration,
      title: "Captura de clientes",
      desc: "Convierte visitantes en leads calificados desde tus canales.",
    },
    {
      Illustration: AutomationIllustration,
      title: "Automatización",
      desc: "Elimina tareas repetitivas conectando tus herramientas actuales.",
    },
  ];

  return (
    <section id="ejemplos" className="border-b border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <SectionHeader
          eyebrow="Ejemplos"
          title="Problemas reales que resolvemos"
          subtitle="Casos comunes en pequeñas empresas. El tuyo probablemente encaja aquí."
        />
        <div className="mt-12 sm:mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => (
            <article
              key={it.title}
              className="group relative flex flex-col items-center text-center rounded-2xl border border-border/70 bg-card/40 p-6 sm:p-7 transition-all duration-300 hover:scale-[1.02] hover:border-foreground/25 hover:bg-card/70 hover:shadow-xl hover:shadow-black/20"
            >
              <div className="flex flex-col items-center text-center w-full">
                <div className="flex h-16 w-full items-center justify-center">
                  <it.Illustration />
                </div>

                <h3 className="mt-4 text-sm sm:text-base font-bold tracking-tight text-foreground text-center transition-colors">
                  {it.title}
                </h3>
                <p className="mt-2.5 max-w-[240px] text-xs sm:text-sm leading-relaxed text-muted-foreground text-center transition-colors group-hover:text-muted-foreground/90">
                  {it.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyWeExist() {
  const achievements = [
    {
      title: "Premio Nacional de la Juventud 2025",
      icon: Trophy,
    },
    {
      title: "Segundo Puesto - Ideatón del Ministerio de Trabajo",
      icon: Medal,
    },
    {
      title: "Proyecto nacido en la Universidad Nacional del Centro del Perú",
      icon: GraduationCap,
    },
    {
      title: "Construyendo soluciones tecnológicas desde 2023",
      icon: Rocket,
    },
  ];

  return (
    <section
      id="nosotros"
      className="relative border-b border-border/60 bg-card/25 py-16 sm:py-20 backdrop-blur-xs overflow-hidden"
    >
      {/* Subtle glow accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-1/2 h-[350px] w-[500px] -translate-y-1/2 rounded-full blur-3xl opacity-15"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.3), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6">
        {/* Top Grid: Origin (Left) & Achievements/Logos (Right) */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Left Block: Origin & Purpose */}
          <div className="flex flex-col items-start lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3.5 py-1 text-xs font-medium text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
              <span>Nuestra Historia y Propósito</span>
            </div>

            <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              ¿Por qué existe Hi COWORKER?
            </h2>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
              Hi COWORKER nació en la región Junín con una idea sencilla: que cualquier emprendedor,
              negocio o MYPE pueda acceder a soluciones tecnológicas sin importar su tamaño.
            </p>

            <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm font-medium text-foreground">
              <p className="italic text-foreground/90">
                &ldquo;Soluciones innovadoras con tecnología al alcance de tu negocio.&rdquo;
              </p>
            </div>
          </div>

          {/* Right Block: 4 Cards + Logos */}
          <div className="flex flex-col lg:col-span-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {achievements.map((item) => (
                <div
                  key={item.title}
                  className="group flex items-start gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 backdrop-blur-sm transition-all duration-300 hover:border-border hover:bg-background/90 hover:shadow-sm"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-foreground/80 group-hover:border-primary/40 group-hover:text-foreground transition-colors">
                    <item.icon className="h-4 w-4" aria-hidden />
                  </div>
                  <p className="text-xs font-semibold leading-snug text-foreground/90 group-hover:text-foreground">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <InstitutionalLogosSection />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.99c-.002 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c-.001 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function YouTubeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.82.57-1.31 1.56-1.3 2.56.01.81.39 1.6 1.03 2.1.84.66 1.98.81 2.99.52 1.08-.29 1.93-1.19 2.19-2.27.13-.6.12-1.22.12-1.84V.02z" />
    </svg>
  );
}

function ClosingMessage() {
  return (
    <section className="border-b border-border/60 py-16 sm:py-20 bg-card/20 backdrop-blur-xs">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          {/* Left Block: Existing Text Block */}
          <div className="lg:col-span-6 text-left">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Creemos en los jóvenes que crean soluciones.
            </h3>

            <div className="mt-4 space-y-3.5 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              <p>
                Hi COWORKER fue creado pensando en los jóvenes disruptivos, creativos y valientes
                que cada día buscan transformar problemas reales en oportunidades mediante la
                tecnología.
              </p>
              <p className="font-medium text-foreground/90">
                También creemos que todo gran proyecto comienza con un propósito mayor.
              </p>
              <p className="italic text-muted-foreground/90">
                Con gratitud a Dios, seguimos construyendo una plataforma para generar impacto
                positivo en las personas, los negocios y nuestro país.
              </p>
            </div>
          </div>

          {/* Right Block: Follow us & Join our community */}
          <div className="relative lg:col-span-6 flex flex-col items-start rounded-2xl border border-border/80 bg-card/40 p-6 sm:p-8 backdrop-blur-md shadow-sm transition-all hover:border-border">
            <div className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-foreground/5 px-3 py-1 text-xs font-mono font-medium text-foreground/80 tracking-wide">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-foreground opacity-40"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-foreground/80"></span>
              </span>
              COMUNIDAD
            </div>

            <h4 className="mt-4 text-lg sm:text-xl font-bold tracking-tight text-foreground">
              Síguenos y únete a nuestra comunidad
            </h4>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Sé parte del movimiento de jóvenes e innovadores. Conéctate, comparte y crece con
              nosotros.
            </p>

            {/* Primary CTA: WhatsApp (Monochrome Minimalist Premium Style) */}
            <a
              href="https://chat.whatsapp.com/KKsqGPs3NwCDFWSyH53yzC"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-foreground/20 bg-foreground px-6 py-3.5 text-sm font-bold text-background transition-all duration-200 hover:border-foreground/40 hover:bg-foreground/90 hover:shadow-[0_0_24px_rgba(255,255,255,0.12)] active:scale-[0.99] cursor-pointer"
            >
              <WhatsAppIcon className="h-5 w-5 text-background transition-transform group-hover:scale-105 shrink-0" />
              <span className="tracking-tight text-background">Únete a nuestra Comunidad</span>
              <ArrowRight className="h-4 w-4 ml-auto text-background/80 transition-transform group-hover:translate-x-1 shrink-0" />
            </a>

            {/* Secondary CTAs: Social Networks (Monochrome Uniform Style) */}
            <div className="mt-6 w-full pt-5 border-t border-border/50">
              <span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground/70 block mb-3 font-medium">
                Redes Oficiales
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <a
                  href="https://web.facebook.com/profile.php?id=61565529833095&locale=es_LA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/60 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="Facebook"
                >
                  <FacebookIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>Facebook</span>
                </a>

                <a
                  href="https://www.linkedin.com/company/104418684/admin/page-posts/published/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/60 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="LinkedIn"
                >
                  <LinkedInIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>LinkedIn</span>
                </a>

                <a
                  href="https://www.youtube.com/@HiCOWORKER"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/60 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="YouTube"
                >
                  <YouTubeIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>YouTube</span>
                </a>

                <a
                  href="https://www.tiktok.com/@hicoworker?is_from_webapp=1&sender_device=pc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/60 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="TikTok"
                >
                  <TikTokIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>TikTok</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Builders({ session, loading }: AuthProps) {
  return (
    <section id="builders" className="border-b border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid items-center gap-10 rounded-3xl border border-border/70 bg-card/40 p-8 sm:p-12 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-3 py-1 text-xs text-muted-foreground">
              <Hammer className="h-3.5 w-3.5" aria-hidden />
              Comunidad de Expertos
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
              ¿Sabes construir soluciones? Únete como Experto.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Los expertos son creadores independientes que resuelven solicitudes personalizadas de
              empresas. Tú eliges qué proyectos tomar y trabajas con casos reales.
            </p>
          </div>
          <Link
            to="/builders"
            className="group inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-white px-6 text-sm font-semibold text-black shadow-sm transition-all duration-200 hover:bg-zinc-100 hover:shadow-md active:scale-[0.99] md:self-auto cursor-pointer"
          >
            <span>Quiero ser Experto</span>
            <ArrowRight
              className="h-4 w-4 text-black transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Logo size={24} className="h-6 w-6" />
          <span className="text-xs font-medium tracking-tight">Hi COWORKER</span>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Hi COWORKER. Hecho para jóvenes innovadores.
        </p>
        <nav className="flex items-center gap-6 text-xs text-muted-foreground">
          <a href="#como-funciona" className="hover:text-foreground">
            Cómo funciona
          </a>
          <a href="#ejemplos" className="hover:text-foreground">
            Ejemplos
          </a>
          <a href="#builders" className="hover:text-foreground">
            Expertos
          </a>
        </nav>
      </div>
    </footer>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      {subtitle ? (
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">{subtitle}</p>
      ) : null}
    </div>
  );
}
