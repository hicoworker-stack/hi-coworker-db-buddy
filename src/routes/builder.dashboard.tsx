import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Logo } from "@/components/Logo";
import { GlobalLoadingScreen } from "@/components/GlobalLoadingScreen";
import { supabase } from "@/integrations/supabase/client";
import { evaluateBuilderFn, type BuilderEvaluationResult } from "@/lib/server-fns";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  FileCheck2,
  Code2,
  CheckCircle2,
  Users,
  Clock,
  Lock,
  LogOut,
  ChevronRight,
  Send,
  HelpCircle,
  FileText,
  Building2,
  Check,
  AlertCircle,
  Upload,
  ExternalLink,
  Bot,
  RefreshCw,
  Award,
  BookOpen,
} from "lucide-react";

export const Route = createFileRoute("/builder/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard Builder — Hi COWORKER" },
      {
        name: "description",
        content: "Panel de postulación y evaluación asistida por IA para Builders.",
      },
    ],
  }),
  component: BuilderDashboardPage,
});

const TEST_QUESTIONS = [
  {
    id: 1,
    pregunta: "Stack & Herramientas Principales",
    descripcion:
      "¿Cuáles son las tecnologías, frameworks y herramientas clave que dominas para construir soluciones (ej. React, TypeScript, Python, Supabase, N8N, Gemini API)?",
    placeholder:
      "Ej: Domino React + TypeScript para frontend, Node.js y Python para backend, Supabase para base de datos y @google/genai SDK para agentes e IA...",
  },
  {
    id: 2,
    pregunta: "Resolución de Problemas de Negocio",
    descripcion:
      "Describe un ejemplo real donde transformaste un problema de negocio ambiguo en una solución técnica funcional y medible.",
    placeholder:
      "Ej: Un cliente perdía ventas por no responder fuera de horario. Implementé un bot de captura en WhatsApp integrado con Supabase que redujo el tiempo de respuesta a 10s...",
  },
  {
    id: 3,
    pregunta: "Integración de IA & Modelos de Lenguaje",
    descripcion:
      "¿Cómo has integrado modelos LLM (ej. Gemini) o automatizaciones avanzadas en tus proyectos?",
    placeholder:
      "Ej: He utilizado Gemini Flash para análisis de datos estructurados mediante JSON Schema, generación de minutas y extracción automática de información de facturas...",
  },
  {
    id: 4,
    pregunta: "Descubrimiento de Requisitos con Clientes MYPE",
    descripcion:
      "Un cliente no técnico solicita 'una IA que haga mis ventas automáticamente'. ¿Cómo abordas el descubrimiento de necesidades y definición de alcance?",
    placeholder:
      "Ej: Desgloso el flujo en 3 etapas simples (captura de lead, calificación y agendamiento). Defino entregables claros y un alcance MVP sin sobre-prometer...",
  },
  {
    id: 5,
    pregunta: "Equilibrio entre Velocidad y Calidad",
    descripcion:
      "¿Cómo equilibras la velocidad de entrega de un prototipo (días/semanas) con la mantenibilidad y calidad del código?",
    placeholder:
      "Ej: Utilizo plantillas modulares TypeScript con arquitectura limpia, manejo de tipos riguroso y separación de componentes para iterar rápido sin deuda técnica...",
  },
  {
    id: 6,
    pregunta: "Resiliencia, Fallos y Alucinaciones",
    descripcion:
      "En un entorno de producción, ¿cómo manejas errores de API externa, timeouts o alucinaciones de modelos de IA?",
    placeholder:
      "Ej: Implemento retries exponenciales, esquemas de validación JSON estrictos, límites de temperatura bajos (0.1-0.2) y fallbacks elegantes si la API falla...",
  },
  {
    id: 7,
    pregunta: "Motivación para unirte a Hi COWORKER",
    descripcion:
      "¿Por qué te interesa unirte a la comunidad de Builders de Hi COWORKER y resolver desafíos para pequeñas empresas?",
    placeholder:
      "Ej: Me apasiona aplicar la IA a problemas del mundo real y ver el impacto directo de la tecnología en negocios pequeños que necesitan automatización...",
  },
];

