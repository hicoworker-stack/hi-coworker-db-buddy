import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Rocket,
  Hammer,
  Trophy,
  Medal,
  GraduationCap,
  MapPin,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { InstitutionalLogosSection } from "@/components/InstitutionalLogosSection";
import { AutomationFlowDiagram } from "@/components/AutomationFlowDiagram";
import { AutomationBentoGrid } from "@/components/AutomationBentoGrid";
import { TypewriterHeading } from "@/components/TypewriterHeading";
import { SingleSessionTypewriter } from "@/components/SingleSessionTypewriter";
import { DynamicCtaText } from "@/components/DynamicCtaText";
import { NetworkSphereCanvas } from "@/components/NetworkSphereCanvas";
import { Showcase3DCarousel } from "@/components/Showcase3DCarousel";
import { TrustedCompanies } from "@/components/TrustedCompanies";
import { supabase } from "@/integrations/supabase/client";
import { cleanupUserSession } from "@/lib/sessionCleanup";
import type { Session } from "@supabase/supabase-js";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Hi COWORKER | IA que transforma problemas en soluciones tecnológicas",
      },
      {
        name: "description",
        content:
          "Cuéntanos el problema de tu empresa. Nuestra IA genera un diagnóstico, propone una solución tecnológica y la conecta con expertos para hacerla realidad.",
      },
      {
        property: "og:title",
        content: "Hi COWORKER | IA que transforma problemas en soluciones tecnológicas",
      },
      {
        property: "og:description",
        content:
          "Diagnostica los desafíos de tu empresa con IA y conviértelos en soluciones desarrolladas por expertos.",
      },
      {
        property: "og:url",
        content: "https://hicoworker.net",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        property: "og:site_name",
        content: "Hi COWORKER",
      },
    ],
  }),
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
    <div className="min-h-screen bg-transparent text-foreground overflow-x-hidden w-full max-w-full">
      <Header session={session} loading={loading} />
      <main className="w-full max-w-full overflow-x-hidden">
        <Hero session={session} loading={loading} />
        <AutomationBentoGrid />
        <Examples />
        <TrustedCompanies />
        <Builders session={session} loading={loading} />
        <WhyWeExist />
        <ClosingMessage />
        <NetworkSphereSection />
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
  }, []);

  const toggleTheme = () => {
    if (typeof document === "undefined") return;
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("hicoworker_theme", nextDark ? "dark" : "light");
    setIsDark(nextDark);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl w-full max-w-full">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0"
          aria-label="Hi COWORKER — Inicio"
        >
          <Logo
            src="/assets/aistudio/LOGO_sin_text_10057481.png"
            size={44}
            priority
            className="h-11 w-11 shrink-0 object-contain"
            imgClassName="invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
          />
          <span className="font-display text-sm font-bold tracking-[-0.02em] whitespace-nowrap shrink-0">
            Hi COWORKER
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:gap-8 font-sans text-sm font-medium text-muted-foreground sm:flex">
          <a
            href="#sistemas"
            className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
          >
            Resultados
          </a>
          <a
            href="#ejemplos"
            className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
          >
            Productos
          </a>
          <a
            href="#builders"
            className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
          >
            Expertos
          </a>
          <a
            href="#comunidad"
            className="transition-colors hover:text-foreground whitespace-nowrap shrink-0"
          >
            Comunidad
          </a>
        </nav>

        {/* Actions & Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
            title={isDark ? "Tema claro" : "Tema oscuro"}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-border/80 bg-card/60 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer shrink-0"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden />
            ) : (
              <Moon className="h-4 w-4" aria-hidden />
            )}
          </button>

          {!loading && session && (
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] sm:text-xs text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15 transition-colors cursor-pointer"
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
                await cleanupUserSession();
              }}
              className="hidden sm:inline-flex h-8 sm:h-9 items-center rounded-full border border-border bg-transparent px-3 sm:px-4 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              Cerrar Sesión
            </button>
          )}

          <Link
            to={session ? "/diagnostico" : "/login"}
            className="font-sans inline-flex h-8 sm:h-9 items-center rounded-full bg-foreground px-3 sm:px-4 text-[11px] sm:text-xs font-medium text-background transition-opacity hover:opacity-90 shrink-0"
          >
            {session ? "Nuevo Diagnóstico" : "Iniciar Sesión"}
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex sm:hidden h-8 w-8 items-center justify-center rounded-lg border border-border/80 bg-card/60 text-foreground hover:bg-card transition-colors cursor-pointer shrink-0"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="sm:hidden border-t border-border/60 bg-background/95 backdrop-blur-2xl px-5 py-4 space-y-4 overflow-hidden shadow-2xl"
          >
            <nav className="flex flex-col space-y-1 font-sans text-sm font-medium">
              <a
                href="#sistemas"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-lg hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
              >
                Resultados
              </a>
              <a
                href="#ejemplos"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-lg hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
              >
                Productos
              </a>
              <a
                href="#builders"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-lg hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
              >
                Expertos
              </a>
              <a
                href="#comunidad"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-lg hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
              >
                Comunidad
              </a>
            </nav>

            <div className="pt-3 border-t border-border/60 flex flex-col gap-2">
              {!loading && session && (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between w-full rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium"
                >
                  <span className="truncate max-w-[200px]">{session.user?.email}</span>
                  <span className="font-medium">Dashboard →</span>
                </Link>
              )}

              {session && (
                <button
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await cleanupUserSession();
                  }}
                  className="w-full text-left py-2 px-3 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                >
                  Cerrar Sesión
                </button>
              )}

              <Link
                to={session ? "/diagnostico" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="font-sans flex items-center justify-center w-full rounded-xl bg-foreground px-4 py-2.5 text-xs font-medium text-background shadow-sm"
              >
                {session ? "Nuevo Diagnóstico" : "Iniciar Sesión"}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ session }: AuthProps) {
  const [isCtaPaused, setIsCtaPaused] = useState(false);

  return (
    <section className="relative overflow-x-hidden border-b border-border/60 flex flex-col justify-center pt-10 pb-16 sm:pt-16 sm:pb-24 lg:min-h-[calc(100vh-4rem)] lg:py-20">
      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 w-full">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">
          {/* Left Column: Value Proposition & Actions */}
          <div className="flex flex-col items-start text-left lg:col-span-5 max-w-[540px] w-full">
            <span className="font-mono text-xs font-normal text-muted-foreground mb-4">
              para dueños de negocio · resultados medibles
            </span>

            {/* Headline with Space Grotesk */}
            <TypewriterHeading
              className="uppercase mb-7 sm:mb-8"
              phrases={[
                "Aumenta tus ventas y ordena tu negocio en piloto automático.",
                "Atiende por WhatsApp, factura y controla tu stock sin esfuerzo.",
                "Ahorra hasta 15 horas semanales en tareas repetitivas.",
                "Tecnología hecha a la medida para hacer crecer tu empresa.",
              ]}
            />

            {/* Primary + Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Link
                to={session ? "/diagnostico" : "/login"}
                onMouseEnter={() => setIsCtaPaused(true)}
                onMouseLeave={() => setIsCtaPaused(false)}
                onFocus={() => setIsCtaPaused(true)}
                onBlur={() => setIsCtaPaused(false)}
                className="font-sans group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-all duration-150 hover:opacity-90 active:scale-[0.99] cursor-pointer whitespace-nowrap shrink-0"
              >
                <DynamicCtaText isPaused={isCtaPaused} />
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 shrink-0"
                  aria-hidden
                />
              </Link>

              <a
                href="#sistemas"
                className="font-sans inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background/80 px-5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-muted/60 whitespace-nowrap shrink-0"
              >
                Ver resultados
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Abstract Automation Flow Diagram */}
          <AutomationFlowDiagram />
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
      pathLength: { duration: 0.85, ease: [0.16, 1, 0.3, 1] as const, delay: i * 0.12 },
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
  return <Showcase3DCarousel />;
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
      className="relative border-b border-border/60 bg-transparent py-12 sm:py-16 md:py-20 overflow-hidden w-full max-w-full"
    >
      {/* Subtle glow accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-20%] sm:right-[-10%] top-1/2 h-[250px] sm:h-[350px] w-[300px] sm:w-[500px] -translate-y-1/2 rounded-full blur-3xl opacity-15 max-w-full"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.3), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 w-full">
        {/* Top Grid: Origin (Left) & Achievements/Logos (Right) */}
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-start lg:gap-8 w-full">
          {/* Left Block: Origin & Purpose */}
          <div className="flex flex-col items-start lg:col-span-6 w-full min-w-0">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-border/70 bg-card/40 px-3 sm:px-3.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate">Nuestra Historia y Propósito</span>
            </div>

            <h2 className="font-display mt-3.5 sm:mt-4 text-xl sm:text-2xl md:text-3xl font-bold tracking-[-0.02em] text-foreground text-balance break-words w-full">
              ¿Por qué existe Hi COWORKER?
            </h2>

            <p className="font-sans mt-3 sm:mt-4 text-xs sm:text-sm md:text-base font-normal leading-relaxed text-muted-foreground w-full">
              Hi COWORKER nació en la región Junín con una idea sencilla: que, con la ayuda de
              jóvenes innovadores, cualquier emprendedor, negocio o MYPE pueda acceder a soluciones
              tecnológicas sin importar su tamaño.
            </p>

            <div className="mt-4 sm:mt-5 rounded-xl border border-primary/20 bg-primary/5 p-3.5 sm:p-4 text-xs sm:text-sm font-medium text-foreground w-full">
              <p className="font-sans italic text-foreground/90 leading-relaxed">
                &ldquo;Ponemos la IA de los grandes al servicio de cualquier negocio&rdquo;
              </p>
            </div>
          </div>

          {/* Right Block: 4 Cards + Logos */}
          <div className="flex flex-col lg:col-span-6 w-full min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full">
              {achievements.map((item) => (
                <div
                  key={item.title}
                  className="group flex items-start gap-3 rounded-xl border border-border/60 bg-card/30 p-3 sm:p-3.5 transition-all duration-300 hover:border-border hover:bg-card/60 hover:shadow-xs min-w-0 w-full"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-foreground/80 group-hover:border-primary/40 group-hover:text-foreground transition-colors mt-0.5">
                    <item.icon className="h-4 w-4" aria-hidden />
                  </div>
                  <p className="font-sans text-xs font-medium leading-snug text-foreground/90 group-hover:text-foreground min-w-0 break-words flex-1">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 sm:mt-5 w-full min-w-0 overflow-hidden">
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
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function YouTubeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

function ClosingMessage() {
  return (
    <section id="comunidad" className="border-b border-border/60 py-16 sm:py-20 bg-transparent">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          {/* Left Block: Existing Text Block */}
          <div className="lg:col-span-6 text-left">
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-foreground">
              Comunidad
            </h3>

            <div className="font-sans mt-4 space-y-3.5 text-xs sm:text-sm font-normal leading-relaxed text-muted-foreground">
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
          <div className="relative lg:col-span-6 flex flex-col items-start rounded-2xl border border-border/80 bg-transparent p-6 sm:p-8 shadow-sm transition-all hover:border-border">
            <h4 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-foreground">
              Síguenos y únete a nuestra comunidad
            </h4>
            <p className="font-sans mt-1.5 text-xs sm:text-sm font-normal text-muted-foreground leading-relaxed">
              Sé parte del movimiento de jóvenes e innovadores. Conéctate, comparte y crece con
              nosotros.
            </p>

            {/* Primary CTA: WhatsApp (Monochrome Minimalist Premium Style) */}
            <a
              href="https://chat.whatsapp.com/KKsqGPs3NwCDFWSyH53yzC"
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans group mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-foreground/20 bg-foreground px-6 py-3.5 text-sm font-medium text-background transition-all duration-200 hover:border-foreground/40 hover:bg-foreground/90 hover:shadow-[0_0_24px_rgba(255,255,255,0.12)] active:scale-[0.99] cursor-pointer"
            >
              <WhatsAppIcon className="h-5 w-5 text-background transition-transform group-hover:scale-105 shrink-0" />
              <span className="text-background">Únete a nuestra Comunidad</span>
              <ArrowRight className="h-4 w-4 ml-auto text-background/80 transition-transform group-hover:translate-x-1 shrink-0" />
            </a>

            {/* Secondary CTAs: Social Networks (Monochrome Uniform Style) */}
            <div className="mt-6 w-full pt-5 border-t border-border/50">
              <span className="text-[11px] font-mono font-normal uppercase tracking-widest text-muted-foreground/70 block mb-3">
                Redes Oficiales
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <a
                  href="https://web.facebook.com/profile.php?id=61565529833095&locale=es_LA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-transparent px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/30 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="Facebook"
                >
                  <FacebookIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>Facebook</span>
                </a>

                <a
                  href="https://www.linkedin.com/company/104418684/admin/page-posts/published/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-transparent px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/30 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="LinkedIn"
                >
                  <LinkedInIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>LinkedIn</span>
                </a>

                <a
                  href="https://www.youtube.com/@HiCOWORKER"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-transparent px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/30 hover:text-foreground hover:shadow-xs cursor-pointer"
                  title="YouTube"
                >
                  <YouTubeIcon className="h-4 w-4 shrink-0 text-foreground/70 group-hover:text-foreground transition-colors" />
                  <span>YouTube</span>
                </a>

                <a
                  href="https://www.tiktok.com/@hicoworker?is_from_webapp=1&sender_device=pc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-transparent px-3.5 py-2.5 text-xs font-medium text-foreground/90 transition-all duration-200 hover:border-foreground/30 hover:bg-muted/30 hover:text-foreground hover:shadow-xs cursor-pointer"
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
            <h2 className="font-display mt-5 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
              ¿Sabes construir soluciones? Únete como Experto.
            </h2>
            <p className="font-sans mt-3 text-sm font-normal leading-relaxed text-muted-foreground sm:text-base">
              Los expertos son creadores independientes que resuelven solicitudes personalizadas de
              empresas. Tú eliges qué proyectos tomar y trabajas con casos reales.
            </p>
          </div>
          <Link
            to={session ? "/builder/onboarding" : "/login"}
            search={session ? undefined : { role: "builder", redirect: "/builder/onboarding" }}
            className="font-sans group inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-foreground px-6 text-sm font-medium text-background shadow-sm transition-all duration-200 hover:opacity-90 hover:shadow-md active:scale-[0.99] md:self-auto cursor-pointer"
          >
            <span>Quiero ser Experto</span>
            <ArrowRight
              className="h-4 w-4 text-background transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

function NetworkSphereSection() {
  return (
    <section className="relative w-full py-10 sm:py-16 md:py-20 border-b border-border/60 bg-transparent flex items-center justify-center overflow-hidden">
      <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 flex justify-center items-center">
        <NetworkSphereCanvas />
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
          <span className="font-display text-xs font-semibold tracking-[-0.02em]">Hi COWORKER</span>
        </div>
        <p className="font-sans text-xs text-muted-foreground">
          © {new Date().getFullYear()} Hi COWORKER. Hecho para jóvenes innovadores.
        </p>
        <nav className="font-sans flex items-center gap-6 text-xs font-medium text-muted-foreground">
          <a href="#sistemas" className="hover:text-foreground">
            Resultados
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
