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
  UserCheck,
  LogIn,
} from "lucide-react";
import { Logo } from "@/components/Logo";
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
    <div className="min-h-screen bg-background text-foreground">
      <Header session={session} loading={loading} />
      <main>
        <Hero session={session} loading={loading} />
        <HowItWorks />
        <Examples />
        <Builders session={session} loading={loading} />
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
            Builders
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
    <section className="relative overflow-hidden border-b border-border/60">
      {/* subtle grid + glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, oklch(1 0 0 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, oklch(1 0 0 / 0.05) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 50% 0%, black 40%, transparent 75%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-20%] h-[520px] w-[820px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.25), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-6 pb-24 pt-24 text-center sm:pt-32">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/40 px-3 py-1 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          IA + Builders para pequeñas empresas
        </div>
        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          Tu MYPE tiene un problema.
          <br className="hidden sm:block" />
          <span className="text-muted-foreground">Nosotros lo resolvemos.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
          Cuéntanos qué te frena. En minutos recibirás un diagnóstico con IA y una hoja de ruta
          clara para avanzar.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {session ? (
            <>
              <Link
                to="/dashboard"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background shadow-[0_10px_40px_-10px_oklch(0.65_0.19_265/0.6)] transition-all hover:translate-y-[-1px] hover:opacity-95"
              >
                Ir a Mi Dashboard
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
              <Link
                to="/diagnostico"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Hacer un Diagnóstico
              </Link>
            </>
          ) : (
            <Link
              to="/login"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background shadow-[0_10px_40px_-10px_oklch(0.65_0.19_265/0.6)] transition-all hover:translate-y-[-1px] hover:opacity-95"
            >
              Iniciar Sesión para Empezar
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          )}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {loading ? (
            "Cargando estado de sesión..."
          ) : session ? (
            <span className="text-emerald-400 font-medium">
              Sesión activa como {session.user?.email}
            </span>
          ) : (
            "Inicia sesión de forma rápida para guardar y ver tus resultados"
          )}
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: MessageSquare,
      title: "Cuenta tu problema",
      desc: "Descríbelo con tus propias palabras. Sin formularios largos ni jerga técnica.",
    },
    {
      icon: Sparkles,
      title: "Recibe un diagnóstico IA",
      desc: "La IA analiza tu caso y te devuelve causas, prioridades y una hoja de ruta.",
    },
    {
      icon: Rocket,
      title: "Obtén tu solución",
      desc: "Activa un chatbot gratuito o solicita una solución a medida con un Builder.",
    },
  ];
  return (
    <section id="como-funciona" className="border-b border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeader eyebrow="Cómo funciona" title="Tres pasos. Cero fricción." />
        <ol className="mt-14 grid gap-4 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="group relative rounded-2xl border border-border/70 bg-card/40 p-6 transition-colors hover:border-border"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-border/70 bg-background">
                  <s.icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="text-xs font-mono text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-base font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </li>
          ))}
        </ol>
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

function Builders({ session, loading }: AuthProps) {
  return (
    <section id="builders" className="border-b border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid items-center gap-10 rounded-3xl border border-border/70 bg-card/40 p-8 sm:p-12 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-3 py-1 text-xs text-muted-foreground">
              <Hammer className="h-3.5 w-3.5" aria-hidden />
              Comunidad Builders
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
              ¿Sabes construir soluciones? Únete como Builder.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Los Builders son creadores independientes que resuelven solicitudes personalizadas de
              empresas. Tú eliges qué proyectos tomar y trabajas con casos reales.
            </p>
          </div>
          <Link
            to="/builders"
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-full border border-border bg-transparent px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary md:self-auto"
          >
            Quiero ser Builder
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
          © {new Date().getFullYear()} Hi COWORKER. Hecho para MYPES.
        </p>
        <nav className="flex items-center gap-6 text-xs text-muted-foreground">
          <a href="#como-funciona" className="hover:text-foreground">
            Cómo funciona
          </a>
          <a href="#ejemplos" className="hover:text-foreground">
            Ejemplos
          </a>
          <a href="#builders" className="hover:text-foreground">
            Builders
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