interface BuilderProfileData {
  nombreCompleto: string;
  email: string;
  especialidad: string;
  anosExperiencia: string;
  githubUrl: string;
  linkedinUrl: string;
  portafolioUrl: string;
  cvText: string;
  portafolioText: string;
}

function BuilderDashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<unknown>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [builderStatus, setBuilderStatus] = useState<
    "sin_postular" | "pendiente_revision" | "aprobado" | "rechazado"
  >("sin_postular");

  // Multi-step form state
  const [activeStep, setActiveStep] = useState<number>(1);
  const [profile, setProfile] = useState<BuilderProfileData>({
    nombreCompleto: "",
    email: "",
    especialidad: "Fullstack AI Engineer",
    anosExperiencia: "3",
    githubUrl: "",
    linkedinUrl: "",
    portafolioUrl: "",
    cvText: "",
    portafolioText: "",
  });

  const [testAnswers, setTestAnswers] = useState<Record<number, string>>({});
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationProgress, setEvaluationProgress] = useState<string>("");
  const [evaluationResult, setEvaluationResult] = useState<BuilderEvaluationResult | null>(null);

  // Load session and existing builder postulation
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data: sData } = await supabase.auth.getSession();
        if (isMounted) {
          if (!sData?.session) {
            // Not logged in -> set mock email or redirect
            setSession(null);
            setLoadingSession(false);
            return;
          }
          const user = sData.session.user;
          setSession(sData.session);
          setProfile((prev) => ({
            ...prev,
            email: user.email || "builder@hicoworker.com",
            nombreCompleto:
              user.user_metadata?.full_name || user.email?.split("@")[0] || "Builder Candidate",
          }));

          // Check DB / Local storage for existing builder postulation
          const localBuilders = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
          const existingLocal = localBuilders.find((b: { id: string }) => b.id === user.id);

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
            // Check Supabase
            const { data: dbBuilder } = await supabase
              .from("builders")
              .select("*")
              .eq("id", user.id)
              .maybeSingle();

            if (dbBuilder) {
              setBuilderStatus(
                (dbBuilder.estado as "pendiente_revision" | "aprobado" | "rechazado") ||
                  "pendiente_revision",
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

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("sb-mock-session");
    window.location.assign("/login");
  };

  const handleAnswerChange = (questionId: number, value: string) => {
    setTestAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const isFormValid = () => {
    if (!profile.nombreCompleto || !profile.especialidad) return false;
    // Check at least 5 test answers completed
    const filledCount = Object.values(testAnswers).filter((ans) => ans.trim().length > 10).length;
    return filledCount >= 5;
  };

  const handleSubmitPostulation = async (e: FormEvent) => {
    e.preventDefault();
    setEvaluating(true);

    try {
      setEvaluationProgress("Analizando trayectoria profesional y CV...");
      await new Promise((r) => setTimeout(r, 600));

      setEvaluationProgress("Evaluando respuestas del Test Inteligente con Gemini 3.6 Flash...");
      await new Promise((r) => setTimeout(r, 800));

      setEvaluationProgress("Sintetizando nivel técnico, fortalezas y compatibilidad...");
      await new Promise((r) => setTimeout(r, 600));

      const formattedAnswers = TEST_QUESTIONS.map((q) => ({
        preguntaId: q.id,
        pregunta: q.pregunta,
        respuesta: testAnswers[q.id] || "No respondió formalmente esta pregunta.",
      }));

      // Get user ID
      const { data: s } = await supabase.auth.getSession();
      const userId = s?.session?.user?.id || "builder-user-" + Date.now();

      const res = await evaluateBuilderFn({
        data: {
          builderId: userId,
          nombreCompleto: profile.nombreCompleto,
          email: profile.email,
          especialidad: profile.especialidad,
          anosExperiencia: profile.anosExperiencia,
          githubUrl: profile.githubUrl,
          linkedinUrl: profile.linkedinUrl,
          portafolioUrl: profile.portafolioUrl,
          cvText:
            profile.cvText ||
            `Experiencia profesional en ${profile.especialidad} por ${profile.anosExperiencia} años.`,
          portafolioText: profile.portafolioText,
          testRespuestas: formattedAnswers,
        },
      });

      if (res && res.evaluation) {
        setEvaluationResult(res.evaluation);
        setBuilderStatus("pendiente_revision");

        // Save to local storage mock builders table so it persists cleanly
        const existingBuilders = JSON.parse(localStorage.getItem("sb-mock-table-builders") || "[]");
        const updatedBuilders = [
          ...existingBuilders.filter((b: { id: string }) => b.id !== userId),
          {
            id: userId,
            estado: "pendiente_revision",
            habilidades: res.evaluation.tecnologias_detectadas,
            portafolio_url: profile.portafolioUrl || null,
            motivacion: res.evaluation.resumen_profesional,
            puntaje_reto: res.evaluation.puntaje,
            resultado_reto: JSON.stringify(res.evaluation),
            creado_en: new Date().toISOString(),
          },
        ];
        localStorage.setItem("sb-mock-table-builders", JSON.stringify(updatedBuilders));
      }
    } catch (err) {
      console.error("[BuilderDashboard] Error during evaluation:", err);
      setEvaluationProgress(
        "Ocurrió un error al evaluar tu postulación. Verifica tu conexión e inténtalo nuevamente.",
      );
    } finally {
      setEvaluating(false);
    }
  };

  if (loadingSession) {
    return <GlobalLoadingScreen fullScreen text="Cargando panel de builder" />;
  }

  // Not logged in UI
  if (!session) {
    return (
      <div className="min-h-screen bg-transparent text-foreground flex flex-col justify-center items-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
          <Logo className="h-8 w-auto mx-auto mb-4" />
          <h1 className="text-2xl font-bold tracking-tight">Acceso Exclusivo para Builders</h1>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Inicia sesión o regístrate como Builder para acceder al test de selección asistido por
            Inteligencia Artificial.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/login"
              search={{ role: "builder", redirect: "/builder/dashboard" }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background shadow-md hover:opacity-95"
            >
              Iniciar Sesión / Registro Builder
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/builders" className="text-xs text-muted-foreground hover:text-foreground">
              Volver a la Landing de Builders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <Logo className="h-6 w-auto" />
            </Link>
            <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              Panel de Postulación Builder
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col text-right text-xs">
              <span className="font-semibold">{profile.nombreCompleto}</span>
              <span className="text-muted-foreground text-[11px]">{profile.email}</span>
            </div>

            <button
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 py-10">
        <div className="mx-auto max-w-5xl px-6">
          {/* Status Header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1">
                <Users className="h-4 w-4 text-primary" />
                <span>Estado de Candidatura</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                {builderStatus === "sin_postular" && "Proceso de Selección Builder"}
                {builderStatus === "pendiente_revision" && "Postulación en Revisión"}
                {builderStatus === "aprobado" && "¡Perfil Aprobado como Builder!"}
                {builderStatus === "rechazado" && "Postulación No Aprobada"}
              </h1>
            </div>

            {/* Status Badges */}
            <div>
              {builderStatus === "sin_postular" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Clock className="h-3.5 w-3.5 animate-spin" />
                  Paso {activeStep} de 3 — En Curso
                </span>
              )}

              {builderStatus === "pendiente_revision" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-600 dark:text-amber-400 shadow-sm animate-pulse">
                  <Clock className="h-4 w-4" />
                  PENDIENTE DE REVISIÓN
                </span>
              )}

              {builderStatus === "aprobado" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 shadow-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  APROBADO
                </span>
              )}

              {builderStatus === "rechazado" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-600 dark:text-red-400">
                  <AlertCircle className="h-4 w-4" />
                  NO APROBADO
                </span>
              )}
            </div>
          </div>

          {/* MODE 1: FORMULARIO DE POSTULACIÓN (SIN POSTULAR) */}
          {builderStatus === "sin_postular" && (
            <div className="space-y-8">
              {/* Step indicator */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all ${
                    activeStep === 1
                      ? "border-primary bg-primary/5 text-foreground shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <Code2 className="h-4 w-4" />
                    <span>1. Perfil & CV</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all ${
                    activeStep === 2
                      ? "border-primary bg-primary/5 text-foreground shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <ExternalLink className="h-4 w-4" />
                    <span>2. Portafolio</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all ${
                    activeStep === 3
                      ? "border-primary bg-primary/5 text-foreground shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <BrainCircuit className="h-4 w-4 text-amber-500" />
                    <span>3. Test (7 Preguntas)</span>
                  </div>
                </button>
              </div>

              {/* Form Container */}
              <form
                onSubmit={handleSubmitPostulation}
                className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-8"
              >
                {/* STEP 1: PERFIL & CV */}
                {activeStep === 1 && (
                  <div className="space-y-6">
                    <div className="border-b border-border/60 pb-4">
                      <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Code2 className="h-5 w-5 text-primary" />
                        Paso 1: Información Profesional y CV
                      </h2>
                      <p className="text-xs text-muted-foreground mt-1">
                        Cuéntanos sobre tu especialidad y experiencia para que la IA contextualice
                        tu evaluación.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium mb-1">Nombre Completo *</label>
                        <input
                          type="text"
                          required
                          value={profile.nombreCompleto}
                          onChange={(e) =>
                            setProfile({ ...profile, nombreCompleto: e.target.value })
                          }
                          className="w-full h-10 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Tu nombre completo"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Especialidad / Rol *
                        </label>
                        <select
                          value={profile.especialidad}
                          onChange={(e) => setProfile({ ...profile, especialidad: e.target.value })}
                          className="w-full h-10 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                          <option value="Fullstack AI Engineer">Fullstack AI Engineer</option>
                          <option value="AI & Automation Specialist">
                            AI & Automation Specialist (N8N, Python)
                          </option>
                          <option value="Frontend & UI/UX Developer">
                            Frontend & UI/UX Developer (React / Next)
                          </option>
                          <option value="Backend & Database Architect">
                            Backend & Database Architect (Supabase, Node)
                          </option>
                          <option value="Prompt & LLM Engineer">Prompt & LLM Engineer</option>
                          <option value="Soluciones MYPE Freelance">
                            Desarrollador de Soluciones MYPE
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Años de Experiencia *
                        </label>
                        <select
                          value={profile.anosExperiencia}
                          onChange={(e) =>
                            setProfile({ ...profile, anosExperiencia: e.target.value })
                          }
                          className="w-full h-10 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                          <option value="1">1 año</option>
                          <option value="2">2 años</option>
                          <option value="3">3 a 5 años</option>
                          <option value="6">Más de 5 años</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">Email de Contacto</label>
                        <input
                          type="email"
                          disabled
                          value={profile.email}
                          className="w-full h-10 rounded-xl border border-border bg-muted/40 px-3.5 text-sm text-muted-foreground cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* CV Text / Upload */}
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Carga tu CV o Biografía Profesional (PDF / Texto)
                      </label>
                      <textarea
                        rows={5}
                        value={profile.cvText}
                        onChange={(e) => setProfile({ ...profile, cvText: e.target.value })}
                        className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="Pega el contenido de tu CV o escribe un resumen detallado de tu trayectoria, empresas donde has trabajado y proyectos entregados..."
                      />
                      <p className="mt-1 text-[11px] text-muted-foreground flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        Gemini IA extraerá automáticamente tus años de experiencia ystack técnico de
                        esta información.
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setActiveStep(2)}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-6 text-xs font-semibold text-background hover:opacity-90"
                      >
                        Continuar a Portafolio
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: PORTAFOLIO */}
                {activeStep === 2 && (
                  <div className="space-y-6">
                    <div className="border-b border-border/60 pb-4">
                      <h2 className="text-lg font-semibold flex items-center gap-2">
                        <ExternalLink className="h-5 w-5 text-primary" />
                        Paso 2: Enlaces de Portafolio y Proyectos
                      </h2>
                      <p className="text-xs text-muted-foreground mt-1">
                        Muestra tu trabajo previo, repositorio o aplicaciones publicadas.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          URL de Portafolio o Sitio Web
                        </label>
                        <input
                          type="url"
                          value={profile.portafolioUrl}
                          onChange={(e) =>
                            setProfile({ ...profile, portafolioUrl: e.target.value })
                          }
                          className="w-full h-10 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="https://tuportafolio.com"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Perfil de GitHub (Opcional)
                        </label>
                        <input
                          type="url"
                          value={profile.githubUrl}
                          onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                          className="w-full h-10 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="https://github.com/tu-usuario"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium mb-1">
                          Perfil de LinkedIn (Opcional)
                        </label>
                        <input
                          type="url"
                          value={profile.linkedinUrl}
                          onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                          className="w-full h-10 rounded-xl border border-border bg-background px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="https://linkedin.com/in/tu-perfil"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Descripción de tus 2-3 proyectos más importantes
                      </label>
                      <textarea
                        rows={4}
                        value={profile.portafolioText}
                        onChange={(e) => setProfile({ ...profile, portafolioText: e.target.value })}
                        className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/50"
                        placeholder="Ejemplo: 1. Chatbot conversacional para e-commerce con Gemini y Supabase. 2. Sistema de automatización de facturación en Python para distribuidora local..."
                      />
                    </div>

                    <div className="flex justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveStep(1)}
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-5 text-xs font-medium hover:bg-muted"
                      >
                        Anterior
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveStep(3)}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-6 text-xs font-semibold text-background hover:opacity-90"
                      >
                        Ir al Test Inteligente (7 Preguntas)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: TEST INTELIGENTE DE 7 PREGUNTAS */}
                {activeStep === 3 && (
                  <div className="space-y-6">
                    <div className="border-b border-border/60 pb-4 flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                          <BrainCircuit className="h-5 w-5 text-amber-500" />
                          Paso 3: Test Inteligente de Selección (7 Preguntas)
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1">
                          Evaluación técnica y de criterio práctico. Gemini IA analizará tus
                          respuestas para generar el informe.
                        </p>
                      </div>

                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        {Object.values(testAnswers).filter((a) => a.trim().length > 10).length} / 7
                        Respondidas
                      </span>
                    </div>

                    <div className="space-y-6">
                      {TEST_QUESTIONS.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-xl border border-border/80 bg-background/50 p-4 sm:p-5 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-semibold text-sm flex items-center gap-2">
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                                {q.id}
                              </span>
                              {q.pregunta}
                            </h3>
                            {testAnswers[q.id]?.trim().length > 10 && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed pl-7">
                            {q.descripcion}
                          </p>
                          <div className="pl-7 pt-1">
                            <textarea
                              rows={3}
                              value={testAnswers[q.id] || ""}
                              onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                              className="w-full rounded-xl border border-border bg-background p-3 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/50"
                              placeholder={q.placeholder}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Submit Bar */}
                    <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setActiveStep(2)}
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-5 text-xs font-medium hover:bg-muted"
                      >
                        Anterior
                      </button>

                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button
                          type="submit"
                          disabled={evaluating || !isFormValid()}
                          className={`w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold shadow-lg transition-all ${
                            isFormValid() && !evaluating
                              ? "bg-foreground text-background hover:scale-[1.02] cursor-pointer"
                              : "bg-muted text-muted-foreground cursor-not-allowed"
                          }`}
                        >
                          {evaluating ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin text-amber-500" />
                              <span>Analizando con Gemini IA...</span>
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              <span>Enviar Postulación para Análisis IA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {!isFormValid() && (
                      <p className="text-[11px] text-amber-500 text-center sm:text-right">
                        * Por favor completa tu nombre, especialidad y al menos 5 preguntas del test
                        para habilitar el envío.
                      </p>
                    )}

                    {evaluating && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-center text-xs text-amber-600 dark:text-amber-400 space-y-2 animate-pulse">
                        <div className="flex items-center justify-center gap-2 font-medium">
                          <BrainCircuit className="h-4 w-4 animate-bounce" />
                          <span>{evaluationProgress || "Gemini IA procesando datos..."}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </form>
            </div>
          )}

          {/* MODE 2: PENDIENTE DE REVISIÓN */}
          {builderStatus === "pendiente_revision" && (
            <div className="space-y-8">
              {/* Banner */}
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 shadow-sm space-y-3">
                <div className="flex items-center gap-2 font-bold text-amber-600 dark:text-amber-400 text-base">
                  <ShieldCheck className="h-5 w-5" />
                  <span>
                    Tu Postulación fue Analizada por Gemini IA y está Pendiente de Aprobación
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-3xl">
                  Hemos generado tu informe de evaluación técnico. Un correo automático ha sido
                  enviado al Administrador de Hi COWORKER con la recomendación de contratación.
                  Mientras tu perfil esté en estado <strong>PENDIENTE DE REVISIÓN</strong>, tu
                  acceso a las solicitudes de clientes permanecerá temporalmente restringido.
                </p>
              </div>

              {/* AI Evaluation Report Preview Card */}
              {evaluationResult ? (
                <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-6 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Informe Inteligente Generado por IA
                      </span>
                      <h2 className="text-xl font-bold tracking-tight mt-0.5">
                        Resultado de la Evaluación Técnica
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex flex-col text-right">
                        <span className="text-[10px] text-muted-foreground font-semibold">
                          PUNTAJE GLOBAL
                        </span>
                        <span className="text-2xl font-black text-emerald-500">
                          {evaluationResult.puntaje} / 100
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    {/* Resumen */}
                    <div className="rounded-xl border border-border/70 bg-background/60 p-4 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        Resumen Profesional
                      </h3>
                      <p className="text-xs leading-relaxed text-foreground">
                        {evaluationResult.resumen_profesional}
                      </p>
                    </div>

                    {/* Nivel & Compatibilidad */}
                    <div className="rounded-xl border border-border/70 bg-background/60 p-4 space-y-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Nivel Técnico Estimado
                        </span>
                        <span className="text-sm font-semibold text-foreground">
                          {evaluationResult.nivel_tecnico}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Compatibilidad Hi COWORKER
                        </span>
                        <span className="text-xs text-emerald-500 font-medium">
                          {evaluationResult.compatibilidad}
                        </span>
                      </div>
                    </div>

                    {/* Tecnologias Detectadas */}
                    <div className="rounded-xl border border-border/70 bg-background/60 p-4 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Code2 className="h-3.5 w-3.5 text-blue-500" />
                        Tecnologías Detectadas
                      </h3>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {evaluationResult.tecnologias_detectadas?.map((tech, idx) => (
                          <span
                            key={idx}
                            className="inline-block rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-mono text-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Fortalezas */}
                    <div className="rounded-xl border border-border/70 bg-background/60 p-4 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-amber-500" />
                        Fortalezas Clave
                      </h3>
                      <ul className="text-xs space-y-1.5 text-foreground">
                        {evaluationResult.fortalezas?.map((f, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Lock Callout */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Lock className="h-5 w-5 text-amber-500 shrink-0" />
                      <span>
                        El acceso a las solicitudes de clientes estará bloqueado hasta que el
                        Administrador apruebe tu solicitud.
                      </span>
                    </div>

                    <button
                      onClick={() => setBuilderStatus("sin_postular")}
                      className="text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer"
                    >
                      Editar / Re-enviar Test
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
                  Tu informe ha sido guardado. Esperando la decisión del Administrador.
                </div>
              )}
            </div>
          )}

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
                </div>
              </div>
            </div>
          )}

          {/* MODE 4: RECHAZADO */}
          {builderStatus === "rechazado" && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center space-y-4">
              <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
              <h2 className="text-xl font-bold tracking-tight">
                Postulación No Aprobada en esta oportunidad
              </h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                El Administrador ha revisado tu postulación. Te sugerimos fortalecer tus proyectos
                en tu portafolio y re-intentar el test más adelante.
              </p>
              <button
                onClick={() => setBuilderStatus("sin_postular")}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-5 text-xs font-semibold hover:bg-muted cursor-pointer"
              >
                Volver a intentar el Test
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
