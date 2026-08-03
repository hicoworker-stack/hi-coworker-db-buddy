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
  RotateCcw,
  Pencil,
  Brain,
  Target,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Clock,
} from "lucide-react";

export const Route = createFileRoute("/diagnostico")({
  head: () => ({
    meta: [
      { title: "Diagnóstico IA — Hi COWORKER" },
      {
        name: "description",
        content: "Cuéntanos tu problema y recibe un diagnóstico con IA para tu negocio.",
      },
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
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
};

/* ─────────────────────────── Constants ─────────────────────── */

const DRAFT_KEY = "hi_coworker_diagnostico_draft_v1";

const ORG_TYPES: OrgType[] = [
  { id: "MYPE", label: "MYPE", desc: "Pequeña o microempresa formal", Icon: Store },
  {
    id: "Emprendimiento",
    label: "Emprendimiento",
    desc: "Proyecto en fase inicial",
    Icon: Sparkles,
  },
  { id: "Independiente", label: "Independiente", desc: "Profesional o freelancer", Icon: User },
  { id: "Empresa", label: "Empresa", desc: "Mediana o gran empresa", Icon: Building2 },
  { id: "ONG", label: "ONG", desc: "Organización sin fines de lucro", Icon: Heart },
  {
    id: "Institución Educativa",
    label: "Educación",
    desc: "Centro de enseñanza o academia",
    Icon: GraduationCap,
  },
  { id: "Otro", label: "Otro", desc: "Otra forma de organización", Icon: MoreHorizontal },
];

const STEP_LABELS = ["Inicio", "Tu Negocio", "Tipo", "Rubro", "Problema", "Contexto", "Resumen"];

// Steps 1-6 are "form" steps (welcome=0, loading=7)
const FORM_STEPS = 6;

/* ─────────────────────────── Helper ────────────────────────── */

function buildResumen(d: Partial<WizardData>): string {
  const parts: string[] = [];
  if (d.nombre && d.tipoOrganizacion && d.rubro) {
    parts.push(
      `${d.nombre} es un/a ${d.tipoOrganizacion.toLowerCase()} en el rubro de ${d.rubro}.`,
    );
  }
  if (d.problema) {
    parts.push(`El problema principal que enfrentamos es: ${d.problema.trim()}.`);
  }
  if (d.contexto?.trim()) {
    parts.push(`Contexto e información adicional: ${d.contexto.trim()}.`);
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
  const [hasDraft, setHasDraft] = useState(false);
  const [data, setData] = useState<WizardData>({
    nombre: "",
    tipoOrganizacion: "MYPE",
    rubro: "",
    problema: "",
    contexto: "",
    resumen: "",
  });

  // Ref that always points to the latest data — prevents stale closure in handleSubmit
  const dataRef = useRef(data);
  dataRef.current = data;

  /* ── Load draft from localStorage on mount ── */
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed?.data && typeof parsed?.step === "number") {
          if (parsed.data.nombre || parsed.data.problema) {
            setHasDraft(true);
          }
        }
      }
    } catch {
      // Ignore JSON parse errors
    }
  }, []);

  /* ── Auto-save draft on data/step change ── */
  useEffect(() => {
    if (step > 0 && step < 7) {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step }));
      } catch {
        // Ignore storage errors
      }
    }
  }, [data, step]);

  const loadDraft = () => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed.data) setData(parsed.data);
        if (typeof parsed.step === "number" && parsed.step > 0 && parsed.step < 7) {
          setStep(parsed.step);
        } else {
          setStep(1);
        }
      }
    } catch {
      setStep(1);
    }
    setHasDraft(false);
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore
    }
    setHasDraft(false);
  };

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
    clearDraft();
    const t = setTimeout(() => {
      router.navigate({
        to: "/diagnostico/resultados",
        search: { problemId: createdId },
      });
    }, 1200);
    return () => clearTimeout(t);
  }, [createdId, router]);

  /* ── Submit handler ── */
  async function handleSubmit() {
    const d = dataRef.current;
    setSubmitError(null);
    setSubmitting(true);

    try {
      const inputSnapshot = JSON.stringify({
        nombre: d.nombre,
        tipoOrganizacion: d.tipoOrganizacion,
        rubro: d.rubro,
      });
      localStorage.setItem("hi_coworker_last_diagnostic_input", inputSnapshot);
      sessionStorage.setItem("hi_coworker_last_diagnostic_input", inputSnapshot);
    } catch {
      // ignore
    }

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
      const isValidUUID = (idStr: string | null | undefined): boolean => {
        if (!idStr) return false;
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idStr);
      };

      // ── 1. Auth check ────────────────────────────────────────────
      const { data: sd } = await supabase.auth.getSession();
      let userId = sd.session?.user?.id;
      if (!isValidUUID(userId)) {
        try {
          userId = localStorage.getItem("hi_coworker_local_user_id") || undefined;
          if (!isValidUUID(userId)) {
            userId = generateUUID();
            localStorage.setItem("hi_coworker_local_user_id", userId!);
          }
        } catch {
          userId = generateUUID();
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

        let profileError: { message: string; code?: string } | null = null;
        try {
          const { error: updateError } = await supabase
            .from("perfiles")
            .update({
              nombre_empresa: d.nombre,
              sector: `${d.tipoOrganizacion} · ${d.rubro}`,
            })
            .eq("id", userId);

          if (updateError) {
            console.log(
              "[Diagnostics] Profile update skipped or profile does not exist. Checking existence.",
            );
          }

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
              if (insertError.code === "23505") {
                console.log(
                  "[Diagnostics] Profile already exists (23505 duplicate key), ignoring.",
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
            "[Diagnostics] Client profile upsert details (handled gracefully):",
            profileError.message,
          );
        }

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
            "[Diagnostics] Client AI analysis update details (handled gracefully):",
            updateError.message,
          );
        }
      }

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
    setData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "nombre" && value.trim()) {
        try {
          localStorage.setItem("hi_coworker_last_business_name", value.trim());
          sessionStorage.setItem("hi_coworker_last_business_name", value.trim());
          const snapshot = JSON.stringify({
            nombre: value.trim(),
            tipoOrganizacion: updated.tipoOrganizacion,
            rubro: updated.rubro,
          });
          localStorage.setItem("hi_coworker_last_diagnostic_input", snapshot);
          sessionStorage.setItem("hi_coworker_last_diagnostic_input", snapshot);
        } catch {
          // ignore
        }
      }
      return updated;
    });
  }

  function next() {
    if (step === 5) {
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

  function goToStep(targetStep: number) {
    if (targetStep < step) {
      setStep(targetStep);
    }
  }

  /* ── Loading auth ── */
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (router.state.location.pathname.startsWith("/diagnostico/resultados")) {
    return <Outlet />;
  }

  const showProgress = step >= 1 && step <= FORM_STEPS;
  const progressPct = showProgress ? (step / FORM_STEPS) * 100 : 0;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground font-sans selection:bg-foreground selection:text-background">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Hi COWORKER — Inicio">
            <Logo size={52} priority className="h-13 w-13 shrink-0 object-contain" />
            <span className="text-sm font-bold tracking-tight">Hi COWORKER</span>
          </Link>

          <div className="flex items-center gap-3">
            {userEmail && (
              <span className="hidden md:inline-block text-xs text-muted-foreground max-w-[140px] truncate">
                {userEmail}
              </span>
            )}
            <button
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* Stepper Visual Bar */}
        {showProgress && (
          <div className="border-t border-border/30 bg-muted/20 px-4 py-2.5">
            <div className="mx-auto max-w-2xl">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-foreground flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background">
                    {step}
                  </span>
                  {STEP_LABELS[step]}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Paso {step} de {FORM_STEPS} ({Math.round(progressPct)}%)
                </span>
              </div>

              {/* Progress Line */}
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-foreground transition-all duration-300 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Quick Jump Dot Stepper for Desktop */}
              <div className="hidden sm:flex justify-between items-center mt-2.5 px-1">
                {STEP_LABELS.slice(1).map((label, idx) => {
                  const stepNumber = idx + 1;
                  const isCompleted = stepNumber < step;
                  const isCurrent = stepNumber === step;
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={!isCompleted}
                      onClick={() => goToStep(stepNumber)}
                      className={cn(
                        "flex items-center gap-1 text-[11px] font-medium transition-all",
                        isCompleted
                          ? "text-foreground cursor-pointer hover:underline"
                          : isCurrent
                            ? "text-foreground font-semibold"
                            : "text-muted-foreground/50 cursor-not-allowed",
                      )}
                    >
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full transition-all",
                          isCompleted
                            ? "bg-foreground"
                            : isCurrent
                              ? "bg-foreground ring-2 ring-foreground/20 scale-125"
                              : "bg-border",
                        )}
                      />
                      <span className="hidden md:inline">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Main ── */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-xl">
          {/* Draft Restoration Notice */}
          {hasDraft && step === 0 && (
            <div className="mb-6 rounded-2xl border border-border/80 bg-muted/40 p-4 shadow-sm animate-in fade-in-0 duration-300">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  <Clock className="h-4 w-4 text-foreground shrink-0" />
                  <span>Tienes un avance guardado previamente</span>
                </div>
                <button
                  type="button"
                  onClick={clearDraft}
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                >
                  Descartar
                </button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                ¿Deseas continuar donde te quedaste?
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadDraft}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Restaurar mi borrador
                </button>
                <button
                  type="button"
                  onClick={() => setHasDraft(false)}
                  className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Empezar de cero
                </button>
              </div>
            </div>
          )}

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
              onGoToStep={goToStep}
              error={submitError}
            />
          )}
          {step === 7 && <StepAnalizando submitting={submitting} error={submitError} />}
        </div>
      </main>
    </div>
  );
}

