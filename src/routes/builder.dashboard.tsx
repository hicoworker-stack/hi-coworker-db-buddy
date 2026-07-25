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
  Lock,
  LogOut,
  Send,
  HelpCircle,
  FileText,
  Building2,
  Check,
  AlertCircle,
  Upload,
  ExternalLink,
  RefreshCw,
  Award,
  User,
  Plus,
  X,
  FileCheck2,
  Paperclip,
  BookOpen,
  LayoutDashboard,
} from "lucide-react";

export const Route = createFileRoute("/builder/dashboard")({
  head: () => ({
    meta: [
      { title: "Postulación a Experto — Hi COWORKER" },
      {
        name: "description",
        content:
          "Proceso de postulación interactivo paso a paso para la Red de Expertos de Hi COWORKER.",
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
    desc: "Desarrollo integral de aplicaciones web y móviles con agentes e IA generativa integrada.",
  },
  {
    id: "AI & Automation Specialist",
    title: "AI & Automation Specialist",
    desc: "Automatización de procesos empresariales con N8N, Make, Python, bots e integraciones de API.",
  },
  {
    id: "Frontend & UI/UX Developer",
    title: "Frontend & UI/UX Developer",
    desc: "Interfaces web modernas, responsivas y de alta velocidad con React, Next.js y Tailwind CSS.",
  },
  {
    id: "Backend & Database Architect",
    title: "Backend & Database Architect",
    desc: "Servicios en la nube, arquitecturas escalables, Supabase, PostgreSQL y Node.js.",
  },
  {
    id: "Prompt & LLM Engineer",
    title: "Prompt & LLM Engineer",
    desc: "Optimización de modelos de lenguaje, RAG, agentes autónomos y Google Gemini API.",
  },
  {
    id: "Desarrollador de Soluciones MYPE",
    title: "Desarrollador de Soluciones MYPE",
    desc: "Desarrollo enfocado en digitalizar ventas, catálogos y atención al cliente para pequeñas empresas.",
  },
];

const PRESET_EXPERIENCES = [
  { id: "1 año", label: "1 año de experiencia" },
  { id: "2 años", label: "2 años de experiencia" },
  { id: "3 a 5 años", label: "3 a 5 años de experiencia" },
  { id: "Más de 5 años", label: "Más de 5 años de experiencia (+5)" },
];

const PRESET_TECHS = [
  "React",
  "TypeScript",
  "Python",
  "Node.js",
  "Supabase",
  "N8N",
  "Make",
  "Gemini API",
  "Tailwind CSS",
  "Next.js",
  "PostgreSQL",
  "Docker",
  "FastAPI",
  "OpenAI API",
  "Vue.js",
  "Flutter",
  "AWS",
  "GraphQL",
];

const PRESET_AVAILABILITIES = [
  {
    id: "5 a 10 horas / semana",
    title: "5 a 10 horas / semana",
    desc: "Tiempo parcial / Proyectos pequeños o asesorías en horario flexible.",
  },
  {
    id: "10 a 20 horas / semana",
    title: "10 a 20 horas / semana",
    desc: "Dedicación media / Proyectos estándar de digitalización MYPE.",
  },
  {
    id: "20 a 30 horas / semana",
    title: "20 a 30 horas / semana",
    desc: "Alta dedicación / Ritmo acelerado de entregables.",
  },
  {
    id: "Tiempo Completo (40+ hrs)",
    title: "Tiempo Completo (40+ hrs)",
    desc: "Dedicación exclusiva a la red de expertos.",
  },
];

const TOTAL_STEPS = 10;

function BuilderDashboardPage() {
  const navigate = useNavigate();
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

  const [activeView, setActiveView] = useState<"resultado" | "panel_experto">("resultado");

  // Step wizard state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<OnboardingFormData>(DEFAULT_FORM_DATA);
  const [isDraftSaved, setIsDraftSaved] = useState(false);

  // File Upload refs & state
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const portafolioInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Evaluation submission states
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationProgress, setEvaluationProgress] = useState<string>("");
  const [evaluationResult, setEvaluationResult] = useState<BuilderEvaluationResult | null>(null);

  // Load session & restore draft or existing database record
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
              if (parsed?.user) {
                activeSession = parsed;
              }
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
          const emailStr = user?.email || "experto@hicoworker.com";
          setUserEmail(emailStr);

          // 1. Try restoring draft from localStorage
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
            // ignore draft error
          }

          // 2. Check DB / Mock database for existing postulation
          const userId = user.id || "builder-user";
          const localBuilders = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
          const existingLocal = localBuilders.find((b: { id: string }) => b.id === userId);

          if (existingLocal) {
            setBuilderStatus(existingLocal.estado || "pendiente_revision");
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
              setBuilderStatus(
                (dbBuilder.estado as
                  | "rechazado_automaticamente"
                  | "pendiente_revision"
                  | "aprobado_preliminarmente"
                  | "aprobado"
                  | "rechazado") || "pendiente_revision",
              );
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

  // Save draft on formData change
  useEffect(() => {
    if (builderStatus === "sin_postular") {
      try {
        localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(formData));
        setIsDraftSaved(true);
        const timer = setTimeout(() => setIsDraftSaved(false), 2000);
        return () => clearTimeout(timer);
      } catch (e) {
        console.error("Error auto-saving onboarding draft", e);
      }
    }
  }, [formData, builderStatus]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("sb-mock-session");
    window.location.assign("/login");
  };

  // Helper for updating form state
  const updateForm = (fields: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  // Toggle technology tag
  const toggleTech = (tech: string) => {
    if (formData.tecnologias.includes(tech)) {
      updateForm({
        tecnologias: formData.tecnologias.filter((t) => t !== tech),
      });
    } else {
      updateForm({
        tecnologias: [...formData.tecnologias, tech],
      });
    }
  };

  // Add custom tech tag
  const handleAddCustomTech = () => {
    const val = formData.customTechInput.trim();
    if (val && !formData.tecnologias.includes(val)) {
      updateForm({
        tecnologias: [...formData.tecnologias, val],
        customTechInput: "",
      });
    }
  };

  // File Upload Handlers (CV & Portafolio)
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>, fileType: "cv" | "portafolio") => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf") && !file.type.includes("pdf")) {
      setUploadError("El archivo debe estar en formato PDF (.pdf)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("El archivo excede el tamaño máximo permitido de 10 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (fileType === "cv") {
        updateForm({
          cvFileName: file.name,
          cvFileDataUrl: dataUrl,
          cvText:
            formData.cvText || `CV PDF Adjunto: ${file.name} (${(file.size / 1024).toFixed(0)} KB)`,
        });
      } else {
        updateForm({
          portafolioFileName: file.name,
          portafolioFileDataUrl: dataUrl,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const removeFile = (fileType: "cv" | "portafolio") => {
    if (fileType === "cv") {
      updateForm({ cvFileName: "", cvFileDataUrl: "" });
      if (cvInputRef.current) cvInputRef.current.value = "";
    } else {
      updateForm({ portafolioFileName: "", portafolioFileDataUrl: "" });
      if (portafolioInputRef.current) portafolioInputRef.current.value = "";
    }
  };

  // Validation rules per step
  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1:
        return formData.nombreCompleto.trim().length >= 3 && formData.telefono.trim().length >= 6;
      case 2:
        return Boolean(formData.especialidad) && Boolean(formData.anosExperiencia);
      case 3:
        return formData.tecnologias.length > 0;
      case 4:
        return Boolean(formData.cvFileName) || formData.cvText.trim().length >= 20;
      case 5:
        return formData.proyectoComplejo.trim().length >= 40;
      case 6:
        return formData.solucionMype.trim().length >= 40;
      case 7:
        return formData.experienciaProblemas.trim().length >= 40;
      case 8:
        return Boolean(formData.disponibilidad);
      case 9:
        return formData.motivacion.trim().length >= 40;
      case 10:
        return true;
      default:
        return false;
    }
  };

  const handleNextStep = () => {
    if (isStepValid(currentStep) && currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Final submission handler
  const handleSubmitPostulation = async () => {
    setEvaluating(true);

    try {
      setEvaluationProgress("Analizando tu perfil profesional y CV en PDF...");
      await new Promise((r) => setTimeout(r, 700));

      setEvaluationProgress("Evaluando respuestas técnicas con Gemini 3.6 Flash...");
      await new Promise((r) => setTimeout(r, 900));

      setEvaluationProgress("Sintetizando fortalezas, nivel técnico y compatibilidad...");
      await new Promise((r) => setTimeout(r, 700));

      const formattedAnswers = [
        {
          preguntaId: 1,
          pregunta: "Stack & Herramientas Principales",
          respuesta: `Tecnologías dominadas: ${formData.tecnologias.join(", ")}. Disponibilidad: ${formData.disponibilidad}.`,
        },
        {
          preguntaId: 2,
          pregunta: "Proyecto tecnológico más complejo que ha realizado",
          respuesta: formData.proyectoComplejo,
        },
        {
          preguntaId: 3,
          pregunta: "Integración de IA & Modelos de Lenguaje",
          respuesta: `Aplicación de IA y experiencia en soluciones complejas: ${formData.proyectoComplejo}`,
        },
        {
          preguntaId: 4,
          pregunta: "¿Cómo ayudaría a una MYPE a conseguir más clientes?",
          respuesta: formData.solucionMype,
        },
        {
          preguntaId: 5,
          pregunta: "Experiencia resolviendo problemas con clientes o equipos",
          respuesta: formData.experienciaProblemas,
        },
        {
          preguntaId: 6,
          pregunta: "Equilibrio, calidad y resiliencia en entregas",
          respuesta: `Años de experiencia: ${formData.anosExperiencia}. Manejo de situaciones de estrés: ${formData.experienciaProblemas}`,
        },
        {
          preguntaId: 7,
          pregunta: "Motivación para unirte a Hi COWORKER",
          respuesta: formData.motivacion,
        },
      ];

      const { data: s } = await supabase.auth.getSession();
      const userId = (s?.session?.user as { id?: string })?.id || "builder-user-" + Date.now();

      const cvSummary = formData.cvFileName
        ? `CV PDF Adjunto (${formData.cvFileName}). ${formData.cvText}`
        : formData.cvText;

      const portafolioSummary = formData.portafolioFileName
        ? `Portafolio PDF Adjunto (${formData.portafolioFileName}). Enlace: ${formData.portafolioUrl || "N/A"}`
        : formData.portafolioUrl || "No especificó enlace";

      const res = await evaluateBuilderFn({
        data: {
          builderId: userId,
          nombreCompleto: formData.nombreCompleto,
          email: userEmail,
          especialidad: formData.especialidad,
          anosExperiencia: formData.anosExperiencia,
          githubUrl: formData.githubUrl,
          linkedinUrl: formData.linkedinUrl,
          portafolioUrl: formData.portafolioUrl,
          cvText: cvSummary,
          portafolioText: portafolioSummary,
          testRespuestas: formattedAnswers,
        },
      });

      if (res && res.evaluation) {
        setEvaluationResult(res.evaluation);
        const classificationStatus =
          (res.status as
            "rechazado_automaticamente" | "pendiente_revision" | "aprobado_preliminarmente") ||
          res.evaluation.clasificacion_ia ||
          "pendiente_revision";

        setBuilderStatus(classificationStatus);

        const scoreVal = res.evaluation.score_general ?? res.evaluation.puntaje;
        dispatchOnboardingNotification(
          userEmail,
          classificationStatus,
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
        localStorage.setItem("sb-mock-table-builders", JSON.stringify(updatedBuilders));
        localStorage.removeItem(STORAGE_DRAFT_KEY);
      }
    } catch (err) {
      console.error("[BuilderDashboard] Error during evaluation:", err);
<<<<<<< HEAD
      setBuilderStatus("pendiente_revision");
=======
      setEvaluationProgress(
        "Ocurrió un error al evaluar tu postulación. Verifica tu conexión e inténtalo nuevamente.",
      );
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042
    } finally {
      setEvaluating(false);
    }
  };

  if (loadingSession) {
    return <GlobalLoadingScreen fullScreen text="Cargando panel de experto..." />;
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-transparent text-foreground flex flex-col justify-center items-center p-6 font-sans">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
          <Logo className="h-8 w-auto mx-auto mb-4" />
          <h1 className="text-2xl font-bold tracking-tight">Acceso a la Red de Expertos</h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Inicia sesión o regístrate para comenzar tu postulación guiada y ser evaluado por
            Inteligencia Artificial.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/login"
              search={{ role: "builder", redirect: "/builder/dashboard" }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background shadow-md hover:opacity-95"
            >
              <span>Iniciar Sesión / Registro</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/builder/onboarding"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Volver al Onboarding informativo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round((currentStep / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <Logo size={24} className="h-6 w-auto" />
              <span className="text-sm font-bold tracking-tight hidden sm:inline">Hi COWORKER</span>
            </Link>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-primary/20 bg-primary/10 text-primary uppercase tracking-wide">
              {activeView === "panel_experto" ? "Panel Experto" : "Postulación Experto"}
            </span>

            {/* View Switcher Tabs when Candidate has submitted */}
            {builderStatus !== "sin_postular" && (
              <div className="hidden sm:flex items-center gap-1 rounded-full border border-border bg-card p-1 text-xs font-semibold ml-2">
                <button
                  onClick={() => setActiveView("resultado")}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    activeView === "resultado"
                      ? "bg-foreground text-background font-bold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Resultado Postulación
                </button>
                <button
                  onClick={() => setActiveView("panel_experto")}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full transition-all cursor-pointer ${
                    activeView === "panel_experto"
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <LayoutDashboard className="h-3 w-3" />
                  <span>Mi Panel</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col text-right text-xs">
              <span className="font-semibold text-foreground">
                {formData.nombreCompleto || "Candidato"}
              </span>
              <span className="text-muted-foreground text-[11px]">{userEmail}</span>
            </div>

            {/* Architecture for Notifications */}
            <NotificationsPopover userEmail={userEmail} />

            <button
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {/* MODE 1: FORMULARIO WIZARD TYPEFORM / DUOLINGO */}
          {builderStatus === "sin_postular" && (
            <div className="space-y-6">
              {/* Progress Header & Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                    Paso {currentStep} de {TOTAL_STEPS}
                  </span>
                  <div className="flex items-center gap-2">
                    {isDraftSaved && (
                      <span className="text-[11px] text-emerald-500 font-medium animate-fade-in flex items-center gap-1">
                        <Check className="h-3 w-3" />
                        Borrador guardado
                      </span>
                    )}
                    <span className="font-mono text-primary font-bold">{progressPercent}%</span>
                  </div>
                </div>

                {/* Progress Bar Track */}
                <div className="h-2 w-full rounded-full bg-muted/60 overflow-hidden relative">
                  <div
                    className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Main Step Card Container */}
              <div className="rounded-3xl border border-border/80 bg-card/70 p-6 sm:p-10 shadow-xl backdrop-blur-xs relative min-h-[460px] flex flex-col justify-between">
                <div>
                  {/* STEP 1: INFORMACIÓN PERSONAL */}
                  {currentStep === 1 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <User className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Información Personal
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Comencemos con tus datos principales de contacto e identificación.
                        </p>
                      </div>

                      <div className="space-y-4 pt-2">
                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1.5">
                            Nombre Completo <span className="text-destructive">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.nombreCompleto}
                            onChange={(e) => updateForm({ nombreCompleto: e.target.value })}
                            className="w-full h-11 rounded-2xl border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="Ej. Carlos Mendoza Reyes"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1.5">
                            Teléfono / WhatsApp <span className="text-destructive">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            value={formData.telefono}
                            onChange={(e) => updateForm({ telefono: e.target.value })}
                            className="w-full h-11 rounded-2xl border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                            placeholder="Ej. +51 987 654 321"
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1.5">
                              LinkedIn URL{" "}
                              <span className="text-muted-foreground/70 font-normal">
                                (Opcional)
                              </span>
                            </label>
                            <input
                              type="url"
                              value={formData.linkedinUrl}
                              onChange={(e) => updateForm({ linkedinUrl: e.target.value })}
                              className="w-full h-11 rounded-2xl border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                              placeholder="https://linkedin.com/in/tuperfil"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1.5">
                              GitHub URL{" "}
                              <span className="text-muted-foreground/70 font-normal">
                                (Opcional)
                              </span>
                            </label>
                            <input
                              type="url"
                              value={formData.githubUrl}
                              onChange={(e) => updateForm({ githubUrl: e.target.value })}
                              className="w-full h-11 rounded-2xl border border-border bg-background px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                              placeholder="https://github.com/tu-usuario"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: ESPECIALIDAD PRINCIPAL */}
                  {currentStep === 2 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <Award className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          ¿Cuál es tu especialidad principal?
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Selecciona el área técnica en la que destacas y tus años de experiencia.
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 pt-2">
                        {PRESET_SPECIALTIES.map((spec) => {
                          const isSelected = formData.especialidad === spec.id;
                          return (
                            <button
                              key={spec.id}
                              type="button"
                              onClick={() => updateForm({ especialidad: spec.id })}
                              className={`flex flex-col text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                                isSelected
                                  ? "border-primary bg-primary/10 shadow-md ring-2 ring-primary/40"
                                  : "border-border/80 bg-background/50 hover:border-foreground/30 hover:bg-background"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm text-foreground">
                                  {spec.title}
                                </span>
                                {isSelected && (
                                  <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                    <Check className="h-3 w-3" />
                                  </div>
                                )}
                              </div>
                              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                                {spec.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="pt-2">
                        <label className="block text-xs font-semibold text-foreground mb-1.5">
                          Años de Experiencia Profesional{" "}
                          <span className="text-destructive">*</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {PRESET_EXPERIENCES.map((exp) => {
                            const isSelected = formData.anosExperiencia === exp.id;
                            return (
                              <button
                                key={exp.id}
                                type="button"
                                onClick={() => updateForm({ anosExperiencia: exp.id })}
                                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                    : "border-border/80 bg-background/50 text-muted-foreground hover:text-foreground hover:bg-background"
                                }`}
                              >
                                {exp.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: TECNOLOGÍAS Y HERRAMIENTAS */}
                  {currentStep === 3 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <Code2 className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Tecnologías que dominas
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Selecciona tus lenguajes, herramientas y plataformas clave (mínimo 1).
                        </p>
                      </div>

                      <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-2">
                        <span className="text-xs font-medium text-muted-foreground block">
                          Tus tecnologías seleccionadas ({formData.tecnologias.length}):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {formData.tecnologias.map((tech) => (
                            <span
                              key={tech}
                              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary shadow-2xs"
                            >
                              <span>{tech}</span>
                              <button
                                type="button"
                                onClick={() => toggleTech(tech)}
                                className="hover:text-destructive transition-colors cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                          {formData.tecnologias.length === 0 && (
                            <span className="text-xs text-amber-500 font-medium italic">
                              * Selecciona al menos 1 tecnología para continuar
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.customTechInput}
                          onChange={(e) => updateForm({ customTechInput: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddCustomTech();
                            }
                          }}
                          placeholder="Escribe otra tecnología o librería..."
                          className="flex-1 h-10 rounded-xl border border-border bg-background px-3.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomTech}
                          className="inline-flex h-10 items-center gap-1 rounded-xl bg-muted px-4 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Agregar</span>
                        </button>
                      </div>

                      <div className="pt-1">
                        <span className="text-xs font-semibold text-muted-foreground block mb-2">
                          Sugerencias rápidas:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {PRESET_TECHS.map((tech) => {
                            const isSelected = formData.tecnologias.includes(tech);
                            return (
                              <button
                                key={tech}
                                type="button"
                                onClick={() => toggleTech(tech)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                    : "border-border/80 bg-background/50 text-muted-foreground hover:text-foreground hover:bg-background"
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3" />}
                                <span>{tech}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: SUBIDA DE CV Y PORTAFOLIO */}
                  {currentStep === 4 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <FileText className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Sube tu CV y Portafolio
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Adjunta tu Curriculum Vitae en PDF y opcionalmente tu portafolio.
                        </p>
                      </div>

                      {uploadError && (
                        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{uploadError}</span>
                        </div>
                      )}

                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-foreground flex items-center justify-between">
                          <span>
                            Curriculum Vitae (PDF){" "}
                            <span className="text-destructive">* Obligatorio</span>
                          </span>
                          <span className="text-[11px] text-muted-foreground font-normal">
                            Máximo 10 MB
                          </span>
                        </label>

                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          ref={cvInputRef}
                          onChange={(e) => handleFileUpload(e, "cv")}
                          className="hidden"
                        />

                        {formData.cvFileName ? (
                          <div className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                <FileCheck2 className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-foreground truncate max-w-[220px] sm:max-w-xs">
                                  {formData.cvFileName}
                                </p>
                                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                                  CV cargado correctamente
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFile("cv")}
                              className="p-2 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-colors cursor-pointer"
                              title="Remover archivo"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => cvInputRef.current?.click()}
                            className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-border/80 rounded-2xl bg-background/50 hover:bg-background hover:border-primary/60 transition-all cursor-pointer group"
                          >
                            <div className="h-10 w-10 rounded-full bg-muted group-hover:bg-primary/10 group-hover:text-primary flex items-center justify-center mb-2 transition-colors">
                              <Upload className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                            </div>
                            <span className="text-xs font-semibold text-foreground">
                              Haz clic para seleccionar tu CV en formato PDF
                            </span>
                            <span className="text-[11px] text-muted-foreground mt-0.5">
                              Soporta archivos .pdf hasta 10MB
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <label className="block text-xs font-medium text-muted-foreground">
                          O bien, escribe o pega un resumen de tu CV / trayectoria:
                        </label>
                        <textarea
                          rows={3}
                          value={formData.cvText}
                          onChange={(e) => updateForm({ cvText: e.target.value })}
                          className="w-full rounded-2xl border border-border bg-background p-3 text-xs leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Pega aquí el texto de tu experiencia, empresas o resumen profesional..."
                        />
                      </div>

                      <div className="pt-2 border-t border-border/60 space-y-3">
                        <label className="block text-xs font-semibold text-foreground flex items-center justify-between">
                          <span>
                            Portafolio en PDF o Enlace Web{" "}
                            <span className="text-muted-foreground/70 font-normal">(Opcional)</span>
                          </span>
                        </label>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <input
                              type="file"
                              accept=".pdf,application/pdf"
                              ref={portafolioInputRef}
                              onChange={(e) => handleFileUpload(e, "portafolio")}
                              className="hidden"
                            />

                            {formData.portafolioFileName ? (
                              <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 p-3">
                                <div className="flex items-center gap-2 truncate">
                                  <Paperclip className="h-4 w-4 text-primary shrink-0" />
                                  <span className="text-xs font-medium truncate">
                                    {formData.portafolioFileName}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeFile("portafolio")}
                                  className="text-muted-foreground hover:text-destructive p-1"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => portafolioInputRef.current?.click()}
                                className="w-full flex items-center justify-center gap-2 h-11 border border-border rounded-xl bg-background hover:bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                              >
                                <Upload className="h-4 w-4" />
                                <span>Subir Portafolio PDF</span>
                              </button>
                            )}
                          </div>

                          <div>
                            <input
                              type="url"
                              value={formData.portafolioUrl}
                              onChange={(e) => updateForm({ portafolioUrl: e.target.value })}
                              className="w-full h-11 rounded-xl border border-border bg-background px-3.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                              placeholder="https://tuportafolio.com o Notion"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: PROYECTO COMPLEJO */}
                  {currentStep === 5 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <BrainCircuit className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Proyecto tecnológico más complejo
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Describe el proyecto más desafiante que has desarrollado y cómo lo
                          llevaste a cabo.
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <textarea
                          rows={6}
                          value={formData.proyectoComplejo}
                          onChange={(e) => updateForm({ proyectoComplejo: e.target.value })}
                          className="w-full rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Ejemplo: Desarrollé un sistema de automatización para una empresa logística utilizando Python, FastAPI, agentes de IA con Gemini Flash y Supabase. El sistema extraía datos de facturas escaneadas en tiempo real y redujo el procesamiento manual en un 80%..."
                        />

                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-muted-foreground">
                            Explica el problema, arquitectura utilizada y resultado final.
                          </span>
                          <span
                            className={`font-semibold font-mono ${
                              formData.proyectoComplejo.trim().length >= 40
                                ? "text-emerald-500"
                                : "text-amber-500"
                            }`}
                          >
                            {formData.proyectoComplejo.trim().length >= 40
                              ? `✓ ${formData.proyectoComplejo.trim().length} caracteres`
                              : `${formData.proyectoComplejo.trim().length} / 40 min`}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 6: ¿CÓMO AYUDARÍAS A UNA MYPE? */}
                  {currentStep === 6 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          ¿Cómo ayudarías a una MYPE a conseguir más clientes?
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Si un negocio local busca digitalizarse para vender más, ¿qué propuesta
                          práctica implementarías?
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <textarea
                          rows={6}
                          value={formData.solucionMype}
                          onChange={(e) => updateForm({ solucionMype: e.target.value })}
                          className="w-full rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Ejemplo: Propondría un canal automatizado de WhatsApp y una web ligera conectada a un catálogo inteligente. La IA calificaría leads de inmediato y agendaría citas en Google Calendar automáticamente, evitando perder clientes fuera del horario comercial..."
                        />

                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-muted-foreground">
                            Sé práctico, directo y enfocado en el valor comercial.
                          </span>
                          <span
                            className={`font-semibold font-mono ${
                              formData.solucionMype.trim().length >= 40
                                ? "text-emerald-500"
                                : "text-amber-500"
                            }`}
                          >
                            {formData.solucionMype.trim().length >= 40
                              ? `✓ ${formData.solucionMype.trim().length} caracteres`
                              : `${formData.solucionMype.trim().length} / 40 min`}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 7: EXPERIENCIA RESOLVIENDO PROBLEMAS */}
                  {currentStep === 7 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <HelpCircle className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Experiencia resolviendo problemas
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Comparte un desafío con un cliente, cambio de requisitos o fallo técnico y
                          cómo lo superaste.
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <textarea
                          rows={6}
                          value={formData.experienciaProblemas}
                          onChange={(e) => updateForm({ experienciaProblemas: e.target.value })}
                          className="w-full rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Ejemplo: Durante la entrega de un proyecto, la API externa de pagos colapsó. Implementé un sistema de retries con fallback a notificación por correo y mantuve al cliente informado constantemente, salvando el evento de ventas..."
                        />

                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-muted-foreground">
                            Queremos ver tu nivel de resiliencia y actitud comunicativa.
                          </span>
                          <span
                            className={`font-semibold font-mono ${
                              formData.experienciaProblemas.trim().length >= 40
                                ? "text-emerald-500"
                                : "text-amber-500"
                            }`}
                          >
                            {formData.experienciaProblemas.trim().length >= 40
                              ? `✓ ${formData.experienciaProblemas.trim().length} caracteres`
                              : `${formData.experienciaProblemas.trim().length} / 40 min`}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 8: DISPONIBILIDAD SEMANAL */}
                  {currentStep === 8 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <Clock className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          ¿Cuál es tu disponibilidad semanal?
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Selecciona el volumen de tiempo que podrías dedicar a proyectos en Hi
                          COWORKER.
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 pt-2">
                        {PRESET_AVAILABILITIES.map((avail) => {
                          const isSelected = formData.disponibilidad === avail.id;
                          return (
                            <button
                              key={avail.id}
                              type="button"
                              onClick={() => updateForm({ disponibilidad: avail.id })}
                              className={`flex flex-col text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                                isSelected
                                  ? "border-primary bg-primary/10 shadow-md ring-2 ring-primary/40"
                                  : "border-border/80 bg-background/50 hover:border-foreground/30 hover:bg-background"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-sm text-foreground">
                                  {avail.title}
                                </span>
                                {isSelected && (
                                  <div className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                    <Check className="h-3 w-3" />
                                  </div>
                                )}
                              </div>
                              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                                {avail.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 9: MOTIVACIÓN PARA UNIRSE */}
                  {currentStep === 9 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
                          <Sparkles className="h-5 w-5 text-amber-500" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Motivación para unirte a Hi COWORKER
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          ¿Por qué deseas formar parte de nuestra comunidad de expertos?
                        </p>
                      </div>

                      <div className="space-y-2 pt-2">
                        <textarea
                          rows={6}
                          value={formData.motivacion}
                          onChange={(e) => updateForm({ motivacion: e.target.value })}
                          className="w-full rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Ejemplo: Me apasiona aplicar la Inteligencia Artificial a problemas reales y ver el impacto directo en pequeños emprendedores. Además, me interesa construir portafolio en una red respaldada y colaborar con desarrolladores de alto nivel..."
                        />

                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="text-muted-foreground">
                            Cuéntanos qué te impulsa a crecer con nosotros.
                          </span>
                          <span
                            className={`font-semibold font-mono ${
                              formData.motivacion.trim().length >= 40
                                ? "text-emerald-500"
                                : "text-amber-500"
                            }`}
                          >
                            {formData.motivacion.trim().length >= 40
                              ? `✓ ${formData.motivacion.trim().length} caracteres`
                              : `${formData.motivacion.trim().length} / 40 min`}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 10: RESUMEN Y CONFIRMACIÓN DE ENVÍO */}
                  {currentStep === 10 && (
                    <div className="space-y-6 animate-fade-in">
                      <div>
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 mb-3">
                          <ShieldCheck className="h-5 w-5" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                          Revisa tu postulación
                        </h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          Verifica tus respuestas antes de enviar tu perfil para la evaluación
                          técnica asistida por Inteligencia Artificial.
                        </p>
                      </div>

                      <div className="space-y-3 pt-1 text-xs">
                        <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-2">
                          <div className="flex items-center justify-between border-b border-border/60 pb-2">
                            <span className="font-bold text-foreground">
                              1. Datos Personales & Especialidad
                            </span>
                            <button
                              type="button"
                              onClick={() => setCurrentStep(1)}
                              className="text-primary hover:underline text-[11px] font-medium cursor-pointer"
                            >
                              Editar
                            </button>
                          </div>
                          <p>
                            <strong className="text-muted-foreground">Nombre:</strong>{" "}
                            {formData.nombreCompleto}
                          </p>
                          <p>
                            <strong className="text-muted-foreground">Teléfono:</strong>{" "}
                            {formData.telefono}
                          </p>
                          <p>
                            <strong className="text-muted-foreground">Especialidad:</strong>{" "}
                            {formData.especialidad} ({formData.anosExperiencia})
                          </p>
                          <p>
                            <strong className="text-muted-foreground">Disponibilidad:</strong>{" "}
                            {formData.disponibilidad}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-2">
                          <div className="flex items-center justify-between border-b border-border/60 pb-2">
                            <span className="font-bold text-foreground">
                              2. Archivos & Stack Técnico
                            </span>
                            <button
                              type="button"
                              onClick={() => setCurrentStep(4)}
                              className="text-primary hover:underline text-[11px] font-medium cursor-pointer"
                            >
                              Editar
                            </button>
                          </div>
                          <p>
                            <strong className="text-muted-foreground">CV PDF:</strong>{" "}
                            {formData.cvFileName ? (
                              <span className="text-emerald-500 font-semibold">
                                ✓ {formData.cvFileName}
                              </span>
                            ) : (
                              <span className="text-amber-500">Resumen en texto ingresado</span>
                            )}
                          </p>
                          <p>
                            <strong className="text-muted-foreground">Tecnologías:</strong>{" "}
                            {formData.tecnologias.join(", ")}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-border/80 bg-background/60 p-4 space-y-2">
                          <div className="flex items-center justify-between border-b border-border/60 pb-2">
                            <span className="font-bold text-foreground">3. Evaluación Abierta</span>
                            <button
                              type="button"
                              onClick={() => setCurrentStep(5)}
                              className="text-primary hover:underline text-[11px] font-medium cursor-pointer"
                            >
                              Editar
                            </button>
                          </div>
                          <p className="line-clamp-2">
                            <strong className="text-muted-foreground">Proyecto Complejo:</strong>{" "}
                            {formData.proyectoComplejo}
                          </p>
                          <p className="line-clamp-2">
                            <strong className="text-muted-foreground">Solución MYPE:</strong>{" "}
                            {formData.solucionMype}
                          </p>
                          <p className="line-clamp-2">
                            <strong className="text-muted-foreground">Motivación:</strong>{" "}
                            {formData.motivacion}
                          </p>
                        </div>
                      </div>

                      {evaluating && (
                        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-xs text-amber-600 dark:text-amber-400 space-y-2 animate-pulse">
                          <div className="flex items-center justify-center gap-2 font-semibold">
                            <BrainCircuit className="h-4 w-4 animate-spin text-amber-500" />
                            <span>
                              {evaluationProgress || "Gemini 3.6 Flash procesando perfil..."}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Controls: Back & Next Buttons */}
                <div className="mt-8 pt-6 border-t border-border/60 flex items-center justify-between gap-4">
                  {currentStep > 1 ? (
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      disabled={evaluating}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Atrás</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {currentStep < TOTAL_STEPS ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      disabled={!isStepValid(currentStep)}
                      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold shadow-lg transition-all ${
                        isStepValid(currentStep)
                          ? "bg-foreground text-background hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                          : "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                      }`}
                    >
                      <span>Continuar</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitPostulation}
                      disabled={evaluating}
                      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full px-8 text-sm font-bold shadow-xl transition-all ${
                        !evaluating
                          ? "bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                          : "bg-muted text-muted-foreground cursor-not-allowed"
                      }`}
                    >
                      {evaluating ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Evaluando con Gemini IA...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Enviar Postulación para Análisis IA</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW BRANCH 1: EXPERT PANEL VIEW */}
          {builderStatus !== "sin_postular" && activeView === "panel_experto" && (
            <ExpertPanel
              candidateName={formData.nombreCompleto || "Experto"}
              userEmail={userEmail}
              builderStatus={builderStatus}
              evaluationResult={evaluationResult}
              technologies={formData.tecnologias}
              specialty={formData.especialidad}
              onViewResultScreen={() => setActiveView("resultado")}
            />
          )}

          {/* VIEW BRANCH 2: RESULT SCREENS (WHEN activeView === "resultado") */}

          {/* MODE 2: RECHAZADO AUTOMÁTICAMENTE (SCORE 0 - 29) */}
          {builderStatus !== "sin_postular" &&
            activeView === "resultado" &&
            (builderStatus === "rechazado_automaticamente" || builderStatus === "rechazado") && (
              <div className="space-y-6 animate-fade-in">
                <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 text-center space-y-5">
                  <div className="h-14 w-14 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center mx-auto">
                    <XCircle className="h-8 w-8" />
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                      Gracias por postular a Hi COWORKER
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-xl mx-auto mt-2 leading-relaxed font-medium">
                      En esta ocasión no superaste la evaluación inicial. Te recomendamos seguir
                      desarrollando proyectos, fortalecer tus habilidades y volver a postular más
                      adelante.
                    </p>
                  </div>

                  {/* TIMELINE COMPONENT */}
                  <OnboardingTimeline type="rechazado_automaticamente" />

                  {/* AI FEEDBACK DETAILS */}
                  <div className="rounded-2xl border border-rose-500/20 bg-card p-6 text-left space-y-3 max-w-2xl mx-auto shadow-xs">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <BrainCircuit className="h-4 w-4" />
                      Feedback de la Evaluación Inicial IA:
                    </h3>
                    <p className="text-xs leading-relaxed text-foreground">
                      {evaluationResult?.mensaje_candidato ||
                        "Analizamos tu portafolio y respuestas técnicas. Te sugerimos acumular mayor práctica en la estructuración de proyectos web, integraciones con APIs y gestión de bases de datos antes de un segundo intento."}
                    </p>
                  </div>

                  {/* Positive Motivating Action */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setBuilderStatus("sin_postular");
                        setActiveView("resultado");
                      }}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer transition-colors"
                    >
                      <RefreshCw className="h-4 w-4 text-primary" />
                      <span>Actualizar Datos y Volver a Postular</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

<<<<<<< HEAD
          {/* MODE 3: REVISIÓN ADMINISTRATIVA (SCORE 30 - 69) */}
          {builderStatus !== "sin_postular" &&
            activeView === "resultado" &&
            builderStatus === "pendiente_revision" && (
              <div className="space-y-8 animate-fade-in">
                <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-8 text-center space-y-5">
                  <div className="h-14 w-14 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center mx-auto">
                    <Clock className="h-8 w-8" />
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                      Tu perfil fue recibido correctamente
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-xl mx-auto mt-2 leading-relaxed font-medium">
                      Nuestra IA detectó potencial en tu experiencia y ahora será revisado por un
                      administrador. En los próximos días recibirás una notificación con el
                      resultado.
                    </p>
                  </div>

                  {/* TIMELINE COMPONENT */}
                  <OnboardingTimeline type="pendiente_revision" />

                  {/* RECURSOS & APRENDIZAJE CONTINUO HIGHLIGHT CARD */}
                  <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 text-left space-y-3 max-w-2xl mx-auto shadow-xs">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm">
                      <BookOpen className="h-5 w-5" />
                      <span>Hi COWORKER Recursos & Aprendizaje Continuo</span>
                    </div>
                    <p className="text-xs text-foreground leading-relaxed">
                      Hi COWORKER proporciona recursos y aprendizaje continuo para fortalecer
                      habilidades profesionales. Mientras tu perfil está en proceso de auditoría, te
                      invitamos a explorar nuestras guías y herramientas.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-card px-3 py-1 text-[11px] font-semibold text-primary">
                        <Sparkles className="h-3 w-3" />
                        Guía de Prompt Engineering & Agentes
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-card px-3 py-1 text-[11px] font-semibold text-primary">
                        <Code2 className="h-3 w-3" />
                        Plantillas de Workflows N8N
                      </span>
                    </div>
                  </div>

                  {/* Detailed AI Report */}
                  {evaluationResult && (
                    <div className="rounded-2xl border border-border bg-card p-6 text-left space-y-4 max-w-2xl mx-auto">
                      <div className="flex items-center justify-between border-b border-border/60 pb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Informe Preliminar IA
                        </span>
                        <span className="text-lg font-black text-amber-500">
                          {evaluationResult.score_general ?? evaluationResult.puntaje} / 100 pts
                        </span>
                      </div>

                      <p className="text-xs text-foreground leading-relaxed">
                        {evaluationResult.resumen_profesional}
                      </p>

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => setActiveView("panel_experto")}
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-6 text-xs font-semibold text-background shadow-md hover:opacity-95 cursor-pointer"
                        >
                          <span>Ver Recursos de Experto</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
=======
          {/* MODE 3: APROBADO */}
          {builderStatus === "aprobado" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center space-y-4">
                <div className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  ¡Felicitaciones! Tu perfil ha sido APROBADO
                </h2>
                <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
                  Ahora formas parte de la red oficial de Builders de Hi COWORKER. Puedes ver los
                  proyectos requeridos por pequeñas empresas y tomar las solicitudes que coincidan
                  con tu stack.
                </p>
                <div className="pt-2">
                  <Link
                    to="/solicitudes/"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-8 text-sm font-semibold text-background shadow-md hover:opacity-95"
                  >
                    Explorar Solicitudes de Clientes
                    <ArrowRight className="h-4 w-4" />
                  </Link>
>>>>>>> 8fe9600ebb9422ed82622b25260cc937f0d06042
                </div>
              </div>
            )}

          {/* MODE 4: APROBADO AUTOMÁTICAMENTE / APROBADO PRELIMINARMENTE (SCORE 70 - 100) */}
          {builderStatus !== "sin_postular" &&
            activeView === "resultado" &&
            (builderStatus === "aprobado_preliminarmente" || builderStatus === "aprobado") && (
              <div className="space-y-6 animate-fade-in">
                <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center space-y-5">
                  <div className="h-14 w-14 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                      🎉 ¡Felicitaciones!
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-xl mx-auto mt-2 leading-relaxed font-medium">
                      Has superado satisfactoriamente la evaluación inicial de Hi COWORKER. Tu
                      perfil ha sido aceptado preliminarmente y ya formas parte de nuestra comunidad
                      de expertos. Próximamente podrás acceder a proyectos, recursos y oportunidades
                      dentro de la plataforma.
                    </p>
                  </div>

                  {/* TIMELINE COMPONENT */}
                  <OnboardingTimeline type="aprobado_preliminarmente" />

                  {/* Sub-score Breakdown */}
                  {evaluationResult && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 max-w-2xl mx-auto pt-2">
                      <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                          Técnico
                        </span>
                        <span className="text-sm font-bold text-blue-500">
                          {evaluationResult.nivel_tecnico_score ?? evaluationResult.puntaje}/100
                        </span>
                      </div>
                      <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                          Comunicación
                        </span>
                        <span className="text-sm font-bold text-purple-500">
                          {evaluationResult.comunicacion_score ?? 85}/100
                        </span>
                      </div>
                      <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                          Resolución
                        </span>
                        <span className="text-sm font-bold text-amber-500">
                          {evaluationResult.resolucion_problemas_score ?? 90}/100
                        </span>
                      </div>
                      <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                          Aprendizaje
                        </span>
                        <span className="text-sm font-bold text-emerald-500">
                          {evaluationResult.potencial_aprendizaje_score ?? 90}/100
                        </span>
                      </div>
                      <div className="rounded-xl border border-border bg-card p-3 text-center">
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                          Compatibilidad
                        </span>
                        <span className="text-sm font-bold text-cyan-500">
                          {evaluationResult.compatibilidad_score ?? 90}/100
                        </span>
                      </div>
                    </div>
                  )}

                  {/* BUTTON: IR A MI PANEL */}
                  <div className="pt-4 flex justify-center">
                    <button
                      onClick={() => setActiveView("panel_experto")}
                      className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-8 text-sm font-bold text-background shadow-xl hover:opacity-95 transition-all cursor-pointer hover:scale-[1.02]"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Ir a mi Panel</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
        </div>
      </main>
    </div>
  );
}
