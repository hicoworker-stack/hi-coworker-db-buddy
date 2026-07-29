import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Briefcase,
  Search,
  CheckCircle2,
  Building2,
  Eye,
  X,
  Zap,
  Calendar,
  FolderGit2,
  RefreshCw,
  User,
  Mail,
  Phone,
  HelpCircle,
  Sparkles,
  Lightbulb,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { fetchAssignedProjectsForExpert, type AssignedProject } from "@/lib/marketplace";

interface MarketplaceSectionProps {
  candidateName: string;
  userEmail: string;
  builderScore?: number | null;
  specialty: string;
  technologies: string[];
  builderStatus: string;
}

export function MarketplaceSection({
  candidateName,
  userEmail,
  builderScore,
  specialty,
  technologies,
  builderStatus,
}: MarketplaceSectionProps) {
  const [assignedProjects, setAssignedProjects] = useState<AssignedProject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Detail Modal State
  const [selectedProject, setSelectedProject] = useState<AssignedProject | null>(null);

  const loadAssignedProjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data: s } = await supabase.auth.getSession();
      const userId = s?.session?.user?.id;

      const list = await fetchAssignedProjectsForExpert(userEmail, userId);
      setAssignedProjects(list);
    } catch (e) {
      console.warn("[MarketplaceSection] Error loading assigned projects:", e);
      setAssignedProjects([]);
    } finally {
      setLoading(false);
    }
  }, [userEmail]);

  useEffect(() => {
    loadAssignedProjects();

    const handleRefresh = () => {
      loadAssignedProjects();
    };

    window.addEventListener("solicitud_created", handleRefresh);
    window.addEventListener("solicitud_updated", handleRefresh);
    window.addEventListener("supabase_table_changed", handleRefresh);

    let channelObj: ReturnType<typeof supabase.channel> | null = null;
    try {
      if (typeof supabase.channel === "function") {
        channelObj = supabase
          .channel("public:expert_assigned_projects_sync")
          .on("postgres_changes", { event: "*", schema: "public", table: "proyectos" }, () => {
            loadAssignedProjects();
          })
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "solicitudes_personalizadas" },
            () => {
              loadAssignedProjects();
            },
          )
          .subscribe();
      }
    } catch (e) {
      console.warn("[MarketplaceSection] Realtime channel subscription warning:", e);
    }

    return () => {
      window.removeEventListener("solicitud_created", handleRefresh);
      window.removeEventListener("solicitud_updated", handleRefresh);
      window.removeEventListener("supabase_table_changed", handleRefresh);
      if (channelObj && typeof channelObj.unsubscribe === "function") {
        channelObj.unsubscribe();
      }
    };
  }, [userEmail, loadAssignedProjects]);

  const filteredProjects = assignedProjects.filter((p) => {
    const searchLower = searchTerm.toLowerCase().trim();
    return (
      !searchLower ||
      p.titulo.toLowerCase().includes(searchLower) ||
      p.empresa.toLowerCase().includes(searchLower) ||
      p.problema.toLowerCase().includes(searchLower)
    );
  });

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (builderStatus === "rechazado" || builderStatus === "rechazado_automaticamente") {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-card/15 backdrop-blur-md p-8 text-center space-y-3">
        <h3 className="font-bold text-base text-rose-500">Acceso No Autorizado</h3>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          El Dashboard de Proyectos de la Red de Creadores está reservado exclusivamente para
          expertos aprobados que hayan superado el umbral técnico de 70 puntos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER CARD */}
      <div className="rounded-2xl border border-border/50 bg-card/15 backdrop-blur-md p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              <ShieldCheck className="h-3 w-3" /> Asignación Administrador
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {assignedProjects.length}{" "}
              {assignedProjects.length === 1 ? "proyecto asignado" : "proyectos asignados"}
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <span>Mis Proyectos Asignados</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-xl">
            Proyectos de digitalización asignados directamente a tu perfil por el Administrador.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={loadAssignedProjects}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* SEARCH BAR (WHEN ASSIGNED PROJECTS EXIST) */}
      {assignedProjects.length > 0 && (
        <div className="flex items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar entre mis proyectos..."
              className="w-full h-9 rounded-xl border border-border/80 bg-card pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>
      )}

      {/* LOADING STATE */}
      {loading ? (
        <div className="rounded-2xl border border-border/80 bg-card p-10 text-center space-y-3">
          <RefreshCw className="h-6 w-6 text-primary animate-spin mx-auto" />
          <p className="text-xs text-muted-foreground font-medium">
            Consultando tus proyectos asignados...
          </p>
        </div>
      ) : filteredProjects.length === 0 ? (
        /* EMPTY STATE WHEN NO ASSIGNED PROJECTS */
        <div className="rounded-2xl border border-border/80 bg-card p-10 sm:p-14 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-muted/60 text-muted-foreground flex items-center justify-center mx-auto">
            <FolderGit2 className="h-6 w-6 opacity-60" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-foreground">No tienes proyectos asignados</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              El Administrador te asignará proyectos de digitalización cuando tu perfil sea
              seleccionado para una empresa MYPE.
            </p>
          </div>
        </div>
      ) : (
        /* ASSIGNED PROJECTS GRID */
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-2xl border border-border/50 bg-card/15 backdrop-blur-md p-5 space-y-3.5 flex flex-col justify-between shadow-2xs hover:border-primary/40 hover:bg-card/25 transition-all group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> Asignado
                  </span>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                    <Calendar className="h-3 w-3" /> {formatDate(project.fechaAsignacion)}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-foreground leading-snug group-hover:text-primary transition-colors">
                    {project.titulo}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1 font-medium">
                    <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{project.empresaNombre}</span>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {project.problemaPrincipal}
                </p>
              </div>

              {/* FOOTER & ACTIONS */}
              <div className="pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-muted-foreground block font-medium">
                    Estado
                  </span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    En Desarrollo
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex h-8 items-center gap-1 rounded-xl bg-primary text-primary-foreground px-4 text-xs font-bold hover:opacity-90 transition-all cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Ver Detalle & Diagnóstico</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL ASSIGNED PROJECT DETAIL MODAL FOR DEVELOPMENT */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="absolute top-5 right-5 h-8 w-8 rounded-full border border-border bg-muted/40 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Header */}
            <div className="space-y-1.5 pr-8">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Proyecto Asignado
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  Asignado el {formatDate(selectedProject.fechaAsignacion)}
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground leading-tight">
                {selectedProject.titulo}
              </h2>
            </div>

            {/* Información de la Empresa Cliente */}
            <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-primary" />
                Información de la Empresa Cliente
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[11px]">Empresa / Negocio</span>
                  <span className="font-semibold text-foreground">
                    {selectedProject.empresaNombre}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Contacto Responsable
                  </span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <User className="h-3 w-3 text-muted-foreground" />
                    {selectedProject.responsableNombre}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Correo Electrónico
                  </span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3 text-muted-foreground" />
                    {selectedProject.correo}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    Teléfono / WhatsApp
                  </span>
                  <span className="font-semibold text-foreground flex items-center gap-1 mt-0.5">
                    <Phone className="h-3 w-3 text-muted-foreground" />
                    {selectedProject.telefono}
                  </span>
                </div>
              </div>
            </div>

            {/* Diagnóstico & Guía Técnica para Desarrollo */}
            <div className="space-y-4 text-xs">
              {/* Problema Principal */}
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span>Problema Principal Identificado</span>
                </div>
                <p className="text-foreground/90 leading-relaxed pl-6">
                  {selectedProject.problemaPrincipal}
                </p>
              </div>

              {/* Diagnóstico IA Completo */}
              <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-xs">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>Diagnóstico Completo IA</span>
                </div>
                <p className="text-foreground/90 leading-relaxed pl-6">
                  {selectedProject.diagnosticoIA}
                </p>
              </div>

              {/* Solución Propuesta & Recomendada */}
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                  <Lightbulb className="h-4 w-4 shrink-0" />
                  <span>Solución & Objetivos Recomendados</span>
                </div>
                <div className="pl-6 space-y-1">
                  <h4 className="font-bold text-foreground">
                    {selectedProject.solucionRecomendadaTitulo}
                  </h4>
                  <p className="text-foreground/90 leading-relaxed">
                    {selectedProject.solucionRecomendadaDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                Estado: <strong className="text-foreground">En Desarrollo</strong>
              </span>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="h-9 px-6 rounded-full bg-foreground text-background text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
