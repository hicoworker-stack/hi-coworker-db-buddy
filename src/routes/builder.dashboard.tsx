import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef, type ChangeEvent } from "react";
import { Logo } from "@/components/Logo";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";
import { supabase } from "@/integrations/supabase/client";
import { evaluateBuilderFn, type BuilderEvaluationResult } from "@/lib/server-fns";
import { NotificationsPopover } from "@/components/expert/NotificationsPopover";
import { ExpertPanel } from "@/components/expert/ExpertPanel";
import { OnboardingTimeline } from "@/components/expert/OnboardingTimeline";
import { dispatchOnboardingNotification } from "@/lib/notifications";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  BrainCircuit,
  Code2,
  CheckCircle2,
  Users,
  Clock,
  LogOut,
  Send,
  FileText,
  Building2,
  Check,
  AlertCircle,
  Upload,
  RefreshCw,
  Award,
  User,
  Plus,
  X,
  XCircle,
  RotateCcw,
  FileCheck2,
  Paperclip,
  BookOpen,
  LayoutDashboard,
  Zap,
  Briefcase,
  Rocket,
  Cpu,
  MessageSquare,
  Repeat,
  Wand2,
} from "lucide-react";

export const Route = createFileRoute("/builder/dashboard")({
  head: () => ({
    meta: [
      { title: "Red de Creadores — Hi COWORKER" },
      {
        name: "description",
        content:
          "Plataforma para creadores y desarrolladores de Inteligencia Artificial y Automatización.",
      },
    ],
  }),
  component: BuilderDashboardPage,
});

const STORAGE_DRAFT_KEY = "hicoworker_builder_onboarding_draft_v2";

interface OnboardingFormData {
  nombreCompleto: string;
  telefono: string;
  linkedinUrl: string;
  githubUrl: string;
  especialidad: string;
  anosExperiencia: string;
  tecnologias: string[];
  customTechInput: string;
  cvFileName: string;
  cvFileDataUrl: string;
  cvText: string;
  portafolioFileName: string;
  portafolioFileDataUrl: string;
  portafolioUrl: string;
  proyectoComplejo: string;
  solucionMype: string;
  experienciaProblemas: string;
  disponibilidad: string;
  motivacion: string;
}

const DEFAULT_FORM_DATA: OnboardingFormData = {
  nombreCompleto: "",
  telefono: "",
  linkedinUrl: "",
  githubUrl: "",
  especialidad: "Fullstack AI Engineer",
  anosExperiencia: "3 a 5 años",
  tecnologias: ["React", "TypeScript", "Python", "Supabase", "Gemini API"],
  customTechInput: "",
  cvFileName: "",
  cvFileDataUrl: "",
  cvText: "",
  portafolioFileName: "",
  portafolioFileDataUrl: "",
  portafolioUrl: "",
  proyectoComplejo: "",
  solucionMype: "",
  experienciaProblemas: "",
  disponibilidad: "10 a 20 horas / semana",
  motivacion: "",
};

const PRESET_SPECIALTIES = [
  {
    id: "Fullstack AI Engineer",
    title: "Fullstack AI Engineer",
    icon: Cpu,
    desc: "Desarrollo de apps web/móviles con IA integrada.",
  },
  {
    id: "AI & Automation Specialist",
    title: "AI & Automation Specialist",
    icon: Zap,
    desc: "Automatización de procesos con N8N, Make y Python.",
  },
  {
    id: "Frontend & UI/UX Developer",
    title: "Frontend & UI/UX",
    icon: Code2,
    desc: "Interfaces web modernas y de alta velocidad con React.",
  },
  {
    id: "Backend & Database Architect",
    title: "Backend & Supabase",
    icon: BrainCircuit,
    desc: "Arquitecturas escalables, PostgreSQL y APIs.",
  },
];

const PRESET_TECHS = [
  "React",
  "TypeScript",
  "Python",
  "Node.js",
  "Supabase",
  "N8N",
  "Gemini API",
  "Tailwind CSS",
  "Next.js",
  "PostgreSQL",
  "Docker",
  "OpenAI API",
];

const TOTAL_STEPS = 3;

