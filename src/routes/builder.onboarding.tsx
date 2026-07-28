import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";
import { supabase } from "@/integrations/supabase/client";
import { Bot, Clock, Lock, Trophy, ArrowRight, LogOut, User, Building2 } from "lucide-react";

export const Route = createFileRoute("/builder/onboarding")({
  head: () => ({
    meta: [
      { title: "Postulación de Experto — Hi COWORKER" },
      {
        name: "description",
        content:
          "Evaluación rápida asistida por IA para ingresar a la red de expertos de Hi COWORKER.",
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
    return <GlobalLoadingScreen fullScreen />;
  }

  const cards = [
    {
      icon: Bot,
      title: "Evaluación con IA",
      description: "IA analiza tus habilidades.",
    },
    {
      icon: Clock,
      title: "5 minutos",
      description: "Proceso rápido.",
    },
    {
      icon: Lock,
      title: "Confidencial",
      description: "Tus datos están protegidos.",
    },
    {
      icon: Trophy,
      title: "Resultado",
      description: "Obtén tu evaluación al finalizar.",
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-white selection:text-black">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={24} priority className="h-6 w-6" />
            <span className="text-sm font-semibold tracking-tight text-white">Hi COWORKER</span>
          </Link>

          <div className="flex items-center gap-3">
            {session && (
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
                <User className="h-3.5 w-3.5 text-zinc-300" />
                <span className="max-w-[160px] truncate font-medium text-zinc-200">
                  {userEmail}
                </span>
              </div>
            )}

            <button
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-transparent px-3 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container - High Contrast, Minimalist & Focused Conversion */}
      <main className="flex-1 flex flex-col justify-center items-center py-12 sm:py-20 px-6 max-w-4xl mx-auto w-full">
        {/* Header Title & Single Short Line */}
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Postulación de Experto
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-zinc-400 font-normal leading-relaxed">
            Completa la evaluación técnica asistida por IA para ingresar a la red.
          </p>
        </div>

        {/* 4 Minimalist Silhouette Cards */}
        <div className="mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center p-5 sm:p-6 rounded-2xl border border-white/10 bg-transparent transition-all duration-300 hover:border-white/25 hover:bg-white/[0.03]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-transparent border border-white/10 text-white mb-3">
                  <Icon className="h-5 w-5 stroke-[1.75]" />
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 leading-snug">{card.description}</p>
              </div>
            );
          })}
        </div>

        {/* Prominent Centered CTA Button */}
        <div className="mt-12 sm:mt-16 w-full flex flex-col items-center">
          <Link
            to="/builder/dashboard"
            className="group relative inline-flex h-14 sm:h-16 w-full sm:w-auto min-w-[280px] sm:min-w-[340px] items-center justify-center gap-3 rounded-full bg-white px-10 text-base sm:text-lg font-bold text-black shadow-[0_0_50px_rgba(255,255,255,0.22)] transition-all duration-300 hover:bg-zinc-100 hover:scale-[1.03] hover:shadow-[0_0_65px_rgba(255,255,255,0.38)] active:scale-[0.98] cursor-pointer"
          >
            <span>Comenzar postulación</span>
            <ArrowRight className="h-5 w-5 text-black transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        <div className="mx-auto flex max-w-4xl flex-col sm:flex-row items-center justify-between gap-3 px-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-zinc-500" />
            <span>Hi COWORKER — Red de Expertos</span>
          </div>
          <Link to="/" className="hover:text-zinc-300 transition-colors">
            Página principal
          </Link>
        </div>
      </footer>
    </div>
  );
}
