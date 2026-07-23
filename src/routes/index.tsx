import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  MessageSquare,
  Sparkles,
  Rocket,
  Headphones,
  CalendarClock,
  Users,
  Workflow,
  Hammer,
  ShieldCheck,
  Clock3,
  BarChart3,
  CheckCircle2,
  Zap,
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
import { Session } from "@supabase/supabase-js";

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
        <WhyWeExist />
        <Builders session={session} loading={loading} />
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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2" aria-label="Hi COWORKER — Inicio">
          <Logo size={28} priority className="h-7 w-7" />
          <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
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

        <div className="flex items-center gap-4">
          {!loading && (
            <div className="flex items-center gap-2">
              {session ? (
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-colors cursor-pointer"
                  title="Ir a Mi Dashboard"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="hidden sm:inline font-medium max-w-[160px] truncate">
                    {session.user?.email}
                  </span>
                  <span className="sm:hidden font-medium">Dashboard</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2 rounded-full border border-border bg-muted/30 px-3 py-1 text-xs text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-muted-foreground/30"></span>
                  <span className="font-medium">No conectado</span>
                </div>
              )}
            </div>
          )}

          {session && (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                localStorage.removeItem("hi_coworker_local_user_id");
                localStorage.setItem("sb-mock-session", "none");
                window.location.assign("/login");
              }}
              className="inline-flex h-9 items-center rounded-full border border-border bg-transparent px-4 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              Cerrar Sesión
            </button>
          )}

          <Link
            to={session ? "/diagnostico" : "/login"}
            className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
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
    <section className="relative overflow-hidden border-b border-border/60 min-h-[88vh] lg:min-h-[92vh] flex flex-col justify-center pt-32 pb-20 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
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
        className="pointer-events-none absolute -left-20 top-[-5%] h-[500px] w-[600px] rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.18), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8 w-full">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-24 xl:gap-32">
          {/* Left Column: Value Proposition & CTA */}
          <div className="flex flex-col items-start text-left lg:col-span-5 max-w-[520px] w-full">
            {/* Eyebrow / Badge IA */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-md mb-6 sm:mb-8 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />
              <span>Impulsado con Inteligencia Artificial</span>
            </div>

            {/* Headline with Typewriter Effect */}
            <TypewriterHeading />

            {/* Subtitle - max 420px */}
            <p className="max-w-[420px] text-pretty text-sm sm:text-base text-muted-foreground leading-relaxed mb-8 sm:mb-10">
              Cuéntanos qué quieres mejorar. Nuestra IA lo transforma en un plan de acción con pasos
              prácticos y te conecta con el experto ideal para construirlo.
            </p>

            {/* Single Main CTA */}
            <div className="mb-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Link
                to={session ? "/diagnostico" : "/login"}
                className="group inline-flex h-13 items-center justify-center gap-2.5 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-[0_10px_35px_-8px_oklch(0.65_0.19_265/0.5)] transition-all hover:translate-y-[-1px] hover:shadow-[0_15px_40px_-6px_oklch(0.65_0.19_265/0.65)] hover:opacity-95 active:translate-y-[0px] cursor-pointer"
              >
                <span>Obtener Diagnóstico Gratis</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            </div>

            {/* Session / Micro-copy */}
            <div className="text-xs text-muted-foreground/80 mb-10">
              {loading ? (
                "Verificando estado..."
              ) : session ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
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

function Examples() {
  const items = [
    {
      icon: Headphones,
      title: "Atención al cliente",
      desc: "Responde consultas frecuentes 24/7 sin saturar a tu equipo.",
    },
    {
      icon: CalendarClock,
      title: "Agendamiento",
      desc: "Automatiza reservas y recordatorios para reducir ausencias.",
    },
    {
      icon: Users,
      title: "Captura de clientes",
      desc: "Convierte visitantes en leads calificados desde tus canales.",
    },
    {
      icon: Workflow,
      title: "Automatización",
      desc: "Elimina tareas repetitivas conectando tus herramientas actuales.",
    },
  ];
  return (
    <section id="ejemplos" className="border-b border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeader
          eyebrow="Ejemplos"
          title="Problemas reales que resolvemos"
          subtitle="Casos comunes en pequeñas empresas. El tuyo probablemente encaja aquí."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => (
            <article
              key={it.title}
              className="group rounded-2xl border border-border/70 bg-card/40 p-6 transition-colors hover:border-border"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-border/70 bg-background">
                <it.icon className="h-4 w-4" aria-hidden />
              </span>
              <h3 className="mt-5 text-sm font-semibold tracking-tight">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.desc}</p>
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

function ClosingMessage() {
  return (
    <section className="border-b border-border/60 py-16 sm:py-20 bg-card/20 backdrop-blur-xs">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
          Creemos en los jóvenes que crean soluciones.
        </h3>

        <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
          <p>
            Hi COWORKER fue creado pensando en los jóvenes disruptivos, creativos y valientes que
            cada día buscan transformar problemas reales en oportunidades mediante la tecnología.
          </p>
          <p className="font-medium text-foreground/90">
            También creemos que todo gran proyecto comienza con un propósito mayor.
          </p>
          <p className="italic text-muted-foreground/90">
            Con gratitud a Dios, seguimos construyendo una plataforma para generar impacto positivo
            en las personas, los negocios y nuestro país.
          </p>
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
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-full border border-border bg-transparent px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary md:self-auto"
          >
            Quiero ser Experto
            <ArrowRight className="h-4 w-4" aria-hidden />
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
