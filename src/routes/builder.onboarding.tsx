import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";
import { supabase } from "@/integrations/supabase/client";
import {
  Sparkles,
  ArrowRight,
  Workflow,
  Cpu,
  BrainCircuit,
  Rocket,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  User,
  Building2,
} from "lucide-react";

export const Route = createFileRoute("/builder/onboarding")({
  head: () => ({
    meta: [
      { title: "Bienvenido Experto — Hi COWORKER" },
      {
        name: "description",
        content:
          "Conoce cómo funciona la red de expertos de Hi COWORKER y comienza tu proceso de postulación.",
      },
    ],
  }),
  component: ExpertOnboardingPage,
});

function ExpertOnboardingPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (isMounted) {
          let activeSession = data?.session;

          if (!activeSession) {
            const mockSaved = localStorage.getItem("sb-mock-session");
            if (mockSaved && mockSaved !== "none") {
              try {
                const parsed = JSON.parse(mockSaved);
                if (parsed?.user) {
                  activeSession = parsed;
                }
              } catch (e) {
                // ignore
              }
            }
          }

          if (!activeSession) {
            // Redirect to login with builder role and redirect query param
            navigate({
              to: "/login",
              search: { role: "builder", redirect: "/builder/onboarding" },
            });
            return;
          }
          setSession(Boolean(activeSession));
          setUserEmail((activeSession as { user?: { email?: string } })?.user?.email || "Experto");
        }
      } catch (e) {
        console.warn("[ExpertOnboarding] Auth check error:", e);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("sb-mock-session");
    window.location.assign("/login");
  };

  if (loading) {
    return <GlobalLoadingScreen fullScreen text="Cargando onboarding de experto..." />;
  }

  const cards = [
    {
      id: "como-funciona",
      number: "01",
      icon: Workflow,
      title: "Cómo funciona Hi COWORKER",
      badge: "Modelo Exclusivo",
      description:
        "Conectamos las necesidades de digitalización de pequeñas empresas con expertos independientes. No competirás en subastas de precios: te asignamos proyectos según tu perfil validado y capacidades reales.",
    },
    {
      id: "tipo-proyectos",
      number: "02",
      icon: Cpu,
      title: "Qué tipo de proyectos realizarás",
      badge: "IA & Software",
      description:
        "Construirás agentes de IA inteligentes (Gemini API), automatizaciones de flujos con n8n/Make, integraciones de software personalizadas, chatbots para ventas y herramientas de productividad.",
    },
    {
      id: "evaluacion",
      number: "03",
      icon: BrainCircuit,
      title: "Cómo será tu evaluación",
      badge: "Evaluación con IA",
      description:
        "Un proceso ágil y objetivo en 2 pasos: registro de tu perfil técnico y CV, seguido de un test inteligente asistido por IA que analiza tu resolución de problemas de negocio y resiliencia.",
    },
    {
      id: "crecimiento",
      number: "04",
      icon: Rocket,
      title: "Aprendizaje y crecimiento continuo",
      badge: "Comunidad Elite",
      description:
        "Accederás a desafíos con clientes reales, retroalimentación sobre tu desempeño, construcción de portafolio certificado y la oportunidad de escalar tu reputación en la red.",
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-foreground selection:text-background">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <Logo size={26} priority className="h-6.5 w-6.5" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
            <span className="hidden sm:inline-block ml-2 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
              Onboarding Experto
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {session && (
              <div className="hidden md:flex items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3 py-1 text-xs text-muted-foreground">
                <User className="h-3.5 w-3.5 text-primary" />
                <span className="max-w-[150px] truncate font-medium text-foreground">
                  {userEmail}
                </span>
              </div>
            )}

            <button
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-transparent px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Welcome Container */}
      <main className="flex-1 py-12 sm:py-16 px-6">
        <div className="mx-auto max-w-5xl">
          {/* Hero Section Header */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground mb-6 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span>Paso 1 de 2 — Inducción para Expertos</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl leading-tight">
              Bienvenido a la Red de Expertos
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Antes de comenzar tu postulación, conoce cómo conectamos tu talento con empresas que
              buscan soluciones reales en IA y automatización.
            </p>
          </div>

          {/* 4 Informative Cards Grid */}
          <div className="mt-12 sm:mt-16 grid gap-6 sm:grid-cols-2">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="group relative flex flex-col justify-between rounded-2xl border border-border/80 bg-card/50 p-6 sm:p-8 transition-all duration-300 hover:border-foreground/25 hover:bg-card/80 hover:shadow-xl hover:shadow-black/10"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border/80 bg-background/80 text-foreground shadow-xs group-hover:border-foreground/30 transition-colors">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <span className="rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-[11px] font-semibold text-muted-foreground tracking-wide">
                        {card.badge}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                      {card.title}
                    </h2>

                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 pt-4 border-t border-border/40 text-xs text-muted-foreground/80">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>Transparencia y estándar Hi COWORKER</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Single CTA Banner */}
          <div className="mt-14 text-center">
            <div className="rounded-3xl border border-border/80 bg-card/60 p-8 sm:p-12 shadow-sm relative overflow-hidden">
              <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
                <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <h3 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
                  ¿Listo para comenzar tu evaluación?
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  Completa tu perfil, adjunta tu experiencia y responde el test inteligente. Tu
                  postulación tomará aproximadamente 5 minutos.
                </p>

                <div className="mt-8 w-full sm:w-auto">
                  <Link
                    to="/builder/dashboard"
                    className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-bold text-black shadow-lg transition-all duration-200 hover:bg-zinc-100 hover:shadow-xl active:scale-[0.98] cursor-pointer"
                  >
                    <span>Comenzar postulación</span>
                    <ArrowRight className="h-4 w-4 text-black transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8 bg-card/20">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            <span>Hi COWORKER — Red de Expertos en IA y Software</span>
          </div>
          <Link to="/" className="hover:text-foreground transition-colors">
            Volver a la Página Principal
          </Link>
        </div>
      </footer>
    </div>
  );
}
