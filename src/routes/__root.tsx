import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SplashScreen } from "@/components/SplashScreen";
import { DynamicBackground } from "@/components/DynamicBackground";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";

/**
 * Reads the user's role from `perfiles` and returns the right post-login destination.
 * - admin   → /admin
 * - builder → /builder/dashboard
 * - empresa / mype con diagnóstico completado → /dashboard
 * - empresa / mype sin diagnóstico completado → /diagnostico
 */
async function resolveRoleDashboard(userId: string): Promise<string> {
  try {
    const { supabase: sb } = await import("@/integrations/supabase/client");
    const { data: profile } = await sb
      .from("perfiles")
      .select("rol")
      .eq("id", userId)
      .maybeSingle();
    const rol = profile?.rol ?? "empresa";
    if (rol === "admin") return "/admin";
    if (rol === "builder") return "/builder/dashboard";

    const { data: diagnostico } = await sb
      .from("problemas")
      .select("id")
      .eq("empresa_id", userId)
      .in("estado", ["completado", "publicado"])
      .limit(1)
      .maybeSingle();

    return diagnostico ? "/dashboard" : "/diagnostico";
  } catch {
    return "/diagnostico";
  }
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold tracking-[-0.02em] text-foreground">404</h1>
        <h2 className="font-display mt-4 text-xl font-semibold tracking-[-0.02em] text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => {
    const title = "Hi COWORKER";
    const description =
      "Plataforma que transforma problemas reales de pequeñas empresas en soluciones tecnológicas mediante Inteligencia Artificial y una comunidad de Expertos.";
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title },
        { name: "description", content: description },
        { name: "author", content: "Hi COWORKER" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Hi COWORKER" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&family=Space+Grotesk:wght@600;700&display=swap",
        },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", type: "image/svg+xml", href: "/logo.svg" },
        { rel: "apple-touch-icon", href: "/logo.svg" },
        { rel: "mask-icon", href: "/logo.svg" },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  pendingComponent: GlobalLoadingScreen,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="bg-background text-foreground antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const isPending = useRouterState({ select: (s) => s.status === "pending" });
  const [showSplash, setShowSplash] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("hicoworker_theme");
      if (savedTheme === "light") {
        document.documentElement.classList.remove("dark");
      } else {
        document.documentElement.classList.add("dark");
      }
      // Show splash screen only on first entry per browser session
      if (!sessionStorage.getItem("hicoworker_splash_shown")) {
        setShowSplash(true);
      }
    }
  }, []);

  // Listen for Supabase auth state changes (handles Google OAuth callback redirect)
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event: string, session: { user?: { id: string } } | null) => {
        if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session?.user) {
          // After Google OAuth the browser lands back here; redirect to the
          // correct role-based dashboard unless already on a protected page.
          const publicPaths = ["/", "/login", "/builders"];
          const currentPath = typeof window !== "undefined" ? window.location.pathname : "/";
          if (publicPaths.some((p) => currentPath === p || currentPath.startsWith("/login"))) {
            const params = new URLSearchParams(
              typeof window !== "undefined" ? window.location.search : "",
            );
            const explicitRedirect = params.get("redirect");
            const dest = explicitRedirect
              ? explicitRedirect
              : await resolveRoleDashboard(session.user.id);
            window.location.assign(dest);
          }
        }
      },
    );
    return () => subscription.unsubscribe();
  }, []);

  const handleSplashComplete = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("hicoworker_splash_shown", "true");
    }
    setShowSplash(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      {/* Dynamic nodes dark background */}
      <DynamicBackground />

      {/* Entry Splash Screen */}
      {mounted && showSplash && (
        <SplashScreen onComplete={handleSplashComplete} maxDurationMs={1800} />
      )}

      {/* Global Router Loading Overlay when route loaders or server transitions are pending */}
      <AnimatePresence mode="wait">
        {mounted && isPending && !showSplash && (
          <GlobalLoadingScreen key="global-loading-overlay" fullScreen />
        )}
      </AnimatePresence>

      {/* Smooth page transition between routes (180-250ms duration) */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: "easeInOut" }}
          className="min-h-screen w-full relative z-10"
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </QueryClientProvider>
  );
}
