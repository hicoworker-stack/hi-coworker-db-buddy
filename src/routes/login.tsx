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

interface CountryCodeOption {
  code: string;
  country: string;
  flag: string;
  digitsMin: number;
  digitsMax: number;
}

const COUNTRY_CODES: CountryCodeOption[] = [
  { code: "+51", country: "Perú", flag: "🇵🇪", digitsMin: 9, digitsMax: 9 },
  { code: "+56", country: "Chile", flag: "🇨🇱", digitsMin: 9, digitsMax: 9 },
  { code: "+34", country: "España", flag: "🇪🇸", digitsMin: 9, digitsMax: 9 },
  { code: "+52", country: "México", flag: "🇲🇽", digitsMin: 10, digitsMax: 10 },
  { code: "+57", country: "Colombia", flag: "🇨🇴", digitsMin: 10, digitsMax: 10 },
  { code: "+54", country: "Argentina", flag: "🇦🇷", digitsMin: 10, digitsMax: 11 },
  { code: "+1", country: "Estados Unidos / Canadá", flag: "🇺🇸", digitsMin: 10, digitsMax: 10 },
  { code: "+593", country: "Ecuador", flag: "🇪🇨", digitsMin: 9, digitsMax: 9 },
  { code: "+502", country: "Guatemala", flag: "🇬🇹", digitsMin: 8, digitsMax: 8 },
  { code: "+506", country: "Costa Rica", flag: "🇨🇷", digitsMin: 8, digitsMax: 8 },
  { code: "+507", country: "Panamá", flag: "🇵🇦", digitsMin: 8, digitsMax: 8 },
  { code: "+598", country: "Uruguay", flag: "🇺🇾", digitsMin: 8, digitsMax: 8 },
  { code: "+591", country: "Bolivia", flag: "🇧🇴", digitsMin: 8, digitsMax: 8 },
  { code: "+58", country: "Venezuela", flag: "🇻🇪", digitsMin: 10, digitsMax: 10 },
  { code: "+55", country: "Brasil", flag: "🇧🇷", digitsMin: 10, digitsMax: 11 },
];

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
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeOption>(COUNTRY_CODES[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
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

  function validateAndGetE164Phone(): { valid: boolean; phoneE164?: string; error?: string } {
    let cleanDigits = phoneNumber.replace(/\D/g, "");
    if (!cleanDigits) {
      return {
        valid: false,
        error: "El número de teléfono es obligatorio para crear tu cuenta.",
      };
    }

    // Strip leading zero if user typed e.g. 0987654321
    if (cleanDigits.startsWith("0") && cleanDigits.length > selectedCountry.digitsMin) {
      cleanDigits = cleanDigits.substring(1);
    }

    if (
      cleanDigits.length < selectedCountry.digitsMin ||
      cleanDigits.length > selectedCountry.digitsMax
    ) {
      if (selectedCountry.digitsMin === selectedCountry.digitsMax) {
        return {
          valid: false,
          error: `El número de teléfono para ${selectedCountry.country} (${selectedCountry.flag}) debe tener exactamente ${selectedCountry.digitsMin} dígitos.`,
        };
      }
      return {
        valid: false,
        error: `El número de teléfono para ${selectedCountry.country} (${selectedCountry.flag}) debe tener entre ${selectedCountry.digitsMin} y ${selectedCountry.digitsMax} dígitos.`,
      };
    }

    const phoneE164 = `${selectedCountry.code}${cleanDigits}`;
    return { valid: true, phoneE164 };
  }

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

    // 1. Validate phone number first
    const phoneCheck = validateAndGetE164Phone();
    if (!phoneCheck.valid || !phoneCheck.phoneE164) {
      setMessage(phoneCheck.error || "Número de teléfono inválido.");
      setLoading(false);
      return;
    }

    const fullPhone = phoneCheck.phoneE164;

    // 2. Validate password match
    if (password !== confirmPassword) {
      setMessage("Las contraseñas no coinciden. Por favor verifica.");
      setLoading(false);
      return;
    }

    // 3. Validate password strength
    if (password.length < 6) {
      setMessage("La contraseña debe tener al menos 6 caracteres.");
      setLoading(false);
      return;
    }

    try {
      const roleToAssign = isBuilderRole ? "builder" : "empresa";
      const userFullName = email.split("@")[0] || "Usuario";

      const res = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            telefono: fullPhone,
            phone: fullPhone,
            nombre_completo: userFullName,
            pais: selectedCountry.country,
          },
        },
      });

      if (res.error) {
        setMessage(res.error.message || "Error al crear la cuenta. Por favor intenta nuevamente.");
      } else {
        const userId = res.data?.session?.user?.id || res.data?.user?.id;

        if (userId) {
          // Persist user profile directly into perfiles table in Supabase
          try {
            await supabase.from("perfiles").upsert(
              {
                id: userId,
                nombre_completo: userFullName,
                telefono: fullPhone,
                pais: selectedCountry.country,
                rol: roleToAssign,
                actualizado_en: new Date().toISOString(),
              },
              { onConflict: "id" },
            );
          } catch (pe) {
            console.warn("[Login] Could not upsert perfiles on signUp:", pe);
          }
        }

        if (res.data.session?.user) {
          const dest = explicitRedirect
            ? explicitRedirect
            : await resolveRoleDashboard(res.data.session.user.id);
          window.location.assign(dest);
        } else {
          // Direct auto-login if session was not attached in signUp response
          const loginRes = await supabase.auth.signInWithPassword({ email, password });
          if (loginRes.error) {
            setMessage(
              loginRes.error.message || "Cuenta creada, pero ocurrió un error al ingresar.",
            );
          } else if (loginRes.data.session?.user) {
            const loginUserId = loginRes.data.session.user.id;
            try {
              await supabase.from("perfiles").upsert(
                {
                  id: loginUserId,
                  nombre_completo: userFullName,
                  telefono: fullPhone,
                  pais: selectedCountry.country,
                  rol: roleToAssign,
                  actualizado_en: new Date().toISOString(),
                },
                { onConflict: "id" },
              );
            } catch {
              // ignore
            }

            const dest = explicitRedirect
              ? explicitRedirect
              : await resolveRoleDashboard(loginUserId);
            window.location.assign(dest);
          }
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
            <span className="font-display text-sm font-semibold tracking-[-0.02em]">
              Hi COWORKER
            </span>
          </Link>
        </div>
      </header>

      <main className="flex min-h-[70vh] items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card/40 p-8 shadow-xs">
          <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">
            Inicia sesión o regístrate
          </h1>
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
              <>
                <div className="space-y-1 my-0.5">
                  <label className="text-xs font-medium text-foreground flex items-center justify-between">
                    <span>
                      Número de teléfono <span className="text-destructive">*</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Formato E.164
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedCountry.code}
                      onChange={(e) => {
                        const found = COUNTRY_CODES.find((c) => c.code === e.target.value);
                        if (found) setSelectedCountry(found);
                      }}
                      className="rounded-md border border-input bg-background px-2.5 py-2 text-xs font-medium text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary cursor-pointer shrink-0 max-w-[130px]"
                      aria-label="Código de país"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code + c.country} value={c.code}>
                          {c.flag} {c.code} ({c.country})
                        </option>
                      ))}
                    </select>

                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder={`Ej: ${
                        selectedCountry.digitsMin === 9 ? "987654321" : "5512345678"
                      }`}
                      className="flex-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
                      aria-label="Número de teléfono"
                    />
                  </div>
                  {phoneNumber.trim().length > 0 && (
                    <p className="text-[11px] text-muted-foreground">
                      Guardado como:{" "}
                      <span className="font-mono text-foreground font-semibold">
                        {selectedCountry.code}
                        {phoneNumber.replace(/\D/g, "")}
                      </span>
                    </p>
                  )}
                </div>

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
              </>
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