function BuilderDashboardPage() {
  const [session, setSession] = useState<unknown>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [builderStatus, setBuilderStatus] = useState<
    | "sin_postular"
    | "rechazado_automaticamente"
    | "pendiente_revision"
    | "aprobado_preliminarmente"
    | "aprobado"
    | "rechazado"
  >("sin_postular");

  const [activeView, setActiveView] = useState<"overview" | "postulacion" | "panel_experto">(
    "postulacion",
  );

  // Streamlined 3-Step Wizard state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<OnboardingFormData>(DEFAULT_FORM_DATA);
  const [isDraftSaved, setIsDraftSaved] = useState(false);

  // File Upload refs & state
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Evaluation submission states
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationProgress, setEvaluationProgress] = useState<string>("");
  const [evaluationResult, setEvaluationResult] = useState<BuilderEvaluationResult | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data: sData } = await supabase.auth.getSession();
        let activeSession = sData?.session;

        if (!activeSession) {
          const mockSaved = localStorage.getItem("sb-mock-session");
          if (mockSaved && mockSaved !== "none") {
            try {
              const parsed = JSON.parse(mockSaved);
              if (parsed?.user) activeSession = parsed;
            } catch {
              // ignore
            }
          }
        }

        if (isMounted) {
          if (!activeSession) {
            setSession(null);
            setLoadingSession(false);
            return;
          }

          const user = activeSession.user as {
            id?: string;
            email?: string;
            user_metadata?: { full_name?: string };
          };
          setSession(activeSession);
          const emailStr = user?.email || "creador@hicoworker.com";
          setUserEmail(emailStr);

          // Restore draft
          try {
            const savedDraft = localStorage.getItem(STORAGE_DRAFT_KEY);
            if (savedDraft) {
              const parsedDraft = JSON.parse(savedDraft);
              if (parsedDraft && typeof parsedDraft === "object") {
                setFormData((prev) => ({
                  ...prev,
                  ...parsedDraft,
                  nombreCompleto:
                    parsedDraft.nombreCompleto ||
                    user.user_metadata?.full_name ||
                    emailStr.split("@")[0] ||
                    "",
                }));
              }
            } else {
              setFormData((prev) => ({
                ...prev,
                nombreCompleto: user.user_metadata?.full_name || emailStr.split("@")[0] || "",
              }));
            }
          } catch {
            // ignore
          }

          // Check DB / Local state
          const userId = user.id || "builder-user";
          const localBuilders = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
          const existingLocal = localBuilders.find((b: { id: string }) => b.id === userId);

          if (existingLocal) {
            setBuilderStatus(existingLocal.estado || "pendiente_revision");
            setActiveView("panel_experto");
            if (existingLocal.resultado_reto) {
              try {
                setEvaluationResult(
                  typeof existingLocal.resultado_reto === "string"
                    ? JSON.parse(existingLocal.resultado_reto)
                    : existingLocal.resultado_reto,
                );
              } catch {
                // ignore
              }
            }
          } else {
            const { data: dbBuilder } = await supabase
              .from("builders")
              .select("*")
              .eq("id", userId)
              .maybeSingle();

            if (dbBuilder) {
              const statusVal = (dbBuilder.estado as typeof builderStatus) || "pendiente_revision";
              setBuilderStatus(statusVal);
              setActiveView("panel_experto");
              if (dbBuilder.resultado_reto) {
                try {
                  setEvaluationResult(
                    typeof dbBuilder.resultado_reto === "string"
                      ? JSON.parse(dbBuilder.resultado_reto)
                      : (dbBuilder.resultado_reto as unknown as BuilderEvaluationResult),
                  );
                } catch {
                  // ignore
                }
              }
            }
          }
        }
      } catch (err) {
        console.warn("[BuilderDashboard] Auth check error:", err);
      } finally {
        if (isMounted) setLoadingSession(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (builderStatus === "sin_postular") {
      try {
        const draftToSave = {
          ...formData,
          cvFileDataUrl:
            formData.cvFileDataUrl && formData.cvFileDataUrl.length > 5000
              ? ""
              : formData.cvFileDataUrl,
          portafolioFileDataUrl:
            formData.portafolioFileDataUrl && formData.portafolioFileDataUrl.length > 5000
              ? ""
              : formData.portafolioFileDataUrl,
        };
        localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(draftToSave));
        setIsDraftSaved(true);
        const timer = setTimeout(() => setIsDraftSaved(false), 2000);
        return () => clearTimeout(timer);
      } catch (e) {
        console.warn("[BuilderDashboard] Could not save draft to localStorage:", e);
      }
    }
  }, [formData, builderStatus]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("sb-mock-session");
    window.location.assign("/login");
  };

  const updateForm = (fields: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const toggleTech = (tech: string) => {
    if (formData.tecnologias.includes(tech)) {
      updateForm({ tecnologias: formData.tecnologias.filter((t) => t !== tech) });
    } else {
      updateForm({ tecnologias: [...formData.tecnologias, tech] });
    }
  };

  const handleAddCustomTech = () => {
    const val = formData.customTechInput.trim();
    if (val && !formData.tecnologias.includes(val)) {
      updateForm({
        tecnologias: [...formData.tecnologias, val],
        customTechInput: "",
      });
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && !file.type.includes("pdf")) {
      setUploadError("El archivo debe estar en formato PDF (.pdf)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("El archivo excede los 10 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      updateForm({
        cvFileName: file.name,
        cvFileDataUrl: dataUrl,
        cvText: formData.cvText || `CV PDF Adjunto: ${file.name}`,
      });
    };
    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    updateForm({ cvFileName: "", cvFileDataUrl: "" });
    if (cvInputRef.current) cvInputRef.current.value = "";
  };

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1:
        return formData.nombreCompleto.trim().length >= 3 && formData.telefono.trim().length >= 6;
      case 2:
        return Boolean(formData.especialidad) && formData.tecnologias.length > 0;
      case 3:
        return (
          Boolean(formData.cvFileName) ||
          formData.cvText.trim().length >= 20 ||
          formData.proyectoComplejo.trim().length >= 20
        );
      default:
        return false;
    }
  };

  const handleSubmitPostulation = async () => {
    setEvaluating(true);

    try {
      setEvaluationProgress("Analizando tu perfil profesional...");
      await new Promise((r) => setTimeout(r, 600));

      setEvaluationProgress("Evaluando respuestas técnicas con Gemini IA...");
      await new Promise((r) => setTimeout(r, 700));

      const formattedAnswers = [
        {
          preguntaId: 1,
          pregunta: "Stack & Herramientas",
          respuesta: `Tecnologías: ${formData.tecnologias.join(", ")}. Especialidad: ${formData.especialidad}.`,
        },
        {
          preguntaId: 2,
          pregunta: "Proyecto tecnológico o experiencia",
          respuesta:
            formData.proyectoComplejo ||
            formData.cvText ||
            "Experiencia en desarrollo web e integración de APIs.",
        },
      ];

      const { data: s } = await supabase.auth.getSession();
      const userId = (s?.session?.user as { id?: string })?.id || "builder-user-" + Date.now();

      const cvSummary = formData.cvFileName
        ? `CV PDF Adjunto (${formData.cvFileName}). ${formData.cvText}`
        : formData.cvText;

      const res = await evaluateBuilderFn({
        data: {
          builderId: userId,
          nombreCompleto: formData.nombreCompleto,
          email: userEmail,
          telefono: formData.telefono || "No especificado",
          pais: "Perú",
          especialidad: formData.especialidad,
          anosExperiencia: formData.anosExperiencia,
          githubUrl: formData.githubUrl,
          linkedinUrl: formData.linkedinUrl,
          portafolioUrl: formData.portafolioUrl,
          cvText: cvSummary,
          portafolioText: formData.portafolioUrl,
          testRespuestas: formattedAnswers,
        },
      });

      if (res && res.evaluation) {
        setEvaluationResult(res.evaluation);
        const classificationStatus =
          (res.status as
            | "rechazado_automaticamente"
            | "pendiente_revision"
            | "aprobado_preliminarmente"
            | "aprobado"
            | "rechazado") ||
          res.evaluation.clasificacion_ia ||
          "pendiente_revision";

        setBuilderStatus(classificationStatus);
        setActiveView("panel_experto");

        const scoreVal = res.evaluation.score_general ?? res.evaluation.puntaje;
        dispatchOnboardingNotification(
          userEmail,
          classificationStatus as
            | "rechazado_automaticamente"
            | "pendiente_revision"
            | "aprobado_preliminarmente"
            | "aprobado"
            | "rechazado",
          scoreVal,
          formData.nombreCompleto,
        );

        const existingBuilders = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
        const updatedBuilders = [
          ...existingBuilders.filter((b: { id: string }) => b.id !== userId),
          {
            id: userId,
            nombre_completo: formData.nombreCompleto,
            email: userEmail,
            telefono: formData.telefono,
            especialidad: formData.especialidad,
            estado: classificationStatus,
            habilidades: formData.tecnologias,
            portafolio_url: formData.portafolioUrl || null,
            cv_file_name: formData.cvFileName || null,
            motivacion: formData.motivacion,
            puntaje_reto: res.evaluation.score_general ?? res.evaluation.puntaje,
            resultado_reto: JSON.stringify(res.evaluation),
            creado_en: new Date().toISOString(),
          },
        ];
        try {
          localStorage.setItem("sb-mock-table-builders", JSON.stringify(updatedBuilders));
          localStorage.removeItem(STORAGE_DRAFT_KEY);
        } catch (e) {
          console.warn("[BuilderDashboard] Could not update local builders table:", e);
        }
      }
    } catch (err) {
      console.error("[BuilderDashboard] Error during evaluation:", err);
      setEvaluationProgress("Ocurrió un error. Inténtalo nuevamente.");
    } finally {
      setEvaluating(false);
    }
  };

  if (loadingSession) {
    return <GlobalLoadingScreen fullScreen text="Cargando plataforma..." />;
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-6 font-sans">
        <div className="max-w-sm w-full rounded-2xl border border-border/80 bg-card p-6 text-center shadow-lg space-y-4">
          <Logo className="h-7 w-auto mx-auto" />
          <h1 className="text-xl font-bold tracking-tight">Acceso a Creadores</h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Inicia sesión para ingresar a la plataforma de creadores y expertos de Hi COWORKER.
          </p>
          <Link
            to="/login"
            search={{ role: "builder", redirect: "/builder/dashboard" }}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition-all"
          >
            <span>Iniciar Sesión</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/30 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <Logo size={22} className="h-5 w-auto" />
              <span className="text-xs font-bold tracking-tight">Hi COWORKER</span>
            </Link>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-primary/20 bg-primary/10 text-primary">
              Creadores IA
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right text-xs">
              <span className="font-semibold text-foreground truncate max-w-[140px]">
                {formData.nombreCompleto || userEmail.split("@")[0]}
              </span>
            </div>

            <NotificationsPopover userEmail={userEmail} />

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-border/60 bg-card/20 backdrop-blur-xs px-2.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* VIEW BODY BRANCHING */}

        {/* STATUS: UNPOSTULATED OVERVIEW */}
        {builderStatus === "sin_postular" && activeView === "overview" && (
          <div className="rounded-2xl border border-border/50 bg-card/15 backdrop-blur-md p-6 space-y-4 text-center">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Postula a la Red de Creadores</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
                Completa tus datos personales, especialidad y stack tecnológico para habilitar tu
                perfil.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView("postulacion")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 text-xs font-bold shadow-xs hover:opacity-90 transition-all cursor-pointer"
            >
              <span>Comenzar Postulación</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* STREAMLINED 3-STEP POSTULATION FORM */}
        {builderStatus === "sin_postular" && activeView === "postulacion" && (
          <div className="rounded-2xl border border-border/50 bg-card/15 backdrop-blur-md p-6 space-y-6 shadow-xs">
            {/* Step header */}
            <div className="flex items-center justify-between border-b border-border/60 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveView("overview")}
                  className="p-1 rounded-lg border border-border/60 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Postulación a Creador — Paso {currentStep} de {TOTAL_STEPS}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Ingresa tu información para habilitar tu perfil en la red.
                  </p>
                </div>
              </div>
              {isDraftSaved && (
                <span className="text-[11px] text-emerald-500 font-medium flex items-center gap-1">
                  <Check className="h-3 w-3" /> Borrador guardado
                </span>
              )}
            </div>

            {/* STEP 1: DATOS PERSONALES */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Nombre Completo *</label>
                  <input
                    type="text"
                    value={formData.nombreCompleto}
                    onChange={(e) => updateForm({ nombreCompleto: e.target.value })}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full h-10 rounded-xl border border-border/50 bg-background/20 backdrop-blur-xs px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-foreground">Teléfono / WhatsApp *</label>
                  <input
                    type="tel"
                    value={formData.telefono}
                    onChange={(e) => updateForm({ telefono: e.target.value })}
                    placeholder="Ej. +51 987 654 321"
                    className="w-full h-10 rounded-xl border border-border/50 bg-background/20 backdrop-blur-xs px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      LinkedIn (Opcional)
                    </label>
                    <input
                      type="url"
                      value={formData.linkedinUrl}
                      onChange={(e) => updateForm({ linkedinUrl: e.target.value })}
                      placeholder="https://linkedin.com/in/perfil"
                      className="w-full h-9 rounded-xl border border-border/50 bg-background/20 backdrop-blur-xs px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      GitHub (Opcional)
                    </label>
                    <input
                      type="url"
                      value={formData.githubUrl}
                      onChange={(e) => updateForm({ githubUrl: e.target.value })}
                      placeholder="https://github.com/usuario"
                      className="w-full h-9 rounded-xl border border-border/50 bg-background/20 backdrop-blur-xs px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: ESPECIALIDAD Y STACK */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">
                    Especialidad Principal *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PRESET_SPECIALTIES.map((spec) => {
                      const isSelected = formData.especialidad === spec.id;
                      const IconComp = spec.icon;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={() => updateForm({ especialidad: spec.id })}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-primary bg-primary/20 text-primary font-bold shadow-xs backdrop-blur-xs"
                              : "border-border/50 bg-card/20 text-muted-foreground hover:bg-card/40 backdrop-blur-xs"
                          }`}
                        >
                          <IconComp className="h-4 w-4 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-foreground">{spec.title}</p>
                            <p className="text-[10px] text-muted-foreground leading-snug">
                              {spec.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">
                    Tecnologías que dominas *
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_TECHS.map((tech) => {
                      const isSelected = formData.tecnologias.includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleTech(tech)}
                          className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground font-bold shadow-xs"
                              : "border-border/50 bg-card/20 text-muted-foreground hover:bg-card/40 backdrop-blur-xs"
                          }`}
                        >
                          {isSelected && "✓ "}
                          {tech}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: CV Y CONFIRMACIÓN */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground">
                    Curriculum Vitae (PDF) o Resumen *
                  </label>
                  <input
                    type="file"
                    accept=".pdf"
                    ref={cvInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  {formData.cvFileName ? (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        ✓ {formData.cvFileName}
                      </span>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => cvInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 p-4 border border-dashed border-border/60 bg-card/10 backdrop-blur-xs rounded-xl text-xs font-semibold text-muted-foreground hover:bg-card/30 transition-all cursor-pointer"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Seleccionar archivo PDF</span>
                    </button>
                  )}
                  {uploadError && <p className="text-xs text-rose-500">{uploadError}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    O pega un resumen breve de tu experiencia:
                  </label>
                  <textarea
                    rows={3}
                    value={formData.cvText}
                    onChange={(e) => updateForm({ cvText: e.target.value })}
                    placeholder="Resumen de experiencia, proyectos o herramientas..."
                    className="w-full rounded-xl border border-border/50 bg-background/20 backdrop-blur-xs p-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                {evaluating && (
                  <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-center text-xs text-primary font-bold animate-pulse flex items-center justify-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>{evaluationProgress || "Procesando postulación con IA..."}</span>
                  </div>
                )}
              </div>
            )}

            {/* STEP CONTROLS */}
            <div className="flex items-center justify-between pt-3 border-t border-border/60">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((s) => s - 1)}
                  disabled={evaluating}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Atrás
                </button>
              ) : (
                <div />
              )}

              {currentStep < TOTAL_STEPS ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((s) => s + 1)}
                  disabled={!isStepValid(currentStep)}
                  className={`inline-flex h-9 items-center gap-1.5 px-5 rounded-xl text-xs font-bold transition-all ${
                    isStepValid(currentStep)
                      ? "bg-primary text-primary-foreground hover:opacity-90 cursor-pointer"
                      : "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                  }`}
                >
                  <span>Siguiente</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitPostulation}
                  disabled={evaluating || !isStepValid(3)}
                  className={`inline-flex h-9 items-center gap-1.5 px-6 rounded-xl text-xs font-bold transition-all ${
                    !evaluating && isStepValid(3)
                      ? "bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer shadow-xs"
                      : "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Enviar Postulación</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* STATUS: POSTULATED / EVALUATED CANDIDATE */}
        {builderStatus !== "sin_postular" &&
          (() => {
            const scoreVal = evaluationResult?.score_general ?? evaluationResult?.puntaje ?? null;
            const isExplicitlyApproved =
              builderStatus === "aprobado" || builderStatus === "aprobado_preliminarmente";
            const isExplicitlyRejected =
              builderStatus === "rechazado" || builderStatus === "rechazado_automaticamente";

            // Single source of truth:
            // Must be explicitly approved OR have score >= 70 (threshold) while not explicitly rejected
            const isApproved =
              isExplicitlyApproved ||
              (scoreVal !== null && scoreVal >= 70 && !isExplicitlyRejected);

            if (isApproved) {
              return (
                <ExpertPanel
                  candidateName={formData.nombreCompleto || "Creador"}
                  userEmail={userEmail}
                  builderStatus={builderStatus}
                  evaluationResult={evaluationResult}
                  technologies={formData.tecnologias}
                  specialty={formData.especialidad}
                />
              );
            }

            if (builderStatus === "pendiente_revision") {
              return (
                <div className="rounded-2xl border border-amber-500/30 bg-card/20 backdrop-blur-md p-6 sm:p-8 space-y-6 shadow-xs animate-fade-in">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-500">
                          <Clock className="h-3.5 w-3.5 animate-pulse" />
                          Postulación en Revisión Manual
                        </span>
                        <span className="text-xs text-muted-foreground font-medium">
                          Umbral requerido: 70/100 pts
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                        Evaluación Recibida — Auditoría Pendiente
                      </h2>
                      <p className="text-xs text-muted-foreground max-w-xl">
                        Tu perfil se encuentra en etapa de revisión humana por parte del
                        Administrador. Una vez completada la verificación, se habilitará tu acceso
                        al Dashboard de Proyectos.
                      </p>
                    </div>

                    {scoreVal !== null && (
                      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-center shrink-0 min-w-[140px]">
                        <div className="text-2xl font-black text-amber-500">{scoreVal} / 100</div>
                        <div className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                          Puntaje Obtenido
                        </div>
                      </div>
                    )}
                  </div>

                  <OnboardingTimeline type="pendiente_revision" />

                  {evaluationResult?.mensaje_candidato && (
                    <div className="rounded-xl border border-border/60 bg-card/40 p-4 space-y-1 text-xs">
                      <span className="font-bold text-foreground block">
                        Comentario de Evaluación Técnica:
                      </span>
                      <p className="text-muted-foreground leading-relaxed">
                        {evaluationResult.mensaje_candidato}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBuilderStatus("sin_postular");
                        setActiveView("postulacion");
                        setCurrentStep(1);
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card/40 px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-card/60 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Modificar y Volver a Postular</span>
                    </button>
                  </div>
                </div>
              );
            }

            /* REJECTED / NON-APPROVED (< 70 PTS) */
            return (
              <div className="rounded-2xl border border-rose-500/30 bg-card/20 backdrop-blur-md p-6 sm:p-8 space-y-6 shadow-xs animate-fade-in">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-500">
                        <XCircle className="h-3.5 w-3.5" />
                        No Alcanzó el Umbral Mínimo
                      </span>
                      <span className="text-xs text-muted-foreground font-medium">
                        Umbral requerido: 70/100 pts
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                      Postulación No Aprobada
                    </h2>
                    <p className="text-xs text-muted-foreground max-w-xl">
                      Agradecemos tu interés en Hi COWORKER. En esta oportunidad, el resultado de tu
                      evaluación no superó el umbral mínimo de 70 puntos necesario para acceder al
                      Dashboard de Proyectos.
                    </p>
                  </div>

                  {scoreVal !== null && (
                    <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-center shrink-0 min-w-[140px]">
                      <div className="text-2xl font-black text-rose-500">{scoreVal} / 100</div>
                      <div className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                        Puntaje Insuficiente
                      </div>
                    </div>
                  )}
                </div>

                <OnboardingTimeline type="rechazado_automaticamente" />

                {evaluationResult?.mensaje_candidato && (
                  <div className="rounded-xl border border-border/60 bg-card/40 p-4 space-y-1 text-xs">
                    <span className="font-bold text-foreground block">Informe de Evaluación:</span>
                    <p className="text-muted-foreground leading-relaxed">
                      {evaluationResult.mensaje_candidato}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBuilderStatus("sin_postular");
                      setActiveView("postulacion");
                      setCurrentStep(1);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-xs font-bold shadow-xs hover:opacity-90 transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Fortalecer datos y Volver a Postular</span>
                  </button>
                </div>
              </div>
            );
          })()}
      </main>
    </div>
  );
}