/* ═══════════════════════════ Shared UI Components ════════════════════ */

function StepShell({ children }: { children: React.ReactNode }) {
  return <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300">{children}</div>;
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
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-border/40 pt-5">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-[0.98] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Atrás
        </button>
      ) : (
        <div />
      )}
      <button
        type={nextType}
        onClick={onNextClick ?? onNext}
        disabled={nextDisabled}
        className={cn(
          "group inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition-all shadow-sm cursor-pointer",
          nextDisabled
            ? "cursor-not-allowed bg-muted text-muted-foreground opacity-60"
            : "bg-foreground text-background hover:opacity-90 active:scale-[0.98]",
        )}
      >
        {nextLabel}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );
}

function StepEyebrow({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/50 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-3">
      <Sparkles className="h-3 w-3 text-foreground/70" />
      {label}
    </span>
  );
}

/* ─────────── Step 0 — Bienvenida ─────────── */

function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <StepShell>
      <div className="relative text-center rounded-3xl border border-border/80 bg-card/60 p-6 sm:p-10 shadow-sm backdrop-blur-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-muted/30 shadow-inner">
          <Brain className="h-8 w-8 text-foreground" />
        </div>

        <StepEyebrow label="Diagnóstico IA" />
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Cuéntanos sobre tu negocio.
          <br />
          <span className="text-muted-foreground font-normal">Te guiamos paso a paso.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Obtén un diagnóstico completo con hoja de ruta personalizada y recomendaciones prácticas
          en menos de 3 minutos.
        </p>

        {/* Benefits Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <div className="rounded-xl border border-border/50 bg-background/50 p-3 flex items-start gap-2.5">
            <Zap className="h-4 w-4 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold">Rápido y guiado</p>
              <p className="text-[11px] text-muted-foreground">
                Respuestas asistidas sin complicaciones
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-border/50 bg-background/50 p-3 flex items-start gap-2.5">
            <Target className="h-4 w-4 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold">Análisis con IA</p>
              <p className="text-[11px] text-muted-foreground">
                Detección de causas raíz y soluciones
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-border/50 bg-background/50 p-3 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold">100% Gratuito</p>
              <p className="text-[11px] text-muted-foreground">Acceso inmediato a los resultados</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={onNext}
            className="group inline-flex h-12 items-center gap-2 rounded-xl bg-foreground px-8 text-sm font-semibold text-background shadow-md transition-all hover:opacity-90 active:scale-[0.98] cursor-pointer"
          >
            Comenzar diagnóstico
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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

  const quickOptions = ["Mi Emprendimiento", "Tienda / Comercio", "Servicios Profesionales"];

  return (
    <StepShell>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 shadow-sm">
        <StepEyebrow label="Paso 1 · Tu Negocio" />
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          ¿Cómo se llama tu negocio o emprendimiento?
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Escribe el nombre comercial o cómo lo conocen tus clientes.
        </p>

        <div className="mt-6">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ej: Panadería San Martín, Botica Central, Consultoría Lima..."
            maxLength={120}
            aria-label="Nombre del negocio"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-base font-medium text-foreground placeholder:text-muted-foreground/50 outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-foreground/20"
          />

          {/* Quick Starter Chips */}
          <div className="mt-4">
            <span className="text-xs text-muted-foreground block mb-2 font-medium">
              Sugerencias rápidas:
            </span>
            <div className="flex flex-wrap gap-2">
              {quickOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange(opt)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                    value === opt
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/50 hover:text-foreground",
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <StepNav onBack={onBack} onNext={onNext} nextDisabled={!value.trim()} />
      </div>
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
      <div className="rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 shadow-sm">
        <StepEyebrow label="Paso 2 · Estructura" />
        <h2 className="mt-1 text-2xl font-bold tracking-tight">¿Qué tipo de organización eres?</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Esto ayuda a la IA a adaptar el diagnóstico a tu escala real.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ORG_TYPES.map(({ id, label, desc, Icon }) => {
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
                  "group relative flex items-start gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer",
                  selected
                    ? "border-foreground bg-foreground/5 text-foreground ring-1 ring-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-border/80 hover:text-foreground",
                )}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    selected ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{label}</span>
                    {selected && <CheckCircle2 className="h-4 w-4 text-foreground shrink-0" />}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <StepNav onBack={onBack} onNext={onNext} nextDisabled={!value} />
      </div>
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
    "Comercio minorista / Tienda",
    "Salud y bienestar",
    "Servicios profesionales",
    "Tecnología y software",
    "Educación y capacitación",
    "Moda, calzado y textil",
    "Construcción y hogar",
    "Transporte y logística",
    "Turismo y gastronomía",
  ];

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && value.trim()) onNext();
  }

  return (
    <StepShell>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 shadow-sm">
        <StepEyebrow label="Paso 3 · Industria" />
        <h2 className="mt-1 text-2xl font-bold tracking-tight">¿En qué sector o rubro operas?</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Selecciona una categoría o escríbela directamente.
        </p>

        <div className="mt-6">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ej: Restaurante, Consultoría legal, Venta de ropa..."
            maxLength={120}
            aria-label="Rubro del negocio"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-base font-medium text-foreground placeholder:text-muted-foreground/50 outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-foreground/20"
          />

          {/* Quick Select Chips */}
          <div className="mt-4">
            <span className="text-xs text-muted-foreground block mb-2 font-medium">
              Sugerencias populares (click para seleccionar):
            </span>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => {
                const isSelected = value === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChange(s)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer flex items-center gap-1",
                      isSelected
                        ? "border-foreground bg-foreground text-background shadow-xs"
                        : "border-border bg-background text-muted-foreground hover:border-foreground/50 hover:text-foreground",
                    )}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <StepNav onBack={onBack} onNext={onNext} nextDisabled={!value.trim()} />
      </div>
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
  const MIN_CHARS = 15;

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  const isValid = value.trim().length >= MIN_CHARS;

  // Common MYPE Problem starter chips to reduce typing effort
  const problemStarters = [
    "🚀 Necesito aumentar ventas y atraer nuevos clientes.",
    "💰 Tengo problemas de flujo de caja y gestión financiera.",
    "⚡ Perdemos mucho tiempo en tareas manuales y repetitivas.",
    "📱 Falta de presencia digital y ventas por redes sociales.",
    "📦 Dificultad con inventarios, entregas o proveedores.",
    "👥 Dificultad para organizar y delegar tareas al equipo.",
  ];

  const handleSelectStarter = (text: string) => {
    if (!value) {
      onChange(text);
    } else if (!value.includes(text)) {
      onChange(`${value.trim()}\n• ${text}`);
    }
  };

  return (
    <StepShell>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 shadow-sm">
        <StepEyebrow label="Paso 4 · Desafío Principal" />
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          ¿Cuál es el principal problema que enfrentas?
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Puedes seleccionar uno o varios de los problemas comunes a continuación para comenzar
          rápido:
        </p>

        {/* Quick Problem Starters */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {problemStarters.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => handleSelectStarter(starter)}
              className="rounded-xl border border-border/70 bg-background p-2.5 text-left text-xs font-medium text-foreground hover:border-foreground/60 hover:bg-muted/30 transition-all cursor-pointer flex items-center justify-between group"
            >
              <span>{starter}</span>
              <span className="text-muted-foreground group-hover:text-foreground text-[10px] underline ml-1 shrink-0">
                + Usar
              </span>
            </button>
          ))}
        </div>

        {/* Text Area Input */}
        <div className="relative mt-4">
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">
            Detalle del problema (puedes editarlo o complementarlo):
          </label>
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Escribe libremente aquí tu problema..."
            aria-label="Problema principal"
            className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-foreground/20"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs">
            {isValid ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> Texto suficiente para diagnóstico
              </span>
            ) : (
              <span className="text-muted-foreground">
                Escribe al menos {MIN_CHARS} caracteres ({value.trim().length}/{MIN_CHARS})
              </span>
            )}
            <span className="font-mono text-[10px] text-muted-foreground">{value.length}/2000</span>
          </div>
        </div>

        <StepNav onBack={onBack} onNext={onNext} nextDisabled={!isValid} />
      </div>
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

  const contextChips = [
    "Presupuesto ajustado",
    "Equipo pequeño (1-3 personas)",
    "Urgencia alta (< 1 mes)",
    "Herramientas digitales básicas",
    "Ya intentamos soluciones previas sin éxito",
  ];

  const handleToggleChip = (chip: string) => {
    if (value.includes(chip)) {
      onChange(value.replace(chip, "").replace(/,\s*,/g, ",").trim());
    } else {
      onChange(value ? `${value.trim()}, ${chip}` : chip);
    }
  };

  return (
    <StepShell>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 shadow-sm">
        <StepEyebrow label="Paso 5 · Contexto (Opcional)" />
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          ¿Hay algún contexto o restricción relevante?
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Selecciona etiquetas rápidas o escribe detalles sobre presupuesto, tiempo o recursos:
        </p>

        {/* Quick Context Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {contextChips.map((chip) => {
            const active = value.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleToggleChip(chip)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer flex items-center gap-1",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/50 hover:text-foreground",
                )}
              >
                {active && <Check className="h-3 w-3" />}
                {chip}
              </button>
            );
          })}
        </div>

        <div className="relative mt-4">
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Información adicional (opcional)..."
            aria-label="Contexto adicional"
            className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-foreground/20"
          />
        </div>

        <StepNav
          onBack={onBack}
          onNext={onNext}
          nextLabel={value.trim() ? "Continuar" : "Omitir paso"}
        />
      </div>
    </StepShell>
  );
}

/* ─────────── Step 6 — Resumen editable ─────────── */

function StepResumen({
  data,
  onChangeResumen,
  onNext,
  onBack,
  onGoToStep,
  error,
}: {
  data: WizardData;
  onChangeResumen: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
  onGoToStep: (s: number) => void;
  error: string | null;
}) {
  return (
    <StepShell>
      <div className="rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 shadow-sm">
        <StepEyebrow label="Paso 6 · Confirmación" />
        <h2 className="mt-1 text-2xl font-bold tracking-tight">Revisa y confirma tu información</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          La IA utilizará estos datos consolidados para estructurar tu diagnóstico.
        </p>

        {/* Structured Summary Cards */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/80 p-3.5 text-sm">
            <div>
              <span className="text-xs font-semibold text-muted-foreground block">
                Negocio y Tipo
              </span>
              <span className="font-semibold text-foreground">{data.nombre}</span>
              <span className="text-xs text-muted-foreground ml-2">
                ({data.tipoOrganizacion} · {data.rubro})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onGoToStep(1)}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 font-medium underline cursor-pointer"
            >
              <Pencil className="h-3 w-3" />
              Editar
            </button>
          </div>

          <div className="rounded-xl border border-border/60 bg-background/80 p-3.5 text-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Problema a Resolver
              </span>
              <button
                type="button"
                onClick={() => onGoToStep(4)}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 font-medium underline cursor-pointer"
              >
                <Pencil className="h-3 w-3" />
                Editar
              </button>
            </div>
            <p className="text-xs text-foreground/90 line-clamp-3">{data.problema}</p>
          </div>
        </div>

        {/* Editable Prompt/Resumen */}
        <div className="relative mt-5">
          <label className="block text-xs font-semibold text-foreground mb-1.5">
            Prompt final consolidado para la IA (editable):
          </label>
          <textarea
            value={data.resumen}
            onChange={(e) => onChangeResumen(e.target.value)}
            rows={5}
            maxLength={3000}
            aria-label="Resumen editable del diagnóstico"
            className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-foreground/20"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <StepNav
          onBack={onBack}
          onNext={onNext}
          nextLabel="Generar Diagnóstico con IA"
          nextDisabled={!data.resumen.trim()}
        />
      </div>
    </StepShell>
  );
}

/* ─────────── Step 7 — Analizando con IA (Animado) ─────────── */

function StepAnalizando({ submitting, error }: { submitting: boolean; error: string | null }) {
  const [activeMessageIndex, setActiveMessageIndex] = useState(0);

  const aiProgressMessages = [
    {
      title: "Analizando perfil del negocio",
      desc: "Procesando sector, escala e historia reportada...",
    },
    {
      title: "Identificando cuellos de botella",
      desc: "Detectando causas raíz y dependencias operativas...",
    },
    {
      title: "Formulando hoja de ruta de solución",
      desc: "Estructurando pasos estratégicos y tecnológicos...",
    },
    { title: "Generando recomendaciones personalizadas", desc: "Sintetizando informe final..." },
  ];

  useEffect(() => {
    if (error) return;
    const interval = setInterval(() => {
      setActiveMessageIndex((prev) => (prev < aiProgressMessages.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, [error, aiProgressMessages.length]);

  return (
    <StepShell>
      <div className="rounded-3xl border border-border/80 bg-card/80 p-8 sm:p-12 text-center shadow-md backdrop-blur-md">
        {error ? (
          <div className="py-4">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              ✕
            </div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Ocurrió un inconveniente
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">{error}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            {/* Pulsing AI Brain Icon */}
            <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full border border-foreground/20" />
              <div className="absolute inset-2 animate-pulse rounded-full border border-foreground/10" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-background shadow-md">
                <Brain className="h-8 w-8 text-foreground animate-pulse" />
              </div>
            </div>

            <h2 className="text-2xl font-bold tracking-tight">
              {submitting ? "Generando Diagnóstico con IA..." : "¡Análisis completado!"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Procesando los datos de tu MYPE para generar tu hoja de ruta.
            </p>

            {/* AI Rotating Progress List */}
            <div className="mt-8 w-full max-w-sm space-y-3 text-left">
              {aiProgressMessages.map((msg, idx) => {
                const isCurrent = idx === activeMessageIndex;
                const isDone = idx < activeMessageIndex;
                return (
                  <div
                    key={msg.title}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3 transition-all duration-500",
                      isCurrent
                        ? "border-foreground bg-foreground/5 shadow-xs"
                        : isDone
                          ? "border-emerald-500/30 bg-emerald-500/5 text-muted-foreground"
                          : "border-border/40 bg-muted/20 opacity-40",
                    )}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : isCurrent ? (
                        <Loader2 className="h-4 w-4 animate-spin text-foreground" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border border-border" />
                      )}
                    </div>
                    <div>
                      <p className={cn("text-xs font-semibold", isCurrent && "text-foreground")}>
                        {msg.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{msg.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StepShell>
  );
}
