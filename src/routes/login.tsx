import { createFileRoute, Link } from "@tanstack/react-router";
import { FormEvent, useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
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
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (mounted && data.session) {
          window.location.assign("/dashboard");
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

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
        } else {
          setMessage(res.error.message);
        }
      } else if (res.data.session) {
        const userId = res.data.user?.id ?? res.data.session.user?.id;
        if (!userId) {
          setMessage("No se pudo determinar el usuario después del inicio de sesión.");
          return;
        }

        const { data: perfil, error: perfilError } = await supabase
          .from("perfiles")
          .select("*")
          .eq("id", userId)
          .single();

        console.log("PERFIL:", perfil, perfilError);

        if (perfilError) {
          console.warn(
            "Error al cargar perfil o esquema, continuando acceso:",
            perfilError.message,
          );
          // Intentamos crear el perfil como fallback si la tabla existe
          try {
            await supabase.from("perfiles").insert({
              id: userId,
              nombre_completo:
                res.data.user?.user_metadata?.nombre_completo || res.data.user?.email || "Usuario",
            });
          } catch (insertErr) {
            console.warn(
              "No se pudo autosembrar el perfil (probablemente la tabla o esquema aún no existen):",
              insertErr,
            );
          }
        } else if (!perfil) {
          console.log("No se encontró el perfil asociado, autosembrando...");
          try {
            await supabase.from("perfiles").insert({
              id: userId,
              nombre_completo:
                res.data.user?.user_metadata?.nombre_completo || res.data.user?.email || "Usuario",
            });
          } catch (insertErr) {
            console.warn("No se pudo autosembrar el perfil:", insertErr);
          }
        }

        window.location.assign("/diagnostico");
      } else {
        setMessage("Revisa tu correo para confirmar el acceso.");
      }
    } catch (err) {
      setMessage((err as Error)?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await supabase.auth.signUp({ email, password });
      if (res.error) {
        setMessage(res.error.message);
      } else {
        setMessage("Cuenta creada. Revisa tu correo para confirmar.");
      }
    } catch (err) {
      setMessage((err as Error)?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleRecover(e: React.FormEvent) {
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
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2" aria-label="Hi COWORKER — Inicio">
            <Logo size={28} priority className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>
        </div>
      </header>

      <main className="flex min-h-[70vh] items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card/40 p-8">
          <h1 className="text-2xl font-semibold">Inicia sesión</h1>
          <p className="mt-2 text-sm text-muted-foreground">Accede a tu cuenta para continuar.</p>

          <form className="mt-6 grid gap-3" onSubmit={handleSignIn}>
            <label className="text-sm">
              <span className="sr-only">Correo electrónico</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tunombre@empresa.com"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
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
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                aria-label="Contraseña"
              />
            </label>

            <div className="flex items-center justify-between gap-4">
              <button
                type="submit"
                className="inline-flex h-10 items-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90"
                disabled={loading}
              >
                {loading ? "Procesando…" : "Iniciar sesión"}
              </button>

              <button
                type="button"
                onClick={handleSignUp}
                className="inline-flex h-10 items-center rounded-full border border-border bg-transparent px-4 text-sm font-medium text-foreground"
                disabled={loading}
              >
                Crear cuenta
              </button>
            </div>

            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={handleRecover}
                className="text-sm text-muted-foreground hover:text-foreground"
                disabled={loading}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          </form>

          {message ? (
            <p className="mt-4 text-sm text-center text-muted-foreground" role="alert">
              {message}
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
