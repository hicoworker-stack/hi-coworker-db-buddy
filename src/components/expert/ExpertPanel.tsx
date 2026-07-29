import { useState, useEffect } from "react";
import {
  BrainCircuit,
  CheckCircle2,
  Code2,
  Award,
  Sparkles,
  BookOpen,
  Zap,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Check,
  Clock,
  Bot,
  Briefcase,
  ChevronDown,
  Filter,
} from "lucide-react";
import type { BuilderEvaluationResult } from "@/lib/server-fns";
import { MarketplaceSection } from "./MarketplaceSection";
import { ExpertAIAssistant } from "./ExpertAIAssistant";
import { fetchAssignedProjectsForExpert, type AssignedProject } from "@/lib/marketplace";
import { supabase } from "@/integrations/supabase/client";

interface ExpertPanelProps {
  candidateName: string;
  userEmail: string;
  builderStatus: string;
  evaluationResult: BuilderEvaluationResult | null;
  technologies: string[];
  specialty: string;
  onViewResultScreen?: () => void;
}

const RESOURCES = [
  {
    id: "res-1",
    title: "Agentes & Prompt Engineering",
    desc: "Guía de integración con Google Gemini API, RAG y estructuración de JSON.",
    tag: "IA",
    icon: Cpu,
  },
  {
    id: "res-2",
    title: "Workflows de Automatización N8N",
    desc: "Plantillas de flujos preconfigurados para WhatsApp, Webhooks y Google Sheets.",
    tag: "Automatización",
    icon: Zap,
  },
  {
    id: "res-3",
    title: "Arquitectura Fullstack React & Supabase",
    desc: "Estructuración de proyectos web, autenticación y base de datos relacional.",
    tag: "Desarrollo",
    icon: Code2,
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
  const [activeTab, setActiveTab] = useState<"panel" | "proyectos" | "asistente">("panel");
  const [selectedCardView, setSelectedCardView] = useState<
    "puntuacion" | "especialidad" | "stack" | "guias"
  >("puntuacion");
  const [assignedProjects, setAssignedProjects] = useState<AssignedProject[]>([]);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const { data: s } = await supabase.auth.getSession();
        const userId = s?.session?.user?.id;
        const list = await fetchAssignedProjectsForExpert(userEmail, userId);
        setAssignedProjects(list);
      } catch (e) {
        console.warn("[ExpertPanel] Error loading assigned projects:", e);
      }
    };

    loadProjects();

    const handleRefresh = () => {
      loadProjects();
    };

    window.addEventListener("solicitud_created", handleRefresh);
    window.addEventListener("solicitud_updated", handleRefresh);
    window.addEventListener("supabase_table_changed", handleRefresh);

    return () => {
      window.removeEventListener("solicitud_created", handleRefresh);
      window.removeEventListener("solicitud_updated", handleRefresh);
      window.removeEventListener("supabase_table_changed", handleRefresh);
    };
  }, [userEmail]);

  const scoreGeneral = evaluationResult?.score_general ?? evaluationResult?.puntaje ?? null;

  const detectedSpecialties = [
    specialty || "Fullstack AI Engineer",
    evaluationResult?.nivel_tecnico || "Creador Digital",
  ];

  const allTechs =
    technologies && technologies.length > 0
      ? technologies
      : ["React", "TypeScript", "Python", "Gemini API", "Supabase"];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER BANNER */}
      <div className="rounded-2xl border border-border/50 bg-card/15 backdrop-blur-md p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Experto Registrado — Aprobado
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                <ShieldCheck className="h-3 w-3 text-primary" />
                Red Hi COWORKER
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Hola, {candidateName}
            </h1>
            <p className="text-xs text-muted-foreground max-w-xl">
              Gestiona tus proyectos asignados, consulta a tu Asistente Experto IA y revisa tu stack
              técnico.
            </p>
          </div>

          {onViewResultScreen && evaluationResult && (
            <button
              type="button"
              onClick={onViewResultScreen}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer"
            >
              <span>Ver Informe IA</span>
              <ChevronRight className="h-3.5 w-3.5 text-primary" />
            </button>
          )}
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-border/60 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("proyectos")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "proyectos"
              ? "bg-primary text-primary-foreground font-bold shadow-xs"
              : "bg-card/20 backdrop-blur-xs border border-border/50 text-muted-foreground hover:text-foreground"
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" />
          <span>Mis Proyectos Asignados</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("asistente")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "asistente"
              ? "bg-primary text-primary-foreground font-bold shadow-xs"
              : "bg-card/20 backdrop-blur-xs border border-border/50 text-muted-foreground hover:text-foreground"
          }`}
        >
          <Bot className="h-3.5 w-3.5 text-emerald-400" />
          <span>Asistente Experto IA</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold">
            Nuevo
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("panel")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "panel"
              ? "bg-primary text-primary-foreground font-bold shadow-xs"
              : "bg-card/20 backdrop-blur-xs border border-border/50 text-muted-foreground hover:text-foreground"
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Mi Perfil & Stack</span>
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "proyectos" ? (
        <MarketplaceSection
          candidateName={candidateName}
          userEmail={userEmail}
          builderScore={scoreGeneral}
          specialty={specialty}
          technologies={allTechs}
          builderStatus={builderStatus}
        />
      ) : activeTab === "asistente" ? (
        <ExpertAIAssistant userEmail={userEmail} assignedProjects={assignedProjects} />
      ) : (
        <div className="rounded-2xl border border-border/50 bg-card/15 backdrop-blur-md p-5 sm:p-6 space-y-5 shadow-xs transition-all duration-300">
          {/* TOP DROPDOWN SELECTOR HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/40 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-primary" />
                Sección Seleccionada
              </span>
            </div>

            <div className="relative min-w-[240px] sm:w-auto">
              <select
                value={selectedCardView}
                onChange={(e) =>
                  setSelectedCardView(
                    e.target.value as "puntuacion" | "especialidad" | "stack" | "guias",
                  )
                }
                className="w-full appearance-none rounded-xl border border-border/60 bg-card/40 backdrop-blur-xs px-3.5 py-2 pr-9 text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer shadow-2xs"
              >
                <option value="puntuacion" className="bg-background text-foreground">
                  🏆 Puntuación Técnica y Estado
                </option>
                <option value="especialidad" className="bg-background text-foreground">
                  🧠 Especialidad Validada
                </option>
                <option value="stack" className="bg-background text-foreground">
                  💻 Stack Tecnológico
                </option>
                <option value="guias" className="bg-background text-foreground">
                  📚 Guías & Recursos de Desarrollo
                </option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          {/* DYNAMIC SINGLE CARD CONTENT */}
          <div className="animate-fade-in transition-all">
            {selectedCardView === "puntuacion" &&
              (scoreGeneral !== null ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Award className="h-4 w-4 text-emerald-500" />
                      <span>Puntuación Técnica Validada</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        Aprobado (≥ 70 pts)
                      </span>
                    </h2>
                    <span className="text-sm font-extrabold text-emerald-500">
                      {scoreGeneral} / 100 pts
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted/60 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(10, scoreGeneral))}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4 py-1">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-foreground">
                        Perfil de Experto Verificado
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        Tu cuenta está aprobada y habilitada para recibir asignaciones de proyectos.
                      </p>
                    </div>
                  </div>
                </div>
              ))}

            {selectedCardView === "especialidad" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <BrainCircuit className="h-4 w-4 text-primary" />
                  <span>Especialidad Validada</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {detectedSpecialties.map((spec, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedCardView === "stack" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <Code2 className="h-4 w-4 text-primary" />
                  <span>Stack Tecnológico</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {allTechs.map((tech, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/40 px-3 py-1.5 text-xs font-mono font-medium text-foreground"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedCardView === "guias" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-bold text-foreground">
                    Guías & Recursos de Desarrollo
                  </h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 pt-1">
                  {RESOURCES.map((res) => {
                    const IconComp = res.icon;
                    return (
                      <div
                        key={res.id}
                        className="rounded-xl border border-border/70 bg-card/30 p-4 space-y-2.5 flex flex-col justify-between hover:border-primary/40 transition-colors"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="h-7 w-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                              <IconComp className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-border/60 bg-muted/40 text-muted-foreground">
                              {res.tag}
                            </span>
                          </div>
                          <h3 className="font-bold text-xs text-foreground leading-snug">
                            {res.title}
                          </h3>
                          <p className="text-[11px] text-muted-foreground leading-relaxed">
                            {res.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
