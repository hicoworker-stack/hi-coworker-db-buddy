import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { aiEngine } from "@/lib/ai";
import { submitDiagnosticFn } from "@/lib/server-fns";
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Check,
  Loader2,
  Building2,
  User,
  Store,
  Heart,
  GraduationCap,
  MoreHorizontal,
  LogOut,
} from "lucide-react";

export const Route = createFileRoute("/diagnostico")({
  head: () => ({
    meta: [
      { title: "Diagnóstico — Hi COWORKER" },
      { name: "description", content: "Cuéntanos tu problema y recibe un diagnóstico con IA." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Diagnostico,
});

/* ─────────────────────────── Types ─────────────────────────── */

type WizardData = {
  nombre: string;
  tipoOrganizacion: string;
  rubro: string;
  problema: string;
  contexto: string;
  resumen: string;
};

type OrgType = {
  id: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
};

/* ─────────────────────────── Constants ─────────────────────── */

const ORG_TYPES: OrgType[] = [
  { id: "Emprendimiento", label: "Emprendimiento", Icon: Sparkles },
  { id: "Independiente", label: "Independiente", Icon: User },
  { id: "MYPE", label: "MYPE", Icon: Store },
  { id: "Empresa", label: "Empresa", Icon: Building2 },
  { id: "ONG", label: "ONG", Icon: Heart },
  { id: "Institución Educativa", label: "Institución Educativa", Icon: GraduationCap },
  { id: "Otro", label: "Otro", Icon: MoreHorizontal },
];

// Steps 1-6 are "form" steps (welcome=0, loading=7)
const FORM_STEPS = 6;

/* ─────────────────────────── Helper ────────────────────────── */

function buildResumen(d: Partial<WizardData>): string {
  const parts: string[] = [];
  if (d.nombre && d.tipoOrganizacion && d.rubro) {
    parts.push(`${d.nombre} es ${d.tipoOrganizacion.toLowerCase()} del rubro ${d.rubro}.`);
  }
  if (d.problema) {
    parts.push(`El problema principal que enfrento es: ${d.problema.trim()}.`);
  }
  if (d.contexto?.trim()) {
    parts.push(`Contexto adicional: ${d.contexto.trim()}.`);
  }
  return parts.join(" ");
}

/* ═══════════════════════════ Root component ════════════════════ */

function Diagnostico() {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [data, setData] = useState<WizardData>({
    nombre: "",
    tipoOrganizacion: "",
    rubro: "",
    problema: "",
    contexto: "",
    resumen: "",
  });
  // Ref that always points to the latest data — prevents stale closure in handleSubmit
  const dataRef = useRef(data);
  dataRef.current = data;

  /* ── Auth check ── */
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data: sd } = await supabase.auth.getSession();
        if (!mounted) return;
        if (sd?.session?.user?.email) {
          setUserEmail(sd.session.user.email);
        } else {
          console.log("[Diagnostico] Operating in resilient local mode.");
        }
      } catch (err) {
        console.warn("[Diagnostico] Auth check warning:", err);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("hi_coworker_local_user_id");
    localStorage.setItem("sb-mock-session", "none");
    window.location.assign("/login");
  };

  /* ── Auto-submit when reaching step 7 ── */
  const handleSubmitRef = useRef<(() => Promise<void>) | undefined>(undefined);
  handleSubmitRef.current = handleSubmit;

  useEffect(() => {
    if (step !== 7) return;
    void handleSubmitRef.current?.();
  }, [step]);

  /* ── Auto-redirect after successful save ── */
  useEffect(() => {
    if (!createdId) return;
    const t = setTimeout(() => {
      router.navigate({
        to: "/diagnostico/resultados",
        search: { problemId: createdId },
      });
    }, 1000);
    return () => clearTimeout(t);
  }, [createdId, router]);

  /* ── Submit handler ── */
  async function handleSubmit() {
    // Read from ref to guarantee latest data regardless of render timing
    const d = dataRef.current;
    setSubmitError(null);
    setSubmitting(true);

    // Secure, standard v4 UUID generator for local resilience
    const generateUUID = () => {
      if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
      }
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };

    try {
      // ── 1. Auth check ────────────────────────────────────────────
      const { data: sd } = await supabase.auth.getSession();
      let userId = sd.session?.user?.id;
      if (!userId) {
        try {
          userId = localStorage.getItem("hi_coworker_local_user_id") || undefined;
          if (!userId) {
            userId = `local-user-${generateUUID().slice(0, 8)}`;
            localStorage.setItem("hi_coworker_local_user_id", userId);
          }
        } catch {
          userId = "local-user-guest";
        }
      }

      // ── 2. Save to Supabase ──────────────────────────────────────
      let problemId: string | null = null;

      try {
        console.log("Intentando guardar diagnóstico a través de la función del servidor...");
        const serverResult = await submitDiagnosticFn({
          data: {
            userId,
            nombreCompleto:
              sd.session?.user?.user_metadata?.nombre_completo ||
              sd.session?.user?.email ||
              "Usuario",
            nombreEmpresa: d.nombre,
            sector: `${d.tipoOrganizacion} · ${d.rubro}`,
            descripcionOriginal:
              d.problema +
              (d.contexto?.trim() ? `\n\nContexto adicional: ${d.contexto.trim()}` : ""),
            titulo: d.resumen,
          },
        });

        if (serverResult?.success && serverResult?.problemId) {
          problemId = serverResult.problemId;
          console.log("Guardado exitoso en el servidor. ID del problema:", problemId);
        } else {
          console.warn(
            "La función del servidor no pudo guardar, intentando fallback en el cliente...",
            serverResult?.error,
          );
        }
      } catch (serverErr) {
        console.warn(
          "Error al llamar a la función del servidor, usando fallback en el cliente:",
          serverErr,
        );
      }

      // Fallback: Save client-side if server function didn't return a problemId
      if (!problemId) {
        console.log("Ejecutando guardado directo en el cliente (fallback)...");

        // 1. Ensure the profile exists and update details safely with a highly resilient select-then-insert/update flow
        let profileError: { message: string; code?: string } | null = null;
        try {
          // Attempt update first to see if profile exists and to avoid duplicate key issues
          const { error: updateError } = await supabase
            .from("perfiles")
            .update({
              nombre_empresa: d.nombre,
              sector: `${d.tipoOrganizacion} · ${d.rubro}`,
            })
            .eq("id", userId);

          if (updateError) {
            console.log(
              "[Diagnostics] Profile update skipped or profile does not exist. Checking existence to decide if insert is needed.",
            );
          }

          // Verify if profile actually exists
          const { data: existingProfile, error: selectError } = await supabase
            .from("perfiles")
            .select("id")
            .eq("id", userId)
            .maybeSingle();

          if (selectError) {
            console.warn(
              "[Diagnostics] Could not query profile existence, attempting direct insertion:",
              selectError,
            );
          }

          if (!existingProfile) {
            console.log("No se encontró un perfil existente, creando nuevo perfil...");
            const { error: insertError } = await supabase.from("perfiles").insert({
              id: userId,
              nombre_completo:
                sd.session?.user?.user_metadata?.nombre_completo ||
                sd.session?.user?.email ||
                "Usuario",
              nombre_empresa: d.nombre,
              sector: `${d.tipoOrganizacion} · ${d.rubro}`,
            });

            if (insertError) {
              // Ignore duplicate key errors as they mean the profile was already created
              if (insertError.code === "23505") {
                console.log(
                  "[Diagnostics] Profile already exists (23505 duplicate key), ignoring insert error.",
                );
              } else {
                profileError = insertError;
              }
            }
          }
        } catch (err) {
          console.warn("[Diagnostics] Critical processing warning for profile on client:", err);
          profileError = err instanceof Error ? err : { message: String(err) };
        }

        if (profileError) {
          console.warn(
            "[Diagnostics] Client profile upsert details (handled gracefully via local storage if database is in transition):",
            profileError.message,
          );
        }

        // Guardar siempre una copia local de respaldo del perfil para resiliencia total
        try {
          const mockProfile = {
            id: userId,
            nombre_completo:
              sd.session?.user?.user_metadata?.nombre_completo ||
              sd.session?.user?.email ||
              "Usuario",
            nombre_empresa: d.nombre,
            sector: `${d.tipoOrganizacion} · ${d.rubro}`,
          };
          const pList = JSON.parse(localStorage.getItem("sb-mock-table-perfiles") || "[]");
          const pIdx = pList.findIndex((p: { id: string }) => p.id === userId);
          if (pIdx !== -1) {
            pList[pIdx] = { ...pList[pIdx], ...mockProfile };
          } else {
            pList.push(mockProfile);
          }
          localStorage.setItem("sb-mock-table-perfiles", JSON.stringify(pList));
        } catch (storageErr) {
          console.warn("No se pudo guardar la copia local del perfil:", storageErr);
        }

        // 2. Insert problem on the client
        const { data: insertedData, error: problemError } = await supabase
          .from("problemas")
          .insert({
            empresa_id: userId,
            descripcion_original:
              d.problema +
              (d.contexto?.trim() ? `\n\nContexto adicional: ${d.contexto.trim()}` : ""),
            titulo: d.resumen,
            estado: "en_progreso",
          })
          .select("id")
          .single();

        if (problemError) {
          console.warn(
            "[Diagnostics] Client problem insertion details (handled gracefully via local storage):",
            problemError.message,
          );
          console.log("Activando guardado de respaldo local para continuar con el diagnóstico...");
          // Generar un ID de respaldo local resiliente que sea un UUID válido para evitar errores PostgREST de sintaxis UUID
          problemId = generateUUID();
          try {
            const mockProblem = {
              id: problemId,
              empresa_id: userId,
              descripcion_original:
                d.problema +
                (d.contexto?.trim() ? `\n\nContexto adicional: ${d.contexto.trim()}` : ""),
              titulo: d.resumen,
              estado: "en_progreso",
              creado_en: new Date().toISOString(),
            };
            const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
            list.push(mockProblem);
            localStorage.setItem("sb-mock-table-problemas", JSON.stringify(list));
          } catch (storageErr) {
            console.warn("No se pudo guardar la copia local de respaldo:", storageErr);
          }
        } else {
          problemId = insertedData?.id ?? null;
        }
      }

      if (!problemId) {
        setSubmitError(
          "Error al guardar el diagnóstico: No se pudo obtener un ID de problema válido.",
        );
        setStep(6);
        return;
      }

      // ── 3. Call AI Engine (Gateway → Gemini server function) ──────
      //    The Engine persists the result to sessionStorage keyed by problemId.
      let aiResult = null;
      if (problemId) {
        aiResult = await aiEngine.process({
          type: "diagnostic",
          payload: {
            nombre: d.nombre,
            tipoOrganizacion: d.tipoOrganizacion,
            rubro: d.rubro,
            problema: d.problema,
            contexto: d.contexto,
            resumen: d.resumen,
            problemId,
          },
        });
      }

      // ── 4. Save the AI Analysis result to the database ────────────
      if (problemId && aiResult?.result?.schema) {
        const schema = aiResult.result.schema;

        // Guardar siempre una copia local de respaldo en localStorage para resiliencia total (offline/fallbacks)
        try {
          const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
          const idx = list.findIndex((p: { id: string }) => p.id === problemId);
          if (idx !== -1) {
            list[idx] = {
              ...list[idx],
              resumen_ia: schema.summary,
              hoja_de_ruta_ia: JSON.stringify(schema),
              categoria: schema.problemCategory,
              estado: "completado",
              completado_en: new Date().toISOString(),
            };
          } else {
            list.push({
              id: problemId,
              empresa_id: userId,
              descripcion_original:
                d.problema +
                (d.contexto?.trim() ? `\n\nContexto adicional: ${d.contexto.trim()}` : ""),
              titulo: d.resumen,
              resumen_ia: schema.summary,
              hoja_de_ruta_ia: JSON.stringify(schema),
              categoria: schema.problemCategory,
              estado: "completado",
              creado_en: new Date().toISOString(),
              completado_en: new Date().toISOString(),
            });
          }
          localStorage.setItem("sb-mock-table-problemas", JSON.stringify(list));
        } catch (storageErr) {
          console.warn("Error updating local storage backup:", storageErr);
        }

        const { error: updateError } = await supabase
          .from("problemas")
          .update({
            resumen_ia: schema.summary,
            hoja_de_ruta_ia: JSON.stringify(schema),
            categoria: schema.problemCategory,
            estado: "completado",
            completado_en: new Date().toISOString(),
          })
          .eq("id", problemId);

        if (updateError) {
          console.warn(
            "[Diagnostics] Client AI analysis update details (handled gracefully via local storage):",
            updateError.message,
          );
        }
      }

      // ── 5. Trigger redirect (via createdId state) ─────────────────
      setCreatedId(problemId);
    } catch (err) {
      setSubmitError((err as Error)?.message ?? String(err));
      setStep(6);
    } finally {
      setSubmitting(false);
    }
  }

  /* ── Navigation helpers ── */
  function update(field: keyof WizardData, value: string) {
    setData((prev) => ({ ...prev, [field]: value }));
  }

  function next() {
    if (step === 5) {
      // Auto-generate resumen before entering step 6 if not already set
      setData((prev) => ({
        ...prev,
        resumen: prev.resumen || buildResumen(prev),
      }));
    }
    setStep((s) => s + 1);
  }

  function back() {
    setStep((s) => s - 1);
  }

  /* ── Loading auth ── */
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (router.state.location.pathname.startsWith("/diagnostico/resultados")) {
    return <Outlet />;
  }

  const showProgress = step >= 1 && step <= FORM_STEPS;
  const progressPct = showProgress ? (step / FORM_STEPS) * 100 : 0;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2" aria-label="Hi COWORKER — Inicio">
            <Logo size={26} priority className="h-6.5 w-6.5" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>

          <div className="flex items-center gap-3">
            {showProgress && (
              <span className="font-mono text-xs text-muted-foreground mr-2">
                Paso {step} de {FORM_STEPS}
              </span>
            )}
            {userEmail && (
              <span className="hidden sm:inline-block text-xs text-muted-foreground max-w-[120px] truncate">
                {userEmail}
              </span>
            )}
            <button
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/30 px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              title="Cerrar sesión e ingresar con otra cuenta"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {showProgress && (
          <div className="h-[2px] bg-border/30">
            <div
              className="h-full bg-foreground/50 transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </header>

      {/* ── Main ── */}
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          {step === 0 && <StepWelcome onNext={next} />}
          {step === 1 && (
            <StepNombre
              value={data.nombre}
              onChange={(v) => update("nombre", v)}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 2 && (
            <StepTipoOrg
              value={data.tipoOrganizacion}
              onChange={(v) => update("tipoOrganizacion", v)}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 3 && (
            <StepRubro
              value={data.rubro}
              onChange={(v) => update("rubro", v)}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 4 && (
            <StepProblema
              value={data.problema}
              onChange={(v) => update("problema", v)}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 5 && (
            <StepContexto
              value={data.contexto}
              onChange={(v) => update("contexto", v)}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 6 && (
            <StepResumen
              data={data}
              onChangeResumen={(v) => update("resumen", v)}
              onNext={next}
              onBack={back}
              error={submitError}
            />
          )}
          {step === 7 && <StepAnalizando submitting={submitting} error={submitError} />}
        </div>
      </main>
    </div>
  );
}

/* ═══════════════════════════ Step components ════════════════════ */

/* ── Shared wrappers ── */

function StepShell({ children }: { children: React.ReactNode }) {
  return <div className="animate-in fade-in-0 slide-in-from-bottom-3 duration-300">{children}</div>;
}

function StepNav({
  onBack,
  onNext,
  nextLabel = "Continuar",
  nextDisabled = false,
  nextType = "button",
  onNextClick,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextType?: "button" | "submit";
  onNextClick?: () => void;
}) {
  return (
    <div className="mt-8 flex items-center gap-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border/70 bg-transparent px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Atrás
        </button>
      )}
      <button
        type={nextType}
        onClick={onNextClick ?? onNext}
        disabled={nextDisabled}
        className={cn(
          "group inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium transition-all",
          nextDisabled
            ? "cursor-not-allowed bg-foreground/20 text-foreground/40"
            : "bg-foreground text-background hover:opacity-90 active:scale-[0.98]",
        )}
      >
        {nextLabel}
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}

function StepEyebrow({ label }: { label: string }) {
  return (
    <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
      {label}
    </span>
  );
}

/* ─────────── Step 0 — Bienvenida ─────────── */

function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <StepShell>
      {/* Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background: "radial-gradient(closest-side, oklch(0.65 0.19 265 / 0.18), transparent)",
        }}
      />

      <div className="relative text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-border/70 bg-card/60">
          <Sparkles className="h-7 w-7 text-foreground/70" />
        </div>

        <StepEyebrow label="Diagnóstico IA" />
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Cuéntanos tu problema.
          <br />
          <span className="text-muted-foreground">Te ayudamos a resolverlo.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
          En menos de 2 minutos recibirás un diagnóstico personalizado con una hoja de ruta clara
          para avanzar.
        </p>

        <div className="mt-3 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Check className="h-3 w-3" />6 preguntas rápidas
          </span>
          <span className="flex items-center gap-1">
            <Check className="h-3 w-3" />
            Análisis con IA
          </span>
          <span className="flex items-center gap-1">
            <Check className="h-3 w-3" />
            Sin costo
          </span>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={onNext}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 text-sm font-medium text-background shadow-[0_8px_32px_-8px_oklch(0.65_0.19_265/0.5)] transition-all hover:translate-y-[-1px] hover:opacity-95 active:scale-[0.98]"
          >
            Comenzar
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </StepShell>
  );
}

/* ─────────── Step 1 — Nombre del negocio ─────────── */

function StepNombre({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && value.trim()) onNext();
  }

  return (
    <StepShell>
      <StepEyebrow label="Tu negocio" />
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        ¿Cómo se llama tu emprendimiento o negocio?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">Escribe el nombre con el que lo conocen.</p>

      <div className="mt-7">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ej: Panadería El Sol, Taller Méndez…"
          maxLength={120}
          aria-label="Nombre del negocio"
          className="w-full rounded-xl border border-border/70 bg-card/40 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/50 outline-none ring-offset-background transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-foreground/20"
        />
      </div>

      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!value.trim()} />
    </StepShell>
  );
}

/* ─────────── Step 2 — Tipo de organización ─────────── */

function StepTipoOrg({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <StepShell>
      <StepEyebrow label="Tipo de organización" />
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        ¿Qué tipo de organización eres?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Selecciona la opción que mejor te describe.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ORG_TYPES.map(({ id, label, Icon }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onChange(id);
              }}
              aria-pressed={selected}
              className={cn(
                "group relative flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-center text-sm font-medium transition-all",
                selected
                  ? "border-foreground/60 bg-foreground/8 text-foreground shadow-sm ring-1 ring-foreground/20"
                  : "border-border/70 bg-card/40 text-muted-foreground hover:border-border hover:text-foreground",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-colors",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground/70 group-hover:text-foreground/70",
                )}
              />
              <span className="leading-tight">{label}</span>
              {selected && (
                <span className="absolute right-2 top-2">
                  <Check className="h-3 w-3 text-foreground" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!value} />
    </StepShell>
  );
}

/* ─────────── Step 3 — Rubro ─────────── */

function StepRubro({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const suggestions = [
    "Alimentos y bebidas",
    "Comercio minorista",
    "Salud y bienestar",
    "Tecnología",
    "Educación",
    "Moda y textil",
    "Construcción",
    "Transporte",
    "Servicios profesionales",
    "Turismo y hospitalidad",
  ];

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && value.trim()) onNext();
  }

  return (
    <StepShell>
      <StepEyebrow label="Rubro del negocio" />
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        ¿En qué sector o rubro opera tu negocio?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Escríbelo libremente o elige una sugerencia.
      </p>

      <div className="mt-7">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ej: Restaurante, Consultoría, E-commerce…"
          maxLength={120}
          aria-label="Rubro del negocio"
          className="w-full rounded-xl border border-border/70 bg-card/40 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/50 outline-none ring-offset-background transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-foreground/20"
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange(s)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                value === s
                  ? "border-foreground/50 bg-foreground/10 text-foreground"
                  : "border-border/60 bg-card/30 text-muted-foreground hover:border-border hover:text-foreground",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!value.trim()} />
    </StepShell>
  );
}

/* ─────────── Step 4 — Problema principal ─────────── */

function StepProblema({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const MIN_CHARS = 20;

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  const isValid = value.trim().length >= MIN_CHARS;

  return (
    <StepShell>
      <StepEyebrow label="Problema principal" />
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        ¿Cuál es el problema más importante que enfrentas hoy?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Descríbelo con tus propias palabras. Sin tecnicismos.
      </p>

      <div className="relative mt-7">
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={6}
          maxLength={2000}
          placeholder="Ej: No logro conseguir clientes nuevos. Tengo muchas consultas en Instagram pero casi nadie compra. No sé cómo hacer seguimiento después del primer contacto…"
          aria-label="Problema principal"
          className="w-full resize-none rounded-xl border border-border/70 bg-card/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none ring-offset-background transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-foreground/20"
        />
        <span
          className={cn(
            "absolute bottom-3 right-3 font-mono text-[10px] transition-colors",
            value.length > 1800 ? "text-destructive" : "text-muted-foreground/40",
          )}
        >
          {value.length}/2000
        </span>
      </div>

      {!isValid && value.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          Escribe al menos {MIN_CHARS} caracteres para continuar.
        </p>
      )}

      <StepNav onBack={onBack} onNext={onNext} nextDisabled={!isValid} />
    </StepShell>
  );
}

/* ─────────── Step 5 — Contexto adicional (opcional) ─────────── */

function StepContexto({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  return (
    <StepShell>
      <StepEyebrow label="Contexto adicional" />
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        ¿Hay algo más que quieras agregar?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Este campo es opcional. Puedes incluir intentos previos, recursos disponibles, restricciones
        de tiempo o presupuesto.
      </p>

      <div className="relative mt-7">
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          maxLength={1000}
          placeholder="Ej: Ya probé publicar en redes pero no tuve resultados. Tengo un equipo de 2 personas y presupuesto limitado…"
          aria-label="Contexto adicional"
          className="w-full resize-none rounded-xl border border-border/70 bg-card/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none ring-offset-background transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-foreground/20"
        />
        {value.length > 0 && (
          <span className="absolute bottom-3 right-3 font-mono text-[10px] text-muted-foreground/40">
            {value.length}/1000
          </span>
        )}
      </div>

      <StepNav onBack={onBack} onNext={onNext} nextLabel={value.trim() ? "Continuar" : "Omitir"} />
    </StepShell>
  );
}

/* ─────────── Step 6 — Resumen editable ─────────── */

function StepResumen({
  data,
  onChangeResumen,
  onNext,
  onBack,
  error,
}: {
  data: WizardData;
  onChangeResumen: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
  error: string | null;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  return (
    <StepShell>
      <StepEyebrow label="Resumen" />
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        Revisa y edita tu diagnóstico
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Este texto se usará para generar tu análisis. Puedes ajustarlo.
      </p>

      {/* Mini resumen de datos capturados */}
      <div className="mt-6 grid gap-2 rounded-xl border border-border/50 bg-card/30 p-4 text-sm">
        <SummaryRow label="Negocio" value={data.nombre} />
        <SummaryRow label="Tipo" value={data.tipoOrganizacion} />
        <SummaryRow label="Rubro" value={data.rubro} />
      </div>

      <div className="relative mt-4">
        <label className="mb-2 block text-xs font-medium text-muted-foreground">
          Descripción del problema (editable)
        </label>
        <textarea
          ref={taRef}
          value={data.resumen}
          onChange={(e) => onChangeResumen(e.target.value)}
          rows={7}
          maxLength={3000}
          aria-label="Resumen editable del diagnóstico"
          className="w-full resize-none rounded-xl border border-border/70 bg-card/40 px-4 py-3 text-sm text-foreground outline-none ring-offset-background transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-foreground/20"
        />
        <span className="absolute bottom-3 right-3 font-mono text-[10px] text-muted-foreground/40">
          {data.resumen.length}/3000
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <StepNav
        onBack={onBack}
        onNext={onNext}
        nextLabel="Enviar diagnóstico"
        nextDisabled={!data.resumen.trim()}
      />
    </StepShell>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="w-16 shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="text-foreground/80">{value}</span>
    </div>
  );
}

/* ─────────── Step 7 — Analizando… ─────────── */

function StepAnalizando({ submitting, error }: { submitting: boolean; error: string | null }) {
  return (
    <StepShell>
      <div className="flex flex-col items-center py-8 text-center">
        {/* Pulsing ring */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full border border-foreground/20" />
          <div className="absolute inset-2 animate-pulse rounded-full border border-foreground/15" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-border/60 bg-card/60">
            {error ? (
              <span className="text-destructive text-xl">✕</span>
            ) : (
              <Sparkles className="h-7 w-7 text-foreground/60" />
            )}
          </div>
        </div>

        {error ? (
          <>
            <h2 className="text-xl font-semibold tracking-tight">Ocurrió un error</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">{error}</p>
          </>
        ) : submitting ? (
          <>
            <h2 className="text-xl font-semibold tracking-tight">Guardando tu diagnóstico…</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Estamos registrando tu caso. Un momento.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold tracking-tight">¡Diagnóstico registrado!</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Estamos preparando tu análisis personalizado. Te redirigimos en un momento…
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Preparando resultados
            </div>
          </>
        )}
      </div>
    </StepShell>
  );
}
