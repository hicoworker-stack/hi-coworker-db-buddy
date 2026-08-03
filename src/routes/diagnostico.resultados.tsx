import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";
import { AIEngine } from "@/lib/ai";
import type {
  AIResponseSchema,
  RootCause,
  RecommendedTool,
  ExpectedBenefit,
  FollowUpQuestion,
  ImplementationPhase,
} from "@/lib/ai";
import { PROBLEM_CATEGORY_LABELS } from "@/lib/ai";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Lightbulb,
  Map,
  Clock,
  Wrench,
  TrendingUp,
  HelpCircle,
  LogOut,
  Send,
  Pencil,
  CheckCircle2,
  Loader2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  CheckSquare,
  Award,
  ChevronRight,
  MessageSquare,
  X,
  Check,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VistaPreviaSolucionModal } from "@/components/solutions-preview";
import { generateDiagnosisTxt, saveDiagnosisTxtToStorage } from "@/lib/diagnosisTxtGenerator";
import { sendAdminNotificationEmailFn } from "@/lib/server-fns";

export const Route = createFileRoute("/diagnostico/resultados")({
  head: () => ({
    meta: [
      { title: "Resultados del diagnóstico — Hi COWORKER" },
      {
        name: "description",
        content: "Análisis IA personalizado para tu negocio.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResultadosDiagnostico,
  validateSearch: (search: Record<string, unknown>) => ({
    problemId: (search.problemId as string) ?? "",
  }),
});

/* ─────────────────── Types ─────────────────── */

type PageState = "loading" | "ready" | "error";

/* ─────────────────── Main component ─────────────────── */

function ResultadosDiagnostico() {
  const router = useRouter();
  const { problemId } = Route.useSearch();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [schema, setSchema] = useState<AIResponseSchema | null>(null);
  const [provider, setProvider] = useState<string>("mock");
  const [durationMs, setDurationMs] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Publish state
  const [publishing, setPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [submitErrorMsg, setSubmitErrorMsg] = useState<string | null>(null);
  const [solicitudEstado, setSolicitudEstado] = useState<string | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  // Toggle for detailed analysis (Section 5)
  const [showFullDetails, setShowFullDetails] = useState(false);

  const checkSolicitudEstado = useCallback(async () => {
    if (!problemId) return;
    try {
      // 1. Check solicitudes_personalizadas in Supabase by problema_id
      const { data: sol } = await supabase
        .from("solicitudes_personalizadas")
        .select("estado")
        .eq("problema_id", problemId)
        .order("creado_en", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (sol) {
        setIsPublished(true);
        setSolicitudEstado(sol.estado || "recibido");
        return;
      }

      // 2. Check problemas in Supabase
      const { data: prob } = await supabase
        .from("problemas")
        .select("estado")
        .eq("id", problemId)
        .maybeSingle();

      if (prob && prob.estado === "publicado") {
        setIsPublished(true);
        setSolicitudEstado("recibido");
        return;
      }

      // 3. Fallback check in local storage mock table
      try {
        const mockSols = JSON.parse(
          localStorage.getItem("sb-mock-table-solicitudes_personalizadas") || "[]",
        );
        const foundSol = mockSols.find(
          (s: { problema_id?: string }) => s.problema_id === problemId,
        );
        if (foundSol) {
          setIsPublished(true);
          setSolicitudEstado(foundSol.estado || "recibido");
          return;
        }

        const mockProbs = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
        const foundProb = mockProbs.find(
          (p: { id: string; estado?: string }) => p.id === problemId,
        );
        if (foundProb && foundProb.estado === "publicado") {
          setIsPublished(true);
          setSolicitudEstado("recibido");
          return;
        }
      } catch {
        // ignore
      }
    } catch (err) {
      console.warn("Check solicitud estado error:", err);
    }
  }, [problemId]);

  useEffect(() => {
    checkSolicitudEstado();

    const handleRefresh = () => checkSolicitudEstado();
    window.addEventListener("solicitud_updated", handleRefresh);
    window.addEventListener("solicitud_created", handleRefresh);
    window.addEventListener("supabase_table_changed", handleRefresh);

    let channelObj: ReturnType<typeof supabase.channel> | null = null;
    try {
      if (typeof supabase.channel === "function") {
        channelObj = supabase
          .channel("public:solicitudes_personalizadas:resultados")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "solicitudes_personalizadas" },
            () => {
              checkSolicitudEstado();
            },
          )
          .subscribe();
      }
    } catch (e) {
      console.warn("Realtime error in resultados:", e);
    }

    return () => {
      window.removeEventListener("solicitud_updated", handleRefresh);
      window.removeEventListener("solicitud_created", handleRefresh);
      window.removeEventListener("supabase_table_changed", handleRefresh);
      if (channelObj && typeof channelObj.unsubscribe === "function") {
        channelObj.unsubscribe();
      }
    };
  }, [problemId, checkSolicitudEstado]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      // ── 1. Auth check ────────────────────────────────────────
      try {
        const { data: sd } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!sd.session) {
          console.log("[Resultados] Operating in resilient local mode.");
        }
      } catch (err) {
        console.warn("[Resultados] Auth check warning:", err);
      }

      // ── 2. Read AI result via AIEngine (sessionStorage) ──────
      if (!problemId) {
        if (mounted) {
          setErrorMsg("No se encontró un ID de diagnóstico en la URL.");
          setPageState("error");
        }
        return;
      }

      const persisted = AIEngine.getPersistedResult(problemId);
      if (persisted?.schema) {
        if (mounted) {
          setSchema(persisted.schema);
          setProvider(persisted.provider);
          setDurationMs(persisted.durationMs);
          setPageState("ready");
        }
      } else {
        // Fallback: load from Supabase database
        (async () => {
          try {
            const { data: sd } = await supabase.auth.getSession();
            const currentUserId = sd?.session?.user?.id;

            const { data: dbData, error: dbErr } = await supabase
              .from("problemas")
              .select("empresa_id, hoja_de_ruta_ia, estado")
              .eq("id", problemId)
              .single();

            if (
              dbData &&
              dbData.empresa_id &&
              currentUserId &&
              dbData.empresa_id !== currentUserId
            ) {
              // Check if user is admin
              const { data: prof } = await supabase
                .from("perfiles")
                .select("rol")
                .eq("id", currentUserId)
                .maybeSingle();
              if (prof?.rol !== "admin") {
                if (mounted) {
                  setErrorMsg("No tienes permiso para acceder a este diagnóstico.");
                  setPageState("error");
                }
                return;
              }
            }

            if (dbErr || !dbData) {
              // Intenta cargar desde la tabla mock local en localStorage
              try {
                const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
                const found = list.find(
                  (p: { id: string; empresa_id?: string; hoja_de_ruta_ia?: string }) =>
                    p.id === problemId &&
                    (!p.empresa_id || !currentUserId || p.empresa_id === currentUserId),
                );
                if (found && found.hoja_de_ruta_ia) {
                  const parsedSchema = JSON.parse(found.hoja_de_ruta_ia);
                  if (mounted) {
                    setSchema(parsedSchema);
                    setProvider("local-fallback");
                    setDurationMs(0);
                    if (found.estado === "publicado") {
                      setIsPublished(true);
                    }
                    setPageState("ready");
                  }
                  return;
                }
              } catch (storageErr) {
                console.warn("No se pudo cargar la copia local del diagnóstico:", storageErr);
              }
              throw new Error(dbErr?.message || "Diagnóstico no encontrado en base de datos.");
            }

            if (dbData.estado === "publicado") {
              setIsPublished(true);
            }

            if (
              (dbData.estado !== "completado" && dbData.estado !== "publicado") ||
              !dbData.hoja_de_ruta_ia
            ) {
              try {
                const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
                const found = list.find(
                  (p: { id: string; hoja_de_ruta_ia?: string }) => p.id === problemId,
                );
                if (found && found.hoja_de_ruta_ia) {
                  const parsedSchema = JSON.parse(found.hoja_de_ruta_ia);
                  if (mounted) {
                    setSchema(parsedSchema);
                    setProvider("local-fallback");
                    setDurationMs(0);
                    setPageState("ready");
                  }
                  return;
                }
              } catch {
                // ignore
              }

              if (mounted) {
                setErrorMsg(
                  "El diagnóstico aún se está procesando. Por favor, espera unos segundos y recarga la página.",
                );
                setPageState("error");
              }
              return;
            }

            const parsedSchema = JSON.parse(dbData.hoja_de_ruta_ia);
            if (mounted) {
              setSchema(parsedSchema);
              setProvider("gemini");
              setDurationMs(0);
              setPageState("ready");
            }
          } catch (err) {
            console.error("[Resultados] Fallback load error:", err);
            if (mounted) {
              setErrorMsg(
                "No se encontraron resultados para este diagnóstico. " +
                  "Es posible que la sesión haya expirado o el enlace sea incorrecto.",
              );
              setPageState("error");
            }
          }
        })();
      }
    })();

    return () => {
      mounted = false;
    };
  }, [problemId]);

  /* ── Publish Handler ── */
  const handlePublish = async () => {
    if (!problemId || publishing || isPublished) return;
    setPublishing(true);
    setSubmitErrorMsg(null);

    try {
      // ── 0. Require an authenticated Supabase session ──────────────────
      // RLS policies enforce `auth.uid() = empresa_id` on both `problemas`
      // and `solicitudes_personalizadas`. Without a valid session, every
      // INSERT is silently rejected by the database. We must detect this
      // early and surface a clear error instead of showing false success.
      const { data: sd, error: sessionErr } = await supabase.auth.getSession();
      if (sessionErr || !sd.session?.user?.id) {
        setSubmitErrorMsg(
          "Debes iniciar sesión para publicar una solicitud. Por favor, inicia sesión y vuelve a intentarlo.",
        );
        return;
      }

      const activeEmpresaId = sd.session.user.id;

      const isValidUUID = (idStr: string | null | undefined): boolean => {
        if (!idStr) return false;
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idStr);
      };

      const userEmail = sd.session.user.email || null;
      const userPhone =
        (sd.session.user.user_metadata?.telefono as string) ||
        (sd.session.user.user_metadata?.phone as string) ||
        null;
      const resolvedEmpresaName = (() => {
        try {
          if (problemId) {
            const persisted = AIEngine.getPersistedResult(problemId);
            if (persisted?.inputPayload?.nombre) return persisted.inputPayload.nombre;
          }
          const direct =
            sessionStorage.getItem("hi_coworker_last_business_name") ||
            localStorage.getItem("hi_coworker_last_business_name");
          if (direct) return direct;

          const lastInput =
            sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
            localStorage.getItem("hi_coworker_last_diagnostic_input");
          if (lastInput) {
            const parsed = JSON.parse(lastInput);
            if (parsed?.nombre) return parsed.nombre;
          }
          const draft = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
          if (draft) {
            const parsed = JSON.parse(draft);
            if (parsed?.data?.nombre) return parsed.data.nombre;
          }
        } catch {
          // ignore
        }
        return (
          (sd.session.user.user_metadata?.nombre_empresa as string) ||
          (sd.session.user.user_metadata?.nombre_completo as string) ||
          sd.session.user.email?.split("@")[0] ||
          "Empresa MYPE"
        );
      })();

      const userName =
        resolvedEmpresaName ||
        (sd.session.user.user_metadata?.nombre_completo as string) ||
        "Empresa MYPE";

      // 1. Ensure profile exists in perfiles table in Supabase
      try {
        const { data: prof } = await supabase
          .from("perfiles")
          .select("id, email, telefono")
          .eq("id", activeEmpresaId)
          .maybeSingle();

        if (!prof) {
          await supabase.from("perfiles").insert({
            id: activeEmpresaId,
            email: userEmail,
            telefono: userPhone,
            nombre_completo: userName,
            nombre_empresa: resolvedEmpresaName,
            rol: "empresa",
          });
        } else {
          const updates: Record<string, unknown> = {};
          if (!prof.email && userEmail) updates.email = userEmail;
          if (!prof.telefono && userPhone) updates.telefono = userPhone;
          if (Object.keys(updates).length > 0) {
            await supabase.from("perfiles").update(updates).eq("id", activeEmpresaId);
          }
        }
      } catch (pe) {
        console.warn("[Publish] Profile check warning:", pe);
      }

      // 2. Ensure problem exists / is updated in problemas table in Supabase.
      // Errors here are fatal: if the row can't be saved, solicitudes will
      // have no valid FK and the admin dashboard won't have context.
      let validProblemId: string | null = problemId || null;
      if (validProblemId && !isValidUUID(validProblemId)) {
        validProblemId = null;
      }

      if (validProblemId) {
        const { data: probExists } = await supabase
          .from("problemas")
          .select("id")
          .eq("id", validProblemId)
          .maybeSingle();

        if (!probExists) {
          let { error: insProbErr } = await supabase.from("problemas").insert({
            id: validProblemId,
            empresa_id: activeEmpresaId,
            titulo: schema?.recommendedSolution?.title || "Diagnóstico de Empresa MYPE",
            descripcion_original: schema?.summary || "Diagnóstico publicado para cotización",
            estado: "publicado",
            resumen_ia: schema?.summary || null,
            hoja_de_ruta_ia: schema ? JSON.stringify(schema) : null,
          });

          // Fallback to "completado" if "publicado" is not accepted by DB enum
          if (
            insProbErr &&
            insProbErr.code === "22P02" &&
            insProbErr.message?.includes("estado_diagnostico")
          ) {
            const { error: retryErr } = await supabase.from("problemas").insert({
              id: validProblemId,
              empresa_id: activeEmpresaId,
              titulo: schema?.recommendedSolution?.title || "Diagnóstico de Empresa MYPE",
              descripcion_original: schema?.summary || "Diagnóstico publicado para cotización",
              estado: "completado",
              resumen_ia: schema?.summary || null,
              hoja_de_ruta_ia: schema ? JSON.stringify(schema) : null,
            });
            insProbErr = retryErr;
          }

          if (insProbErr) {
            // Code 42501 = insufficient_privilege (RLS), 23505 = already exists (safe to ignore)
            if (insProbErr.code === "23505") {
              // Row already exists — not an error, continue.
            } else if (insProbErr.code === "42501" || insProbErr.code === "PGRST301") {
              console.error("[Publish] RLS denied INSERT on problemas:", insProbErr);
              setSubmitErrorMsg(
                `Sin permisos para guardar el diagnóstico (RLS): ${insProbErr.message}. Verifica que tu sesión tenga el rol correcto.`,
              );
              return;
            } else if (insProbErr.code === "22P02") {
              // Invalid UUID — drop the FK reference but continue
              validProblemId = null;
            } else {
              console.error("[Publish] Could not insert problema row:", insProbErr);
              setSubmitErrorMsg(`Error al guardar el diagnóstico: ${insProbErr.message}`);
              return;
            }
          }
        } else {
          let { error: updProbErr } = await supabase
            .from("problemas")
            .update({
              estado: "publicado",
              resumen_ia: schema?.summary || undefined,
              hoja_de_ruta_ia: schema ? JSON.stringify(schema) : undefined,
            })
            .eq("id", validProblemId);

          if (
            updProbErr &&
            updProbErr.code === "22P02" &&
            updProbErr.message?.includes("estado_diagnostico")
          ) {
            const { error: retryUpdErr } = await supabase
              .from("problemas")
              .update({
                estado: "completado",
                resumen_ia: schema?.summary || undefined,
                hoja_de_ruta_ia: schema ? JSON.stringify(schema) : undefined,
              })
              .eq("id", validProblemId);
            updProbErr = retryUpdErr;
          }

          if (updProbErr && updProbErr.code !== "42501") {
            // Non-RLS update error: log but do not block
            console.warn("[Publish] Could not update problema row:", updProbErr.message);
          }
        }
      }

      // 2.5 Prevent duplicate publication check in Supabase before insertion
      if (validProblemId) {
        const { data: existingSol } = await supabase
          .from("solicitudes_personalizadas")
          .select("id, estado")
          .eq("problema_id", validProblemId)
          .maybeSingle();

        if (existingSol) {
          setIsPublished(true);
          setSolicitudEstado(existingSol.estado || "recibido");
          setShowConfirmationModal(true);
          setPublishSuccess(true);
          return;
        }
      }

      // 3. Insert into solicitudes_personalizadas — this is the critical write
      // that feeds ProyectosSolicitadosAdmin. Any error here must be surfaced.
      const { error: solErr } = await supabase.from("solicitudes_personalizadas").insert({
        empresa_id: activeEmpresaId,
        problema_id: validProblemId,
        descripcion:
          schema?.recommendedSolution?.description ||
          schema?.summary ||
          "Diagnóstico publicado para cotización",
        estado: "recibido",
      });

      if (solErr) {
        if (solErr.code === "23505") {
          // Duplicate — treat as already published, continue to success.
          setIsPublished(true);
          setShowConfirmationModal(true);
          setPublishSuccess(true);
          return;
        } else if (solErr.code === "42501" || solErr.code === "PGRST301") {
          console.error("[Publish] RLS denied INSERT on solicitudes_personalizadas:", solErr);
          setSubmitErrorMsg(
            `Sin permisos para publicar la solicitud (RLS): ${solErr.message}. Verifica que tu sesión tenga el rol correcto.`,
          );
          return;
        } else if (solErr.code === "23503" && validProblemId) {
          // FK violation — retry without the problema_id reference
          const { error: fallbackSolErr } = await supabase
            .from("solicitudes_personalizadas")
            .insert({
              empresa_id: activeEmpresaId,
              problema_id: null,
              descripcion:
                schema?.recommendedSolution?.description ||
                schema?.summary ||
                "Diagnóstico publicado para cotización",
              estado: "recibido",
            });
          if (fallbackSolErr && fallbackSolErr.code !== "23505") {
            console.error("[Publish] Fallback solicitud insert failed:", fallbackSolErr);
            setSubmitErrorMsg(`No se pudo guardar la solicitud: ${fallbackSolErr.message}`);
            return;
          }
        } else {
          console.error("[Publish] Could not create solicitud:", solErr);
          setSubmitErrorMsg(`No se pudo publicar la solicitud: ${solErr.message}`);
          return;
        }
      }

      // ── Both writes confirmed. Now update local state and dispatch events. ──

      // Dispatch real-time events for immediate UI update in Admin Dashboard
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("solicitud_created", {
            detail: { empresaId: activeEmpresaId, problemId: validProblemId },
          }),
        );
        window.dispatchEvent(
          new CustomEvent("supabase_table_changed", {
            detail: { table: "solicitudes_personalizadas" },
          }),
        );
      }

      try {
        const list = JSON.parse(localStorage.getItem("sb-mock-table-problemas") || "[]");
        const idx = list.findIndex((p: { id: string }) => p.id === problemId);
        if (idx !== -1) {
          list[idx].estado = "publicado";
          localStorage.setItem("sb-mock-table-problemas", JSON.stringify(list));
        }

        const solList = JSON.parse(
          localStorage.getItem("sb-mock-table-solicitudes_personalizadas") || "[]",
        );
        if (!solList.some((s: { problema_id?: string }) => s.problema_id === problemId)) {
          solList.push({
            id: `sol_${Date.now()}`,
            empresa_id: activeEmpresaId,
            problema_id: validProblemId || problemId,
            descripcion:
              schema?.recommendedSolution?.description ||
              schema?.summary ||
              "Diagnóstico publicado",
            estado: "recibido",
            creado_en: new Date().toISOString(),
          });
          localStorage.setItem("sb-mock-table-solicitudes_personalizadas", JSON.stringify(solList));
        }
      } catch (e) {
        console.warn("Local storage backup warning:", e);
      }

      // Generate automatic TXT summary and save to persistent storage for admin download
      console.log("[PUBLICAR_SOLICITUD] Paso 2: Generando archivo TXT del diagnóstico...");
      const txtSummary = generateDiagnosisTxt(schema, {
        empresaNombre: userName || "Empresa MYPE",
        fecha: new Date().toISOString(),
        problemaPrincipal: schema?.summary || "Diagnóstico publicado para cotización",
        resumenEjecutivo: schema?.summary,
        solucionTitulo: schema?.recommendedSolution?.title,
        solucionDescripcion: schema?.recommendedSolution?.description,
      });

      console.log(
        `[PUBLICAR_SOLICITUD] Paso 3: Resumen TXT generado exitosamente (${txtSummary.length} caracteres). Guardando en almacenamiento...`,
      );

      if (validProblemId) {
        saveDiagnosisTxtToStorage(validProblemId, txtSummary);
      }
      saveDiagnosisTxtToStorage(activeEmpresaId, txtSummary);
      saveDiagnosisTxtToStorage(`sol_${activeEmpresaId}_${validProblemId || "draft"}`, txtSummary);

      // Send automated email notification to admin (hicoworker@gmail.com) from backend
      try {
        const cleanEmpresaName =
          (userName || "empresa")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]/g, "_")
            .replace(/_+/g, "_")
            .replace(/^_+|_+$/g, "") || "empresa";

        const currentDateStr = new Date().toISOString().split("T")[0];
        const formattedDateStr = new Date().toLocaleDateString("es-PE", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        const targetFileName = `diagnostico-${cleanEmpresaName}-${currentDateStr}.txt`;
        console.log(
          `[PUBLICAR_SOLICITUD] Paso 4: Invocando sendAdminNotificationEmailFn a hicoworker@gmail.com con adjunto "${targetFileName}"...`,
        );

        const emailResult = await sendAdminNotificationEmailFn({
          data: {
            empresaId: activeEmpresaId,
            empresaNombre: userName || "Empresa MYPE",
            contactoNombre: userName || "Contacto MYPE",
            correo: userEmail || "No especificado",
            telefono: userPhone || "No especificado",
            fechaRegistro: formattedDateStr,
            txtContent: txtSummary,
            fileName: targetFileName,
          },
        });

        if (emailResult.success) {
          console.log(
            `[PUBLICAR_SOLICITUD] Paso 5: ¡ÉXITO! Correo de notificación enviado correctamente a hicoworker@gmail.com (ID Resend: ${emailResult.emailId})`,
          );
        } else {
          console.error(
            "[PUBLICAR_SOLICITUD] ERROR en envío de correo a hicoworker@gmail.com:",
            emailResult.error || emailResult.warning,
          );
        }
      } catch (emailErr) {
        console.error(
          "[PUBLICAR_SOLICITUD] EXCEPCIÓN en invocación de sendAdminNotificationEmailFn:",
          emailErr,
        );
        // Error when sending notification email must NEVER stop publication or modal display
      }

      setIsPublished(true);
      setPublishSuccess(true);
      setShowConfirmationModal(true);
    } catch (err) {
      console.error("Publish error:", err);
      setSubmitErrorMsg("Error inesperado al publicar. Inténtalo nuevamente.");
    } finally {
      setPublishing(false);
    }
  };

  /* ── Loading ── */
  if (pageState === "loading") {
    return (
      <PageShell>
        <GlobalLoadingScreen
          fullScreen={false}
          text="Analizando diagnóstico y generando informe ejecutivo"
        />
      </PageShell>
    );
  }

  /* ── Error ── */
  if (pageState === "error" || !schema) {
    return (
      <PageShell>
        <div className="mx-auto mt-16 max-w-md rounded-2xl border border-border/60 bg-card/40 p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-destructive/70" />
          <h1 className="mt-4 text-xl font-semibold">No se pudieron cargar los resultados</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {errorMsg ?? "Ocurrió un error inesperado."}
          </p>
          <Link
            to="/diagnostico"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background"
          >
            Volver al diagnóstico
          </Link>
        </div>
      </PageShell>
    );
  }

  /* ── Executive Data Extraction ── */

  // 1. Estado general (1 frase)
  const rawSummary =
    schema.summary ||
    "El negocio presenta oportunidades clave para optimizar procesos y aumentar ventas.";
  const summaryFrase = rawSummary.split(".")[0].trim() + ".";

  // 2. Los 3 problemas más importantes
  const topProblems = (
    schema.rootCauses && schema.rootCauses.length > 0
      ? schema.rootCauses.slice(0, 3)
      : [
          {
            id: "1",
            description: "Procesos manuales repetitivos que reducen la productividad.",
            impact: "Alto",
          },
          {
            id: "2",
            description: "Falta de seguimiento estructurado a clientes y oportunidades de venta.",
            impact: "Alto",
          },
          {
            id: "3",
            description: "Poca visibilidad de datos para tomar decisiones rápidas.",
            impact: "Medio",
          },
        ]
  ).map((p, idx) => ({
    num: idx + 1,
    desc: p.description,
    impact: p.impact || "Alto",
  }));

  // 3. Las 3 acciones prioritarias recomendadas por la IA
  const rawActions: Array<{ title: string; detail: string }> = [];
  if (schema.implementationPlan?.phases?.length) {
    schema.implementationPlan.phases.slice(0, 3).forEach((phase) => {
      const mainAction = phase.actions?.[0] || phase.description || phase.title;
      rawActions.push({
        title: phase.title,
        detail: mainAction,
      });
    });
  }
  if (rawActions.length < 3) {
    const fallbackActions = [
      {
        title: "Automatización de captura de clientes",
        detail: "Centralizar consultas en WhatsApp/Web a un registro ordenado.",
      },
      {
        title: "Implementación de flujo de ventas ligero",
        detail: "Estructurar seguimiento rápido a cotizaciones y prospectos.",
      },
      {
        title: "Tablero simple de control operativo",
        detail: "Medir tiempos y entregas de forma automática semanalmente.",
      },
    ];
    while (rawActions.length < 3) {
      rawActions.push(fallbackActions[rawActions.length]);
    }
  }
  const topActions = rawActions.slice(0, 3);

  // 4. Beneficios esperados
  const primaryBenefit =
    schema.expectedBenefits?.[0]?.description || schema.recommendedSolution.description;
  const roiValue =
    schema.recommendedSolution.estimatedROI ||
    schema.expectedBenefits?.[0]?.metric ||
    "+25% en eficiencia operativa";
  const timeFrame =
    schema.recommendedSolution.timeToImplement ||
    schema.implementationPlan?.totalDuration ||
    "2 a 3 semanas";

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8 pb-28 md:pb-12">
        {/* ── Top Header Bar ── */}
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <CategoryBadge category={schema.problemCategory} />
            <ProviderBadge provider={provider} durationMs={durationMs} />
          </div>
        </div>

        {/* ── Title Banner ── */}
        <div className="mt-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-4 w-4" />
            <span>Informe Ejecutivo para Emprendedores</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {schema.recommendedSolution.title || "Diagnóstico de Negocio"}
          </h1>
        </div>

        {/* ── Success Toast Banner ── */}
        {publishSuccess && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-700 dark:text-emerald-300 animate-in fade-in-0 duration-300 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
            <div className="text-xs">
              <p className="font-bold text-sm">¡Solicitud publicada con éxito!</p>
              <p>Redirigiendo a tu panel de control...</p>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            1. ESTADO GENERAL DEL NEGOCIO (1 frase)
            ════════════════════════════════════════════════════════════════ */}
        <section className="mb-5 rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono pb-3 border-b border-border/50">
            <Award className="h-4 w-4 text-amber-500" />
            <span>1. Estado General del Negocio</span>
          </div>
          <p className="mt-3 text-sm sm:text-base font-semibold leading-snug text-foreground">
            "{summaryFrase}"
          </p>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            2. LOS 3 PROBLEMAS MÁS IMPORTANTES
            ════════════════════════════════════════════════════════════════ */}
        <section className="mb-5 rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono mb-3">
            <ShieldAlert className="h-4 w-4 text-destructive/80" />
            <span>2. Los 3 Problemas Más Importantes</span>
          </div>

          <div className="space-y-2.5">
            {topProblems.map((item) => (
              <div
                key={item.num}
                className="flex items-start gap-3 rounded-xl border border-border/50 bg-background/60 p-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive font-bold text-xs">
                  {item.num}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-foreground leading-snug">
                    {item.desc}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                  {item.impact}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            3. LAS 3 ACCIONES PRIORITARIAS RECOMENDADAS POR LA IA
            ════════════════════════════════════════════════════════════════ */}
        <section className="mb-5 rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono mb-3">
            <CheckSquare className="h-4 w-4 text-emerald-500" />
            <span>3. Las 3 Acciones Prioritarias</span>
          </div>

          <div className="space-y-2.5">
            {topActions.map((act, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-border/50 bg-background p-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background font-bold text-xs">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-foreground leading-snug">
                    {act.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-snug">{act.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            4. BENEFICIO ESPERADO DE APLICAR ESTAS ACCIONES
            ════════════════════════════════════════════════════════════════ */}
        <section className="mb-6 rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono mb-3">
            <TrendingUp className="h-4 w-4 text-blue-500" />
            <span>4. Beneficio Esperado</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="rounded-xl border border-border/50 bg-background p-3">
              <span className="text-[10px] font-semibold text-muted-foreground block">
                Impacto Estimado
              </span>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {roiValue}
              </p>
            </div>
            <div className="rounded-xl border border-border/50 bg-background p-3">
              <span className="text-[10px] font-semibold text-muted-foreground block">
                Plazo de Entrega
              </span>
              <p className="text-sm font-bold text-foreground mt-0.5">{timeFrame}</p>
            </div>
          </div>

          <div className="rounded-xl border border-border/50 bg-muted/30 p-3">
            <p className="text-xs font-medium text-foreground leading-relaxed">
              <span className="font-bold">Resultado directo:</span> {primaryBenefit}
            </p>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            PRIMARY ACTION BUTTONS BLOCK & STATUS CARD
            ════════════════════════════════════════════════════════════════ */}
        {solicitudEstado === "en_revision" ||
        solicitudEstado === "en_evaluacion" ||
        solicitudEstado === "asignado" ||
        solicitudEstado === "en_progreso" ||
        solicitudEstado === "aprobado" ||
        solicitudEstado === "entregado" ? (
          <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 space-y-5 shadow-sm animate-in fade-in-0 duration-300">
            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                  Solicitud Revisada por el Equipo
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-emerald-800 dark:text-emerald-200 font-medium">
                  ✅ Hemos revisado tu solicitud. Tu solución ya está en proceso de planificación y
                  uno de nuestros asesores se comunicará contigo lo antes posible para iniciar la
                  construcción de la solución.
                </p>
              </div>
            </div>

            {/* Visual Progress Indicator Stepper */}
            <div className="pt-4 border-t border-emerald-500/20">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block mb-3">
                Progreso de tu Solución:
              </span>
              <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-2">
                {[
                  {
                    key: "enviada",
                    label: "Solicitud enviada",
                    active:
                      (solicitudEstado as string) === "recibido" ||
                      (solicitudEstado as string) === "publicado",
                  },
                  {
                    key: "revisada",
                    label: "Revisada",
                    active:
                      (solicitudEstado as string) === "en_revision" ||
                      (solicitudEstado as string) === "en_evaluacion",
                  },
                  {
                    key: "planificacion",
                    label: "En planificación",
                    active: (solicitudEstado as string) === "asignado",
                  },
                  {
                    key: "contacto",
                    label: "Contacto",
                    active: (solicitudEstado as string) === "en_revision_contacto",
                  },
                  {
                    key: "desarrollo",
                    label: "Solución en desarrollo",
                    active:
                      (solicitudEstado as string) === "en_progreso" ||
                      (solicitudEstado as string) === "aprobado" ||
                      (solicitudEstado as string) === "entregado",
                  },
                ].map((step, idx, arr) => (
                  <div key={step.key} className="flex items-center gap-1.5 shrink-0">
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                        step.active
                          ? "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400 scale-105"
                          : "bg-emerald-500/15 text-emerald-900/60 dark:text-emerald-200/50"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-black/10 dark:bg-white/20 flex items-center justify-center text-[10px] font-extrabold">
                        {idx + 1}
                      </span>
                      <span>{step.label}</span>
                    </div>
                    {idx < arr.length - 1 && (
                      <ChevronRight className="h-3.5 w-3.5 text-emerald-600/30 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-6 flex flex-col gap-3 p-5 rounded-2xl border border-foreground/15 bg-muted/30">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  ¿Quieres implementar estas soluciones?
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Publica tu solicitud gratis para recibir propuestas de expertos.
                </p>
              </div>

              <VistaPreviaSolucionModal
                input={{
                  solutionTitle: schema.recommendedSolution.title,
                  solutionDescription: schema.recommendedSolution.description,
                  solutionType: schema.recommendedSolution.type,
                  businessName: (() => {
                    try {
                      if (problemId) {
                        const persisted = AIEngine.getPersistedResult(problemId);
                        if (persisted?.inputPayload?.nombre) {
                          return persisted.inputPayload.nombre;
                        }
                        const pList = JSON.parse(
                          localStorage.getItem("sb-mock-table-problemas") || "[]",
                        );
                        const found = pList.find(
                          (p: { id: string; nombre_empresa?: string }) => p.id === problemId,
                        );
                        if (found?.nombre_empresa) return found.nombre_empresa;
                      }
                      const directName =
                        sessionStorage.getItem("hi_coworker_last_business_name") ||
                        localStorage.getItem("hi_coworker_last_business_name");
                      if (directName) return directName;

                      const lastInput =
                        sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
                        localStorage.getItem("hi_coworker_last_diagnostic_input");
                      if (lastInput) {
                        const parsed = JSON.parse(lastInput);
                        if (parsed?.nombre) return parsed.nombre;
                      }
                      const draft = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
                      if (draft) {
                        const parsed = JSON.parse(draft);
                        if (parsed?.data?.nombre) return parsed.data.nombre;
                      }
                    } catch {
                      // ignore
                    }
                    return undefined;
                  })(),
                  organizationType: (() => {
                    try {
                      if (problemId) {
                        const persisted = AIEngine.getPersistedResult(problemId);
                        if (persisted?.inputPayload?.tipoOrganizacion) {
                          return persisted.inputPayload.tipoOrganizacion;
                        }
                        const pList = JSON.parse(
                          localStorage.getItem("sb-mock-table-problemas") || "[]",
                        );
                        const found = pList.find(
                          (p: { id: string; sector?: string }) => p.id === problemId,
                        );
                        if (found?.sector) {
                          const parts = found.sector.split("·");
                          if (parts[0]?.trim()) return parts[0].trim();
                        }
                      }
                      const lastInput =
                        sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
                        localStorage.getItem("hi_coworker_last_diagnostic_input");
                      if (lastInput) {
                        const parsed = JSON.parse(lastInput);
                        if (parsed?.tipoOrganizacion) return parsed.tipoOrganizacion;
                      }
                      const draft = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
                      if (draft) {
                        const parsed = JSON.parse(draft);
                        if (parsed?.data?.tipoOrganizacion) return parsed.data.tipoOrganizacion;
                      }
                    } catch {
                      // ignore
                    }
                    return undefined;
                  })(),
                  businessSector: (() => {
                    try {
                      if (problemId) {
                        const persisted = AIEngine.getPersistedResult(problemId);
                        if (persisted?.inputPayload?.rubro) {
                          return persisted.inputPayload.rubro;
                        }
                        const pList = JSON.parse(
                          localStorage.getItem("sb-mock-table-problemas") || "[]",
                        );
                        const found = pList.find(
                          (p: { id: string; sector?: string }) => p.id === problemId,
                        );
                        if (found?.sector) {
                          const parts = found.sector.split("·");
                          if (parts[1]?.trim()) return parts[1].trim();
                        }
                      }
                      const lastInput =
                        sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
                        localStorage.getItem("hi_coworker_last_diagnostic_input");
                      if (lastInput) {
                        const parsed = JSON.parse(lastInput);
                        if (parsed?.rubro) return parsed.rubro;
                      }
                      const draft = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
                      if (draft) {
                        const parsed = JSON.parse(draft);
                        if (parsed?.data?.rubro) return parsed.data.rubro;
                      }
                    } catch {
                      // ignore
                    }
                    return undefined;
                  })(),
                  problemSummary: schema.summary,
                  expectedBenefits: schema.expectedBenefits,
                  implementationPlan: schema.implementationPlan,
                  rootCauses: schema.rootCauses,
                  recommendedTools: schema.recommendedTools,
                  estimatedROI: schema.recommendedSolution.estimatedROI,
                  timeToImplement: schema.recommendedSolution.timeToImplement,
                }}
                triggerLabel="Ver demostración"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <Link
                to="/diagnostico"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-all w-full sm:w-auto cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar datos
              </Link>

              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing || isPublished}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-6 text-sm font-bold text-background transition-all hover:opacity-90 active:scale-[0.98] shadow-md w-full sm:flex-1 cursor-pointer disabled:opacity-75"
              >
                {publishing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publicando solicitud...
                  </>
                ) : isPublished ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Solicitud publicada
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Publicar solicitud a Expertos
                  </>
                )}
              </button>
            </div>

            {submitErrorMsg && (
              <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                {submitErrorMsg}
              </p>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            5. BOTÓN OPCIONAL PARA VER EL ANÁLISIS DETALLADO
            ════════════════════════════════════════════════════════════════ */}
        <section className="border-t border-border/60 pt-4">
          <button
            type="button"
            onClick={() => setShowFullDetails(!showFullDetails)}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/40 transition-all text-xs font-bold text-foreground cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span>
                5.{" "}
                {showFullDetails ? "Ocultar Análisis Detallado" : "Ver Análisis Detallado Completo"}
              </span>
            </span>
            {showFullDetails ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>

          {showFullDetails && (
            <div className="mt-5 space-y-5 animate-in fade-in-0 duration-200">
              {/* Full Executive Summary */}
              <SectionCard
                icon={<Sparkles className="h-4 w-4" />}
                title="Resumen completo del diagnóstico"
              >
                <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                  {schema.summary}
                </p>
              </SectionCard>

              {/* All Root Causes */}
              {schema.rootCauses.length > 0 && (
                <SectionCard
                  icon={<Lightbulb className="h-4 w-4" />}
                  title="Todas las causas raíz identificadas"
                >
                  <div className="grid gap-2">
                    {schema.rootCauses.map((cause) => (
                      <RootCauseCard key={cause.id} cause={cause} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Phased Plan */}
              {schema.implementationPlan.phases.length > 0 && (
                <SectionCard
                  icon={<Map className="h-4 w-4" />}
                  title="Plan de implementación técnico por fases"
                >
                  <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Duración total: {schema.implementationPlan.totalDuration}
                    </span>
                    {schema.implementationPlan.estimatedBudget.max > 0 && (
                      <span>
                        Presupuesto estimado: {schema.implementationPlan.estimatedBudget.currency}{" "}
                        {schema.implementationPlan.estimatedBudget.min.toLocaleString()}–
                        {schema.implementationPlan.estimatedBudget.max.toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div className="grid gap-4">
                    {schema.implementationPlan.phases.map((phase) => (
                      <PhaseCard key={phase.phase} phase={phase} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Recommended tools */}
              {schema.recommendedTools.length > 0 && (
                <SectionCard
                  icon={<Wrench className="h-4 w-4" />}
                  title="Herramientas recomendadas"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {schema.recommendedTools.map((tool, i) => (
                      <ToolCard key={`${tool.name}-${i}`} tool={tool} />
                    ))}
                  </div>
                </SectionCard>
              )}

              {/* Follow-up questions */}
              {schema.followUpQuestions.length > 0 && (
                <SectionCard
                  icon={<HelpCircle className="h-4 w-4" />}
                  title="Preguntas de profundización"
                >
                  <div className="grid gap-2">
                    {schema.followUpQuestions.map((q) => (
                      <FollowUpCard key={q.id} question={q} />
                    ))}
                  </div>
                </SectionCard>
              )}
            </div>
          )}
        </section>
      </div>

      {/* ── Sticky Mobile Bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/80 bg-background/95 backdrop-blur-md p-3 shadow-lg md:hidden">
        <div className="flex items-center gap-2 max-w-lg mx-auto">
          <Link
            to="/diagnostico"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background px-3 text-xs font-semibold text-muted-foreground hover:text-foreground active:scale-[0.98]"
            aria-label="Editar datos"
          >
            <Pencil className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing || isPublished}
            className="flex-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background transition-all hover:opacity-90 active:scale-[0.98] shadow-md cursor-pointer disabled:opacity-75"
          >
            {publishing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPublished ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Solicitud publicada
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Publicar a Expertos
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Modal de Confirmación de Solicitud Publicada (Glassmorphism & Sequential Motion) ── */}
      <AnimatePresence>
        {showConfirmationModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{
                duration: 0.35,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative w-full max-w-[460px] rounded-3xl border border-white/10 dark:border-white/15 bg-card/85 dark:bg-card/90 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl text-center space-y-5 my-auto overflow-hidden"
            >
              {/* Botón X de Cierre */}
              <button
                type="button"
                onClick={() => setShowConfirmationModal(false)}
                className="absolute top-4 right-4 rounded-full p-1.5 text-muted-foreground/70 hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                aria-label="Cerrar modal"
              >
                <X className="h-4 w-4" />
              </button>

              {/* 1. Icono Outline Minimalista */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, delay: 0.05 }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 shadow-2xs"
              >
                <CheckCircle2 className="h-7 w-7 stroke-[1.75]" />
              </motion.div>

              {/* 2. Encabezado */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.12 }}
                className="space-y-1"
              >
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  Solicitud enviada
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Tu proyecto ya ingresó a nuestra cola de revisión.
                </p>
              </motion.div>

              {/* 3. Flujo del Proyecto (Timeline Minimalista) */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.19 }}
                className="rounded-2xl border border-border/60 bg-muted/20 p-4 text-left"
              >
                <div className="relative pl-6 space-y-3 text-xs">
                  {/* Línea vertical conectora */}
                  <div className="absolute left-[9px] top-2 bottom-2 w-px bg-border/80" />

                  {/* Paso 1: Completado / Activo */}
                  <div className="relative flex items-center justify-between gap-2">
                    <div className="absolute -left-6 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-500">
                      <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                    </div>
                    <span className="font-semibold text-foreground">Solicitud recibida</span>
                    <span className="text-[10px] font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      En curso
                    </span>
                  </div>

                  {/* Paso 2 */}
                  <div className="relative flex items-center gap-2 text-muted-foreground/80">
                    <div className="absolute -left-6 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-muted border border-border/70 text-muted-foreground/50">
                      <Circle className="h-2 w-2 stroke-[2]" />
                    </div>
                    <span>Revisión técnica</span>
                  </div>

                  {/* Paso 3 */}
                  <div className="relative flex items-center gap-2 text-muted-foreground/80">
                    <div className="absolute -left-6 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-muted border border-border/70 text-muted-foreground/50">
                      <Circle className="h-2 w-2 stroke-[2]" />
                    </div>
                    <span>Asignación de experto</span>
                  </div>

                  {/* Paso 4 */}
                  <div className="relative flex items-center gap-2 text-muted-foreground/80">
                    <div className="absolute -left-6 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-muted border border-border/70 text-muted-foreground/50">
                      <Circle className="h-2 w-2 stroke-[2]" />
                    </div>
                    <span>Inicio del desarrollo</span>
                  </div>
                </div>
              </motion.div>

              {/* 4. Tiempo Estimado */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.26 }}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/50 bg-muted/30 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2 text-muted-foreground font-medium">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground/80 shrink-0 stroke-[1.75]" />
                  <span>Tiempo estimado de respuesta</span>
                </div>
                <span className="font-semibold text-foreground shrink-0">
                  Menos de 24 horas hábiles.
                </span>
              </motion.div>

              {/* 5. Mensaje Principal & Contacto Rápido */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.33 }}
                className="space-y-2 text-center"
              >
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Hemos recibido tu solicitud. Muy pronto uno de nuestros expertos se comunicará
                  contigo mediante los datos que registraste.
                </p>
                <p className="text-[11px] text-muted-foreground/80">
                  ¿Necesitas una respuesta más rápida? Contáctanos directamente por WhatsApp.
                </p>
              </motion.div>

              {/* 6. Botones de Acción */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.4 }}
                className="space-y-2 pt-1"
              >
                <a
                  href="https://wa.me/51929533430?text=Hola%2C%20ya%20envi%C3%A9%20mi%20diagn%C3%B3stico%20IA%20de%20mi%20negocio.%20%C2%BFPodr%C3%ADas%20ayudarme%20a%20tener%20la%20soluci%C3%B3n%20en%20menos%20tiempo%2C%20por%20favor%3F"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-background hover:opacity-90 font-bold text-xs transition-all shadow-xs active:scale-[0.98] cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5 stroke-[2]" />
                  <span>Contactar por WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => router.navigate({ to: "/dashboard" })}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Volver a mi Dashboard</span>
                </button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}

/* ═══════════════════════ Layout & Helper components ═══════════════════════ */

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Hi COWORKER — Inicio">
            <Logo size={52} priority className="h-13 w-13 shrink-0 object-contain" />
            <span className="text-sm font-bold tracking-tight">Hi COWORKER</span>
          </Link>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              localStorage.removeItem("hi_coworker_local_user_id");
              localStorage.setItem("sb-mock-session", "none");
              window.location.assign("/login");
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all cursor-pointer"
            title="Cerrar sesión"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </header>
      {children}
    </div>
  );
}

function SectionCard({
  icon,
  title,
  children,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border/60 bg-card p-5 shadow-2xs", className)}>
      <div className="mb-3 flex items-center gap-2 text-xs font-bold text-foreground">
        <span className="text-muted-foreground">{icon}</span>
        {title}
      </div>
      {children}
    </div>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const label =
    PROBLEM_CATEGORY_LABELS[category as keyof typeof PROBLEM_CATEGORY_LABELS] ?? category;
  return (
    <span className="rounded-full border border-border/60 bg-muted/50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
      {label}
    </span>
  );
}

function ProviderBadge({ provider, durationMs }: { provider: string; durationMs: number }) {
  if (provider !== "mock" && !import.meta.env.DEV) return null;
  return (
    <span className="rounded-full border border-border/40 bg-muted/30 px-2 py-0.5 font-mono text-[10px] text-muted-foreground/60">
      {provider} · {(durationMs / 1000).toFixed(1)}s
    </span>
  );
}

function RootCauseCard({ cause }: { cause: RootCause }) {
  const impactColor: Record<string, string> = {
    Alto: "text-destructive",
    Medio: "text-amber-500",
    Bajo: "text-emerald-500",
  };
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background p-3">
      <Lightbulb
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          impactColor[cause.impact] ?? "text-muted-foreground",
        )}
      />
      <div>
        <p className="text-xs leading-relaxed text-foreground font-medium">{cause.description}</p>
        <span className="mt-1 inline-block text-[10px] font-semibold text-muted-foreground">
          Impacto: {cause.impact}
        </span>
      </div>
    </div>
  );
}

function PhaseCard({ phase }: { phase: ImplementationPhase }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted font-mono text-xs font-bold text-foreground">
          {phase.phase}
        </div>
        <div className="mt-1 w-px flex-1 bg-border/40" />
      </div>
      <div className="pb-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-xs font-bold">{phase.title}</h3>
          <span className="font-mono text-[10px] text-muted-foreground">{phase.duration}</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{phase.description}</p>
        {phase.actions.length > 0 && (
          <ul className="mt-2 space-y-1">
            {phase.actions.map((action, i) => (
              <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <span className="mt-0.5 text-muted-foreground/40">›</span>
                {action}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ToolCard({ tool }: { tool: RecommendedTool }) {
  const costColor: Record<string, string> = {
    Gratis: "text-emerald-600 dark:text-emerald-400",
    Freemium: "text-amber-600 dark:text-amber-400",
    Pago: "text-muted-foreground",
  };
  return (
    <div className="rounded-xl border border-border/50 bg-background p-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xs font-bold text-foreground">{tool.name}</h3>
        <span className={cn("shrink-0 text-[10px] font-semibold", costColor[tool.cost])}>
          {tool.cost}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{tool.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {tool.category}
        </span>
        {tool.url && (
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-semibold text-foreground hover:underline"
          >
            Ver sitio →
          </a>
        )}
      </div>
    </div>
  );
}

function FollowUpCard({ question }: { question: FollowUpQuestion }) {
  return (
    <div className="rounded-xl border border-border/40 bg-background p-3">
      <p className="text-xs font-semibold text-foreground">{question.question}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{question.purpose}</p>
    </div>
  );
}
