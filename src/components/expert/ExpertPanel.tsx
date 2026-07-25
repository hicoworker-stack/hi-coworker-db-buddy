import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BrainCircuit,
  CheckCircle2,
  Code2,
  Award,
  Sparkles,
  BookOpen,
  FolderGit2,
  Zap,
  ArrowRight,
  Download,
  ExternalLink,
  MessageSquare,
  Building2,
  Clock,
  Briefcase,
  Layers,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Check,
} from "lucide-react";
import type { BuilderEvaluationResult } from "@/lib/server-fns";
import { MarketplaceSection } from "./MarketplaceSection";

interface ExpertPanelProps {
  candidateName: string;
  userEmail: string;
  builderStatus: string;
  evaluationResult: BuilderEvaluationResult | null;
  technologies: string[];
  specialty: string;
  onViewResultScreen?: () => void;
}

const RECOMMENDED_RESOURCES = [
  {
    id: "res-1",
    title: "Kit de Automatización N8N & Make para MYPES",
    type: "Plantilla & Workflow",
    description:
      "Flujos preconfigurados para conectar WhatsApp Business, Google Sheets, Gmail y Webhooks de ventas.",
    tag: "Herramienta",
    icon: Zap,
    downloadUrl: "#",
  },
  {
    id: "res-2",
    title: "Guía de Arquitectura de Agentes Gemini API & RAG",
    type: "Documentación Técnica",
    description:
      "Buenas prácticas de prompt engineering, grounding con Google Search, function calling y estructuración de JSON.",
    tag: "IA & LLMs",
    icon: Cpu,
    downloadUrl: "#",
  },
  {
    id: "res-3",
    title: "Plantilla de Propuesta y Estimación para Clientes MYPE",
    type: "Documento",
    description:
      "Modelo de contrato, cronograma por hitos y entregables claros para proyectos de digitalización rápida.",
    tag: "Gestión",
    icon: BookOpen,
    downloadUrl: "#",
  },
  {
    id: "res-4",
    title: "Masterclass: Diseño de Agentes con Supabase Vector & Python",
    type: "Webinar Grabado",
    description:
      "Sesión exclusiva de 45 minutos sobre almacenamiento de embeddings y búsqueda semántica en tiempo real.",
    tag: "Comunidad",
    icon: Sparkles,
    downloadUrl: "#",
  },
];

const MOCK_UPCOMING_PROJECTS = [
  {
    id: "proj-101",
    cliente: "Boutique Moda Chic MYPE",
    titulo: "Agente IA en WhatsApp para Catálogo y Pedidos",
    categoria: "Automatización & IA",
    presupuesto: "$450 - $600 USD",
    plazo: "2 semanas",
    tecnologias: ["N8N", "Gemini API", "WhatsApp Webhook"],
    proximamente: true,
  },
  {
    id: "proj-102",
    cliente: "Clínica Dental OdontoSalud",
    titulo: "Sistema Web de Agendamiento Inteligente y Recordatorios",
    categoria: "Desarrollo Web",
    presupuesto: "$700 - $900 USD",
    plazo: "3 semanas",
    tecnologias: ["React", "TypeScript", "Supabase", "Twilio"],
    proximamente: true,
  },
  {
    id: "proj-103",
    cliente: "Distribuidora Logística del Sur",
    titulo: "Dashboard de Control de Inventario y Predicción de Demanda",
    categoria: "Fullstack AI",
    presupuesto: "$1,200 USD",
    plazo: "4 semanas",
    tecnologias: ["Python", "FastAPI", "React", "Recharts"],
    proximamente: true,
  },
];

