import { useCallback, useEffect, useRef, useState } from "react";
import { verifyGoogleIdTokenFn } from "@/lib/server-fns";
import { supabase } from "@/integrations/supabase/client";

export interface UserSessionData {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
    provider?: string;
    sub?: string;
  };
}

interface GoogleAuthButtonProps {
  redirectUrl?: string;
  role?: "mype" | "builder" | "admin";
  onSuccess?: (user: UserSessionData) => void;
  onError?: (message: string) => void;
  className?: string;
}

interface GisNotification {
  isNotDisplayed: () => boolean;
  isSkippedMoment: () => boolean;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
          prompt: (notification?: (n: GisNotification) => void) => void;
          revoke?: (email: string, done: () => void) => void;
        };
      };
    };
  }
}

export function GoogleAuthButton({
  redirectUrl = "/dashboard",
  role = "mype",
  onSuccess,
  onError,
  className = "",
}: GoogleAuthButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);

<<<<<<< HEAD
  // Read Google Client ID from env (without bogus fallback that triggers 401 invalid_client)
  const googleClientId =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_GOOGLE_CLIENT_ID) ||
    (typeof process !== "undefined" && process.env?.VITE_GOOGLE_CLIENT_ID) ||
    (typeof process !== "undefined" && process.env?.GOOGLE_CLIENT_ID) ||
    "";

  const isConfiguredClientId = Boolean(
    googleClientId && !googleClientId.includes("demo") && !googleClientId.includes("your-"),
  );
=======
  // Read Google Client ID from env. No hardcoded fallback — a fake client ID
  // makes Google's GIS silently reject the request, so we detect the missing
  // config and rely on the dev/demo fallback path instead.
  const rawGoogleClientId =
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_GOOGLE_CLIENT_ID) ||
    (typeof process !== "undefined" && process.env?.VITE_GOOGLE_CLIENT_ID) ||
    "";
  const isPlaceholderClientId =
    !rawGoogleClientId ||
    rawGoogleClientId.includes("your-") ||
    rawGoogleClientId.includes("example") ||
    rawGoogleClientId.includes("demo");
  const googleClientId = isPlaceholderClientId ? "" : rawGoogleClientId;
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042

  // Handle GIS credential response
  const handleCredentialResponse = useCallback(
    async (response: { credential?: string }) => {
      if (!response?.credential) {
        onError?.("No se recibió credencial de Google.");
        return;
      }

      setLoading(true);

      try {
        // 1. Send ID Token to Server Function for server-side verification using google-auth-library
        const serverResult = await verifyGoogleIdTokenFn({
          data: {
            idToken: response.credential,
            role,
          },
        });

        if (!serverResult?.success) {
          throw new Error(serverResult?.message || "Fallo en la verificación del token de Google.");
        }

        // 2. Try Supabase Auth ID token sign in if available
        try {
          if (supabase.auth.signInWithIdToken) {
            await supabase.auth.signInWithIdToken({
              provider: "google",
              token: response.credential,
            });
          }
        } catch (e) {
          console.warn("[GoogleAuth] Supabase signInWithIdToken fallback handled:", e);
        }

        // 3. Guarantee local session storage compatibility across Hi COWORKER app
        const session = serverResult.session || {
          user: serverResult.user,
          access_token: response.credential,
        };
        localStorage.setItem("sb-mock-session", JSON.stringify(session));

        if (onSuccess) {
          onSuccess(serverResult.user as UserSessionData);
        } else {
          window.location.assign(redirectUrl);
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Error al iniciar sesión con Google";
        console.error("[GoogleAuthButton] Error:", err);
        onError?.(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [onError, onSuccess, redirectUrl, role],
  );

  useEffect(() => {
    let mounted = true;

    // Load GIS script dynamically
    const loadGISScript = () => {
      if (window.google?.accounts?.id) {
        if (mounted) setScriptLoaded(true);
        return;
      }

      const existingScript = document.getElementById("google-gis-script");
      if (existingScript) {
        existingScript.addEventListener("load", () => {
          if (mounted) setScriptLoaded(true);
        });
        return;
      }

      const script = document.createElement("script");
      script.id = "google-gis-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (mounted) setScriptLoaded(true);
      };
      script.onerror = () => {
        console.warn("[GoogleAuth] GIS script failed to load");
      };
      document.head.appendChild(script);
    };

    loadGISScript();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
<<<<<<< HEAD
    if (!scriptLoaded || !window.google?.accounts?.id || !isConfiguredClientId) return;
=======
    if (!scriptLoaded || !window.google?.accounts?.id) return;
    // No real Google Client ID configured — skip official GIS button so the
    // working demo fallback button is shown instead of a silently broken one.
    if (!googleClientId) return;
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042

    try {
      // Initialize GIS
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: false,
      });

      // Render official Google button
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "left",
          width: containerRef.current.clientWidth || 360,
        });
      }

      // Only trigger Google One Tap prompt if not embedded in an iframe (FedCM requires top window or permission policy)
      const isIframe = typeof window !== "undefined" && window.self !== window.top;
      if (!isIframe) {
        window.google.accounts.id.prompt((notification?: GisNotification) => {
          if (notification && (notification.isNotDisplayed() || notification.isSkippedMoment())) {
            // One tap was not shown or skipped - user can use the official button
          }
        });
      }
    } catch (e) {
      console.warn("[GoogleAuth] GIS initialization warning:", e);
    }
  }, [scriptLoaded, googleClientId, isConfiguredClientId, handleCredentialResponse]);

  // Fallback handler for Google authentication
  const handleFallbackClick = async () => {
    setLoading(true);
    try {
      // 1. If GIS is initialized with a configured Client ID, trigger GIS prompt
      if (isConfiguredClientId && window.google?.accounts?.id) {
        window.google.accounts.id.prompt();
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("[GoogleAuth] GIS prompt notice:", err);
    }

    // SECURITY: Removed mock JWT token generation
    // Google authentication requires proper OAuth configuration
    // Users should configure VITE_GOOGLE_CLIENT_ID in environment
    setLoading(false);
    onError?.("La autenticación con Google no está configurada. Contacta al administrador.");
  };

  return (
    <div className={`w-full flex flex-col items-center gap-2 ${className}`}>
      {loading ? (
        <div className="w-full h-11 flex items-center justify-center gap-2 rounded-full border border-border bg-card/60 text-sm font-medium text-foreground">
          <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span>Verificando con Google…</span>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center">
          {/* Official Google GIS Button Container */}
          <div ref={containerRef} className="w-full flex justify-center min-h-[44px]" />

<<<<<<< HEAD
          {/* Styled CTA button fallback if GIS official button is initializing, blocked or waiting for OAuth config */}
          {(!scriptLoaded || !window.google?.accounts?.id || !isConfiguredClientId) && (
=======
          {/* Styled CTA button fallback if GIS official button is initializing, blocked, or no real Google Client ID is configured */}
          {(!scriptLoaded || !window.google?.accounts?.id || !googleClientId) && (
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042
            <button
              type="button"
              onClick={handleFallbackClick}
              className="w-full h-11 flex items-center justify-center gap-3 rounded-full border border-border/80 bg-background hover:bg-muted/60 text-sm font-medium text-foreground transition-all shadow-xs cursor-pointer px-4 whitespace-nowrap"
              aria-label="Continuar con Google"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continuar con Google</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
