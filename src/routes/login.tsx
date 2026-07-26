import { createFileRoute, Link } from "@tanstack/react-router";
import React, { type FormEvent, useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";

/**
 * Resolves the correct post-login destination for a user.
 *
 * - admin   → /admin
 * - builder → /builder/dashboard
 * - empresa / mype (no profile yet) con diagnóstico completado → /dashboard
 * - empresa / mype (no profile yet) sin diagnóstico completado → /diagnostico
 *
 * Falls back to /diagnostico on any error so empresa users are never stuck.
 */
async function resolveRoleDashboard(userId: string): Promise<string> {
  try {
    const { data: profile } = await supabase
      .from("perfiles")
      .select("rol")
      .eq("id", userId)
      .maybeSingle();

    const rol = profile?.rol ?? "empresa";
    if (rol === "admin") return "/admin";
    if (rol === "builder") return "/builder/dashboard";

    // For empresa / mype roles: check if the user already has a completed diagnostic
    const { data: diagnostico } = await supabase
      .from("problemas")
      .select("id")
      .eq("empresa_id", userId)
      .in("estado", ["completado", "publicado"])
      .limit(1)
      .maybeSingle();

    return diagnostico ? "/dashboard" : "/diagnostico";
  } catch {
    // On any error, send to diagnostico so empresa users always onboard correctly
    return "/diagnostico";
  }
}

interface LoginSearch {
  role?: string;
  redirect?: string;
}

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    role: typeof search.role === "string" ? search.role : undefined,
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Iniciar sesión — Hi COWORKER" },
      { name: "description", content: "Accede a tu cuenta de Hi COWORKER." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const search = Route.useSearch();
  const isBuilderRole = search.role === "builder";
  // `explicitRedirect` is set by deep-link callers (e.g. builder flow).
  // When absent, we resolve the correct dashboard from the DB after login.
  const explicitRedirect = search.redirect;
  const fallbackRedirectUrl =
    explicitRedirect || (isBuilderRole ? "/builder/onboarding" : "/dashboard");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted && data.session?.user) {
          // If landing on /login while already authenticated, resolve role
          // and send to the right dashboard.
          const dest = explicitRedirect
            ? explicitRedirect
            : await resolveRoleDashboard(data.session.user.id);
          if (mounted) window.location.assign(dest);
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, [explicitRedirect]);

  async function handleSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await supabase.auth.signInWithPassword({ email, password });
      if (res.error) {
        if (res.error.code === "email_not_confirmed") {
          setMessage(
            "Tu cuenta todavía no está confirmada. Revisa tu correo o solicita un nuevo enlace de acceso.",
          );
        } else if (res.error.message.includes("Invalid login credentials")) {
          console.warn("[Login] Invalid credentials - please check your email and password");
          setMessage("Credenciales inválidas. Por favor verifica tu correo y contraseña.");
        } else {
          setMessage(res.error.message);
        }
      } else if (res.data.session?.user) {
        const dest = explicitRedirect
          ? explicitRedirect
          : await resolveRoleDashboard(res.data.session.user.id);
        window.location.assign(dest);
      } else {
        setMessage("Revisa tu correo para confirmar el acceso.");
      }
    } catch (err) {
      setMessage((err as Error)?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Validate password match
    if (password !== confirmPassword) {
      setMessage("Las contraseñas no coinciden. Por favor verifica.");
      setLoading(false);
      return;
    }

    // Validate password strength
    if (password.length < 6) {
      setMessage("La contraseña debe tener al menos 6 caracteres.");
      setLoading(false);
      return;
    }

    try {
      const res = await supabase.auth.signUp({
        email,
        password,
      });
      if (res.error) {
        setMessage(res.error.message || "Error al crear la cuenta. Por favor intenta nuevamente.");
      } else if (res.data.session?.user) {
        const dest = explicitRedirect
          ? explicitRedirect
          : await resolveRoleDashboard(res.data.session.user.id);
        window.location.assign(dest);
      } else {
        // Direct auto-login if session was not attached in signUp response
        const loginRes = await supabase.auth.signInWithPassword({ email, password });
        if (loginRes.error) {
          setMessage(loginRes.error.message || "Cuenta creada, pero ocurrió un error al ingresar.");
        } else if (loginRes.data.session?.user) {
          const dest = explicitRedirect
            ? explicitRedirect
            : await resolveRoleDashboard(loginRes.data.session.user.id);
          window.location.assign(dest);
        }
      }
    } catch (err) {
      setMessage((err as Error)?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleRecover(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      // Use OTP/magic link for recovery — supported across Supabase v2
      const res = await supabase.auth.signInWithOtp({ email });
      if (res?.error) setMessage(res.error.message);
      else setMessage("Revisa tu correo para recuperar el acceso.");
    } catch (err) {
      setMessage((err as Error)?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2" aria-label="Hi COWORKER — Inicio">
            <Logo size={28} priority className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>
        </div>
      </header>

      <main className="flex min-h-[70vh] items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card/40 p-8 shadow-xs">
          <h1 className="text-2xl font-semibold">Inicia sesión o regístrate</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Accede a tu cuenta de Hi COWORKER para continuar.
          </p>

          {/* Primary Action: Official Google GIS Auth */}
          <div className="mt-6">
            <GoogleAuthButton
              redirectUrl={fallbackRedirectUrl}
              role={isBuilderRole ? "builder" : "mype"}
              onError={(err) => setMessage(err)}
            />
          </div>

          {/* Visual Separator */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/60" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2.5 text-muted-foreground font-medium">
                o continuar con
              </span>
            </div>
          </div>

          {/* Secondary Option: Email & Password */}
          <form className="grid gap-3" onSubmit={showPasswordFields ? handleSignUp : handleSignIn}>
            <label className="text-sm">
              <span className="sr-only">Correo electrónico</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tunombre@empresa.com"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                aria-label="Correo electrónico"
              />
            </label>

            <label className="text-sm">
              <span className="sr-only">Contraseña</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                aria-label="Contraseña"
              />
            </label>

            {showPasswordFields && (
              <label className="text-sm">
                <span className="sr-only">Confirmar contraseña</span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirmar contraseña"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                  aria-label="Confirmar contraseña"
                />
              </label>
            )}

            <div className="flex items-center justify-between gap-4 mt-1">
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90 cursor-pointer"
                disabled={loading}
              >
                {loading ? "Procesando…" : showPasswordFields ? "Crear cuenta" : "Iniciar sesión"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowPasswordFields(!showPasswordFields);
                  setMessage(null);
                }}
                className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-transparent px-4 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                disabled={loading}
              >
                {showPasswordFields ? "Volver a login" : "Crear cuenta"}
              </button>
            </div>

            {!showPasswordFields && (
              <div className="mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleRecover}
                  className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  disabled={loading}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}
          </form>

          {message ? (
            <p className="mt-4 text-sm text-center text-muted-foreground" role="alert">
              {message}
            </p>
          ) : null}

          {/* Subtext required by prompt */}
          <p className="mt-6 text-center text-xs text-muted-foreground leading-relaxed">
            Al continuar aceptas nuestros{" "}
            <a href="#" className="underline hover:text-foreground transition-colors">
              Términos
            </a>{" "}
            y{" "}
            <a href="#" className="underline hover:text-foreground transition-colors">
              Política de Privacidad
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