export function ExpertPanel({
  candidateName,
  userEmail,
  builderStatus,
  evaluationResult,
  technologies,
  specialty,
  onViewResultScreen,
}: ExpertPanelProps) {
  const [downloadModal, setDownloadModal] = useState<string | null>(null);

  const scoreGeneral = evaluationResult?.score_general ?? evaluationResult?.puntaje ?? 85;
  const nivelTecnicoScore = evaluationResult?.nivel_tecnico_score ?? scoreGeneral;
  const comunicacionScore = evaluationResult?.comunicacion_score ?? 85;
  const resolucionScore = evaluationResult?.resolucion_problemas_score ?? 90;
  const potencialScore = evaluationResult?.potencial_aprendizaje_score ?? 90;
  const compatibilidadScore = evaluationResult?.compatibilidad_score ?? 88;

  const detectedSpecialties = [
    specialty || "Fullstack AI Engineer",
    evaluationResult?.nivel_tecnico || "Mid-Senior Developer",
    "Automatizaciones MYPE & Agentes IA",
  ];

  const allTechs =
    technologies && technologies.length > 0
      ? technologies
      : ["React", "TypeScript", "Python", "Gemini API", "Supabase", "N8N", "Tailwind CSS"];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* HEADER BANNER / BIENVENIDA */}
      <div className="rounded-3xl border border-border bg-gradient-to-r from-card via-card/90 to-card p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <BrainCircuit className="h-48 w-48 text-primary" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Experto Aceptado Preliminarmente
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-semibold text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Red de Creadores Hi COWORKER
              </span>
            </div>

            {onViewResultScreen && (
              <button
                onClick={onViewResultScreen}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Ver Informe de Evaluación IA</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              ¡Bienvenido a tu Panel de Experto, {candidateName}!
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Tu perfil ha sido auditado y aprobado por nuestro motor de inteligencia artificial.
              Desde este panel podrás gestionar tu perfil profesional, acceder a recursos de
              capacitación y postular a proyectos de clientes.
            </p>
          </div>
        </div>
      </div>

      {/* SECCIÓN 1: ESTADO DEL PERFIL */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <span>Estado del Perfil & Métricas Técnicas</span>
          </h2>
          <span className="text-xs font-semibold text-muted-foreground">
            Auditoría de IA completada
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-1 shadow-2xs">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
              Score General
            </span>
            <span className="text-xl font-black text-emerald-500">{scoreGeneral} / 100</span>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-1 shadow-2xs">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
              Nivel Técnico
            </span>
            <span className="text-xl font-black text-blue-500">{nivelTecnicoScore} / 100</span>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-1 shadow-2xs">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
              Comunicación
            </span>
            <span className="text-xl font-black text-purple-500">{comunicacionScore} / 100</span>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-1 shadow-2xs">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
              Resolución Prob.
            </span>
            <span className="text-xl font-black text-amber-500">{resolucionScore} / 100</span>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-1 shadow-2xs">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
              Potencial Apren.
            </span>
            <span className="text-xl font-black text-emerald-500">{potencialScore} / 100</span>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 text-center space-y-1 shadow-2xs">
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">
              Compatibilidad
            </span>
            <span className="text-xl font-black text-cyan-500">{compatibilidadScore} / 100</span>
          </div>
        </div>
      </div>

      {/* SECCIÓN 2 & 3: ESPECIALIDADES DETECTADAS & TECNOLOGÍAS DOMINADAS */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Especialidades detectadas */}
        <div className="rounded-3xl border border-border bg-card p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-sm">
            <BrainCircuit className="h-4 w-4 text-primary" />
            <h3>Especialidades Detectadas por Gemini IA</h3>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Áreas de alta fortaleza profesional identificadas en tu CV, prueba técnica y portafolio:
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {detectedSpecialties.map((spec, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
              >
                <Sparkles className="h-3 w-3" />
                {spec}
              </span>
            ))}
          </div>
        </div>

        {/* Tecnologías dominadas */}
        <div className="rounded-3xl border border-border bg-card p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Code2 className="h-4 w-4 text-blue-500" />
            <h3>Tecnologías Dominadas</h3>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Stack tecnológico validado para la creación de aplicaciones y automatizaciones:
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {allTechs.map((tech, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/60 px-2.5 py-1 text-xs font-mono font-medium text-foreground"
              >
                <Check className="h-3 w-3 text-emerald-500" />
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* SECCIÓN 4: RECURSOS RECOMENDADOS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-purple-500" />
              <span>Recursos Recomendados para Expertos</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Herramientas, plantillas y guías exclusivas para acelerar tus proyectos de desarrollo
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RECOMMENDED_RESOURCES.map((res) => {
            const IconComp = res.icon;
            return (
              <div
                key={res.id}
                className="rounded-2xl border border-border bg-card p-5 space-y-3 flex flex-col justify-between shadow-2xs hover:border-primary/40 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <IconComp className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-border bg-muted text-muted-foreground">
                      {res.tag}
                    </span>
                  </div>

                  <h3 className="font-bold text-xs leading-snug text-foreground">{res.title}</h3>

                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {res.description}
                  </p>
                </div>

                <button
                  onClick={() => setDownloadModal(res.title)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer transition-colors w-full"
                >
                  <Download className="h-3.5 w-3.5 text-primary" />
                  <span>Acceder / Descargar</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECCIÓN 5: MARKETPLACE INTERNO DE PROYECTOS DISPONIBLES */}
      <MarketplaceSection
        candidateName={candidateName}
        userEmail={userEmail}
        builderScore={scoreGeneral}
        specialty={specialty}
        technologies={allTechs}
        builderStatus={builderStatus}
      />

      {/* DOWNLOAD MODAL NOTIFICATION */}
      {downloadModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl border border-border bg-card p-6 space-y-4 shadow-2xl text-center">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Download className="h-6 w-6" />
            </div>

            <div>
              <h3 className="font-bold text-base text-foreground">Acceso a Recurso de Experto</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Has solicitado acceso a:{" "}
                <strong className="text-foreground">{downloadModal}</strong>.
              </p>
            </div>

            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs text-foreground text-left leading-relaxed">
              ✓ El enlace de descarga segura y la plantilla han sido habilitados para tu usuario de
              experto ({userEmail}).
            </div>

            <button
              onClick={() => setDownloadModal(null)}
              className="inline-flex h-10 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background px-6 shadow-md hover:opacity-95 cursor-pointer w-full"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
