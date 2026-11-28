import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  FileCheck2,
  Code2,
  CheckCircle,
  Users,
  Zap,
  Lock,
  ChevronRight,
  Send,
  HelpCircle,
} from "lucide-react";

export const Route = createFileRoute("/builders")({
  head: () => ({
    meta: [
      { title: "Comunidad de Builders — Hi COWORKER" },
      {
        name: "description",
        content:
          "Únete a la red inteligente de talentos de IA y software. No somos un marketplace: evaluamos tu perfil con IA y te conectamos con proyectos reales.",
      },
    ],
  }),
  component: BuildersLandingPage,
});

function BuildersLandingPage() {
  const [session, setSession] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }: { data: { session: unknown } }) => {
      setSession(Boolean(data.session));
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-foreground selection:text-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-6 w-auto" />
            <span className="ml-2 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
              Builders Network
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
            >
              Volver a Hi COWORKER
            </Link>

            {session ? (
              <Link
                to="/builder/onboarding"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                Onboarding Experto
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                search={{ role: "builder", redirect: "/builder/onboarding" }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
              >
                Iniciar Sesión / Registro
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/60 py-20 md:py-28">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-60 pointer-events-none" />
          <div className="mx-auto max-w-5xl px-6 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground mb-6 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span>Sistema de Selección Inteligente Asistido por IA</span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-[-0.02em] sm:text-5xl md:text-6xl max-w-3xl mx-auto leading-tight">
              No es un Marketplace. Es la Red Elite de Builders en IA.
            </h1>

            <p className="mt-6 text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed sm:text-lg">
              Evaluamos tu perfil técnico, CV y portafolio con Inteligencia Artificial. Si eres
              aprobado, resolverás necesidades reales de pequeñas empresas con el respaldo de Hi
              COWORKER.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                to={session ? "/builder/onboarding" : "/login"}
                search={session ? undefined : { role: "builder", redirect: "/builder/onboarding" }}
                className="font-sans inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-medium text-background shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Quiero ser Builder
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#como-funciona"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                ¿Cómo funciona la selección?
              </a>
            </div>

            {/* Micro Badges */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>Evaluación objetiva con Gemini IA</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-blue-500" />
                <span>Validación previa del Administrador</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-purple-500" />
                <span>Proyectos calificados y verificados</span>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="como-funciona" className="py-20 border-b border-border/60 bg-muted/20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                Flujo Completo de Selección
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Un proceso riguroso y transparente diseñado para destacar tu verdadero potencial
                técnico y estratégico.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Step 1 */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs relative">
                <span className="absolute -top-3 left-6 inline-block rounded-full bg-foreground px-3 py-0.5 text-[10px] font-bold text-background">
                  Paso 01
                </span>
                <div className="mt-2 h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base">Registro Exclusivo Builder</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Crea tu cuenta de Builder para acceder al entorno especializado de postulación.
                </p>
              </div>

              {/* Step 2 */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs relative">
                <span className="absolute -top-3 left-6 inline-block rounded-full bg-foreground px-3 py-0.5 text-[10px] font-bold text-background">
                  Paso 02
                </span>
                <div className="mt-2 h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Code2 className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base">Perfil y Portafolio</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Completa tu experiencia profesional, enlaces a GitHub, LinkedIn y tu portafolio o
                  proyectos destacados.
                </p>
              </div>

              {/* Step 3 */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs relative">
                <span className="absolute -top-3 left-6 inline-block rounded-full bg-foreground px-3 py-0.5 text-[10px] font-bold text-background">
                  Paso 03
                </span>
                <div className="mt-2 h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base">Subir CV (PDF / Texto)</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Adjunta tu currículum o resumen ejecutivo en formato PDF para que nuestro
                  analizador extraiga tu trayectoria.
                </p>
              </div>

              {/* Step 4 */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs relative">
                <span className="absolute -top-3 left-6 inline-block rounded-full bg-foreground px-3 py-0.5 text-[10px] font-bold text-background">
                  Paso 04
                </span>
                <div className="mt-2 h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <HelpCircle className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base">Test Inteligente (7 Preguntas)</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Responde 7 preguntas clave sobre arquitectura de IA, resolución de problemas de
                  negocio y resiliencia.
                </p>
              </div>

              {/* Step 5 */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs relative">
                <span className="absolute -top-3 left-6 inline-block rounded-full bg-foreground px-3 py-0.5 text-[10px] font-bold text-background">
                  Paso 05
                </span>
                <div className="mt-2 h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-4">
                  <BrainCircuit className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base">Análisis Automatizado por Gemini IA</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  La IA analiza tu CV, proyectos y respuestas para generar un informe estructurado
                  con puntaje de 0 a 100.
                </p>
              </div>

              {/* Step 6 */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs relative">
                <span className="absolute -top-3 left-6 inline-block rounded-full bg-foreground px-3 py-0.5 text-[10px] font-bold text-background">
                  Paso 06
                </span>
                <div className="mt-2 h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-base">Revisión y Aprobación Admin</h3>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  Tu perfil queda en estado &quot;PENDIENTE DE REVISIÓN&quot; con el informe
                  recibido por el Administrador para su aprobación final.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-20 bg-background">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <div className="rounded-3xl border border-border bg-card/60 p-8 sm:p-12 shadow-sm">
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                ¿Listo para demostrar tus capacidades como Builder?
              </h2>
              <p className="mt-3 text-sm text-muted-foreground max-w-xl mx-auto">
                Completa tu postulación en minutos y obtén tu evaluación asistida por IA.
              </p>
              <div className="mt-8">
                <Link
                  to={session ? "/builder/onboarding" : "/login"}
                  search={
                    session ? undefined : { role: "builder", redirect: "/builder/onboarding" }
                  }
                  className="font-sans inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-8 text-sm font-medium text-background shadow-md transition-all hover:opacity-95"
                >
                  Empezar Postulación
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8 bg-card/30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-muted-foreground">
          <span>© Hi COWORKER — Red de Selección de Talentos en IA</span>
          <Link to="/" className="hover:text-foreground transition-colors">
            Inicio Hi COWORKER
          </Link>
        </div>
      </footer>
    </div>
  );
}
