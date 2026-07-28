import { useState, useEffect } from "react";
import {
  Briefcase,
  Search,
  Filter,
  Clock,
  DollarSign,
  MapPin,
  CheckCircle2,
  Building2,
  ArrowRight,
  Eye,
  Send,
  Sparkles,
  AlertCircle,
  X,
  FileText,
  BadgeCheck,
  Zap,
} from "lucide-react";
import {
  getMarketplaceProjects,
  fetchLiveMarketplaceProjects,
  applyToMarketplaceProject,
  getProjectApplications,
  type Project,
} from "@/lib/marketplace";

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
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedTech, setSelectedTech] = useState<string>("Todas");

  // Modal State
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [expertMessage, setExpertMessage] = useState<string>("");
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const [applyFeedback, setApplyFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Applications tracking state
  const [appliedProjectIds, setAppliedProjectIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    const initialList = getMarketplaceProjects();
    setProjects(initialList);

    fetchLiveMarketplaceProjects().then((liveList) => {
      if (mounted) setProjects(liveList);
    });

    const apps = getProjectApplications();
    const myAppliedIds = new Set<string>();
    apps.forEach((app) => {
      if (app.builderEmail.toLowerCase() === userEmail.toLowerCase()) {
        myAppliedIds.add(app.projectId);
      }
    });
    setAppliedProjectIds(myAppliedIds);

    return () => {
      mounted = false;
    };
  }, [userEmail]);

  const categories = ["Todas", ...Array.from(new Set(projects.map((p) => p.categoria)))];
  const allTechs = Array.from(new Set(projects.flatMap((p) => p.tecnologias)));

  const filteredProjects = projects.filter((p) => {
    const matchesCategory = selectedCategory === "Todas" || p.categoria === selectedCategory;
    const matchesTech = selectedTech === "Todas" || p.tecnologias.includes(selectedTech);
    const searchLower = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !searchLower ||
      p.titulo.toLowerCase().includes(searchLower) ||
      p.empresa.toLowerCase().includes(searchLower) ||
      p.problema.toLowerCase().includes(searchLower) ||
      p.tecnologias.some((t) => t.toLowerCase().includes(searchLower));

    return matchesCategory && matchesTech && matchesSearch;
  });

  const handleApply = (project: Project) => {
    setIsApplying(true);
    setApplyFeedback(null);

    setTimeout(() => {
      const res = applyToMarketplaceProject({
        project,
        builderId: `user_${userEmail.replace(/[^a-zA-Z0-9]/g, "_")}`,
        builderName: candidateName || "Creador Hi COWORKER",
        builderEmail: userEmail,
        builderScore: builderScore ?? 0,
        builderSpecialty: specialty || "Fullstack AI Engineer",
        builderTechnologies: technologies || [],
        mensajeExperto: expertMessage.trim() || undefined,
      });

      if (res.success) {
        setApplyFeedback({
          type: "success",
          message: res.message,
        });
        setAppliedProjectIds((prev) => new Set([...prev, project.id]));
        setExpertMessage("");
      } else {
        setApplyFeedback({
          type: "error",
          message: res.message,
        });
      }
      setIsApplying(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* HEADER CARD */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
              <Zap className="h-3 w-3" /> Proyectos Reales
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {projects.length} {projects.length === 1 ? "oportunidad activa" : "oportunidades activas"}
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <span>Mercado de Proyectos</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-xl">
            Desarrolla soluciones de IA y automatización para empresas MYPE verificadas.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-muted/30 px-4 py-3 rounded-xl border border-border/60 shrink-0">
          <div>
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Tus Postulaciones
            </span>
            <span className="text-sm font-extrabold text-foreground">
              {appliedProjectIds.size} {appliedProjectIds.size === 1 ? "activa" : "activas"}
            </span>
          </div>
          {builderScore && builderScore > 0 ? (
            <>
              <div className="h-7 w-px bg-border/60" />
              <div>
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                  Score IA
                </span>
                <span className="text-sm font-extrabold text-emerald-500">{builderScore} / 100</span>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* FILTERS BAR */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground shadow-xs font-bold"
                    : "border border-border/80 bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar proyecto o tecnología..."
              className="w-full h-9 rounded-xl border border-border/80 bg-card pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Tech Quick Filter */}
        {allTechs.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
            <span className="text-[11px] font-semibold text-muted-foreground shrink-0 flex items-center gap-1">
              <Filter className="h-3 w-3" /> Stack:
            </span>
            <button
              type="button"
              onClick={() => setSelectedTech("Todas")}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                selectedTech === "Todas"
                  ? "bg-foreground text-background font-bold"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              Todas
            </button>
            {allTechs.slice(0, 10).map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => setSelectedTech(tech)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-mono transition-colors shrink-0 cursor-pointer ${
                  selectedTech === tech
                    ? "bg-primary text-primary-foreground font-bold"
                    : "bg-muted/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tech}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* PROJECTS GRID / EMPTY STATE */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-border/80 bg-card p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-muted/60 text-muted-foreground flex items-center justify-center mx-auto">
            <Briefcase className="h-6 w-6 opacity-60" />
          </div>
          <h3 className="font-bold text-sm text-foreground">No hay proyectos disponibles</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Las nuevas solicitudes de digitalización publicadas por empresas aparecerán aquí automáticamente.
          </p>
          {(selectedCategory !== "Todas" || selectedTech !== "Todas" || searchTerm) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Todas");
                setSelectedTech("Todas");
                setSearchTerm("");
              }}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-border bg-background px-3 text-xs font-semibold hover:bg-muted cursor-pointer"
            >
              Limpiar Filtros
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const hasApplied = appliedProjectIds.has(project.id);

            return (
              <div
                key={project.id}
                className={`rounded-2xl border bg-card p-5 space-y-4 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all relative overflow-hidden group ${
                  hasApplied
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-border/80 hover:border-primary/40"
                }`}
              >
                {hasApplied && (
                  <div className="absolute top-3 right-3 z-10">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Postulado
                    </span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      {project.categoria}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-foreground leading-snug group-hover:text-primary transition-colors">
                      {project.titulo}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="font-medium">{project.empresa}</span>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {project.problema}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {project.tecnologias.map((tech, idx) => (
                      <span
                        key={idx}
                        className="rounded-md border border-border/60 bg-muted/30 px-2 py-0.5 text-[10px] font-mono text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] text-muted-foreground block font-medium">
                      Presupuesto
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {project.presupuestoEstimado}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProject(project);
                        setApplyFeedback(null);
                        setExpertMessage("");
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5 text-primary" />
                      <span>Ver</span>
                    </button>

                    {!hasApplied && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProject(project);
                          setApplyFeedback(null);
                          setExpertMessage("");
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-xl bg-primary text-primary-foreground px-3 text-xs font-bold hover:opacity-90 transition-all cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Postular</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 space-y-5 shadow-2xl my-8">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="absolute top-4 right-4 h-7 w-7 rounded-lg border border-border bg-muted/40 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="space-y-1.5 pr-6">
              <span className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                {selectedProject.categoria}
              </span>
              <h2 className="text-lg font-bold text-foreground leading-tight">
                {selectedProject.titulo}
              </h2>
              <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                <Building2 className="h-3.5 w-3.5 text-primary" />
                {selectedProject.empresa}
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Problema a resolver:
                </span>
                <p className="text-foreground leading-relaxed">{selectedProject.problema}</p>
              </div>

              <div className="rounded-xl border border-border/60 bg-card p-3 space-y-1 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Alcance:
                </span>
                <p className="text-foreground leading-relaxed">{selectedProject.descripcion}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-border/60 bg-muted/20 p-2.5 text-center">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block">Presupuesto</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{selectedProject.presupuestoEstimado}</span>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/20 p-2.5 text-center">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block">Plazo</span>
                  <span className="font-bold text-foreground">{selectedProject.tiempoEstimado}</span>
                </div>
              </div>
            </div>

            {/* Application */}
            <div className="pt-3 border-t border-border/60 space-y-3">
              {appliedProjectIds.has(selectedProject.id) ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> Ya estás postulado a este proyecto
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={expertMessage}
                    onChange={(e) => setExpertMessage(e.target.value)}
                    placeholder="Mensaje breve o propuesta para la empresa (opcional)..."
                    className="w-full rounded-xl border border-border/80 bg-background p-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                  />

                  {applyFeedback && (
                    <div
                      className={`p-2.5 rounded-xl text-xs font-medium ${
                        applyFeedback.type === "success"
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/30"
                          : "bg-rose-500/10 text-rose-600 border border-rose-500/30"
                      }`}
                    >
                      {applyFeedback.message}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      className="px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Cerrar
                    </button>
                    <button
                      type="button"
                      disabled={isApplying}
                      onClick={() => handleApply(selectedProject)}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isApplying ? "Enviando..." : "Confirmar Postulación"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
