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
} from "lucide-react";
import {
  getMarketplaceProjects,
  fetchLiveMarketplaceProjects,
  hasUserAppliedToProject,
  applyToMarketplaceProject,
  getProjectApplications,
  type Project,
} from "@/lib/marketplace";

interface MarketplaceSectionProps {
  candidateName: string;
  userEmail: string;
  builderScore: number;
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

  const loadMarketplaceData = () => {
    const list = getMarketplaceProjects();
    setProjects(list);

    // Refresh applied list
    const apps = getProjectApplications();
    const myAppliedIds = new Set<string>();
    apps.forEach((app) => {
      if (app.builderEmail.toLowerCase() === userEmail.toLowerCase()) {
        myAppliedIds.add(app.projectId);
      }
    });
    setAppliedProjectIds(myAppliedIds);
  };

  useEffect(() => {
    let mounted = true;
    const initialList = getMarketplaceProjects();
    setProjects(initialList);

    fetchLiveMarketplaceProjects().then((liveList) => {
      if (mounted) setProjects(liveList);
    });

    // Refresh applied list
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

  // Unique categories & technologies for filters
  const categories = ["Todas", ...Array.from(new Set(projects.map((p) => p.categoria)))];
  const allTechs = Array.from(new Set(projects.flatMap((p) => p.tecnologias)));

  // Filtered projects list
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
        builderName: candidateName || "Experto Aprobado",
        builderEmail: userEmail,
        builderScore: builderScore || 88,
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
      {/* SECTION HEADER */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="h-3.5 w-3.5" />
              Mercado Oficial Hi COWORKER
            </span>
            <span className="text-xs font-semibold text-muted-foreground">
              {projects.length} Oportunidades Disponibles
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-primary" />
            <span>Proyectos Disponibles para Expertos</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
            Explora requerimientos reales publicados por MYPEs verificadas. Postula directamente con
            tu perfil y score validado por IA para ser seleccionado.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-muted/40 p-3 rounded-2xl border border-border/80 shrink-0">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Tu Score Validado
            </span>
            <span className="text-lg font-black text-emerald-500">{builderScore} / 100</span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block">
              Postulaciones
            </span>
            <span className="text-sm font-bold text-foreground">
              {appliedProjectIds.size} Activa(s)
            </span>
          </div>
        </div>
      </div>

      {/* FILTERS & SEARCH BAR */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-foreground text-background shadow-xs font-bold"
                    : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por proyecto, tecnología o empresa..."
              className="w-full h-9 rounded-full border border-border bg-card pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Tech Badges Quick Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1">
          <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1 shrink-0">
            <Filter className="h-3 w-3" /> Tecnología:
          </span>
          <button
            onClick={() => setSelectedTech("Todas")}
            className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono cursor-pointer transition-colors ${
              selectedTech === "Todas"
                ? "bg-primary text-primary-foreground font-bold"
                : "bg-muted/60 text-muted-foreground hover:text-foreground"
            }`}
          >
            Todas
          </button>
          {allTechs.map((tech) => (
            <button
              key={tech}
              onClick={() => setSelectedTech(tech)}
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono cursor-pointer transition-colors shrink-0 ${
                selectedTech === tech
                  ? "bg-primary text-primary-foreground font-bold"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {tech}
            </button>
          ))}
        </div>
      </div>

      {/* PROJECTS GRID */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-3">
          <Briefcase className="h-10 w-10 text-muted-foreground mx-auto opacity-50" />
          <h3 className="font-bold text-base">No se encontraron proyectos</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Prueba ajustando los filtros de categoría o eliminando el término de búsqueda.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("Todas");
              setSelectedTech("Todas");
              setSearchTerm("");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-muted cursor-pointer"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const hasApplied = appliedProjectIds.has(project.id);

            return (
              <div
                key={project.id}
                className={`rounded-2xl border bg-card p-6 space-y-4 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all relative overflow-hidden group ${
                  hasApplied
                    ? "border-emerald-500/40 bg-emerald-500/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                {hasApplied && (
                  <div className="absolute top-3 right-3 z-10">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Postulado
                    </span>
                  </div>
                )}

                <div className="space-y-3">
                  {/* Category & Company Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      {project.categoria}
                    </span>

                    {!hasApplied && project.urgencia === "Alta" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-500">
                        <Sparkles className="h-3 w-3" />
                        Prioritario
                      </span>
                    )}
                  </div>

                  {/* Title & Company */}
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-foreground leading-snug group-hover:text-primary transition-colors">
                      {project.titulo}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1 font-medium">
                      <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>{project.empresa}</span>
                      {project.empresaRubro && (
                        <span className="opacity-60">· {project.empresaRubro}</span>
                      )}
                    </div>
                  </div>

                  {/* Problema a Resolver */}
                  <div className="rounded-xl border border-border/60 bg-muted/30 p-3 text-xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
                      Problema a resolver:
                    </span>
                    <p className="line-clamp-2 text-foreground/90 leading-relaxed font-normal">
                      {project.problema}
                    </p>
                  </div>

                  {/* Required Technologies */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Tecnologías requeridas:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {project.tecnologias.map((tech, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-mono font-medium text-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Metadata & Actions */}
                <div className="space-y-3 pt-3 border-t border-border/60">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground block font-semibold">
                        Presupuesto Estimado
                      </span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <DollarSign className="h-3.5 w-3.5" />
                        {project.presupuestoEstimado}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-muted-foreground block font-semibold">
                        Tiempo / Modalidad
                      </span>
                      <span className="font-bold text-foreground flex items-center gap-1 text-[11px]">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        {project.tiempoEstimado} · {project.modalidad}
                      </span>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setApplyFeedback(null);
                        setExpertMessage("");
                      }}
                      className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-primary" />
                      <span>Ver Detalle</span>
                    </button>

                    {hasApplied ? (
                      <button
                        disabled
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-4 text-xs font-bold opacity-90 cursor-default"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Postulado</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setSelectedProject(project);
                          setApplyFeedback(null);
                          setExpertMessage("");
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground text-background px-4 text-xs font-bold hover:opacity-90 shadow-xs transition-all cursor-pointer"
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

      {/* DETAIL & APPLICATION MODAL */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6 shadow-2xl my-8">
            {/* Close button */}
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute top-5 right-5 h-8 w-8 rounded-full border border-border bg-muted/60 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Header */}
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  {selectedProject.categoria}
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  Publicado el {selectedProject.fechaPublicacion}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                {selectedProject.titulo}
              </h2>

              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Building2 className="h-4 w-4 text-primary" />
                <span>{selectedProject.empresa}</span>
                {selectedProject.empresaRubro && <span>· {selectedProject.empresaRubro}</span>}
              </div>
            </div>

            {/* Project Full Description & Problem */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4" />
                  Problema Comercial / Necesidad MYPE:
                </h4>
                <p className="text-xs text-foreground leading-relaxed font-normal">
                  {selectedProject.problema}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-primary" />
                  Alcance Detallado del Proyecto:
                </h4>
                <p className="text-xs text-foreground leading-relaxed">
                  {selectedProject.descripcion}
                </p>
              </div>

              {/* Grid Specifications */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-border bg-card p-3 text-center space-y-0.5">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block">
                    Presupuesto
                  </span>
                  <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                    {selectedProject.presupuestoEstimado}
                  </span>
                </div>

                <div className="rounded-xl border border-border bg-card p-3 text-center space-y-0.5">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block">
                    Tiempo Estimado
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {selectedProject.tiempoEstimado}
                  </span>
                </div>

                <div className="rounded-xl border border-border bg-card p-3 text-center space-y-0.5 col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase block">
                    Modalidad
                  </span>
                  <span className="text-sm font-bold text-foreground flex items-center justify-center gap-1">
                    <MapPin className="h-3 w-3 text-primary" />
                    {selectedProject.modalidad}
                  </span>
                </div>
              </div>

              {/* Required Technologies */}
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                  Tecnologías Requeridas:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tecnologias.map((tech, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-border bg-muted px-2.5 py-1 text-xs font-mono font-medium text-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Application Form */}
            <div className="pt-4 border-t border-border space-y-4">
              {appliedProjectIds.has(selectedProject.id) ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center space-y-2">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                  <h4 className="font-bold text-sm text-foreground">
                    ¡Ya te encuentras postulado a este proyecto!
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Tu perfil y score ({builderScore}/100) fueron compartidos con el cliente y
                    administradores. Te contactarán tan pronto evalúen las propuestas.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Mensaje / Enfoque para la Empresa (Opcional)
                    </label>
                    <span className="text-[10px] text-muted-foreground">
                      Tu Score IA: <strong className="text-primary">{builderScore}/100</strong>
                    </span>
                  </div>

                  <textarea
                    rows={3}
                    value={expertMessage}
                    onChange={(e) => setExpertMessage(e.target.value)}
                    placeholder="Ejemplo: 'Hola, tengo amplia experiencia construyendo integraciones similares con N8N y Gemini. Puedo entregar el MVP en 10 días...'"
                    className="w-full rounded-xl border border-border bg-background p-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 text-foreground"
                  />

                  {applyFeedback && (
                    <div
                      className={`p-3 rounded-xl text-xs font-medium ${
                        applyFeedback.type === "success"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {applyFeedback.message}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => setSelectedProject(null)}
                      className="px-5 py-2.5 rounded-full border border-border text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Cerrar
                    </button>

                    <button
                      disabled={isApplying}
                      onClick={() => handleApply(selectedProject)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-foreground text-background text-xs font-bold shadow-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {isApplying ? "Enviando Candidatura..." : "Confirmar Postulación"}
                      </span>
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
