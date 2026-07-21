import {
  CheckSquare,
  Square,
  Calendar,
  Clock,
  User,
  ArrowRight,
  RefreshCw,
  FolderKanban,
} from "lucide-react";

export interface SolicitudData {
  id: string;
  titulo?: string | null;
  descripcion?: string;
  estado: string;
  creado_en?: string;
  fecha_limite?: string | null;
  responsable?: string;
}

export function getProjectStatusDetails(
  estado: string,
  creadoEn?: string,
  fechaLimite?: string | null,
) {
  const normalized = (estado || "recibido").toLowerCase().replace(/ /g, "_");

  let progress = 20;
  let statusLabel = "Recibido";
  let statusColor = "bg-blue-500/10 text-blue-500 border-blue-500/20";
  let ultimaActualizacion = "Hemos recibido tu proyecto.";
  let proximoPaso = "Revisión de requerimientos y asignación de equipo.";

  let deliverables = {
    diagnostico: true,
    diseno: false,
    desarrollo: false,
    pruebas: false,
    entrega: false,
  };

  if (normalized.includes("revision")) {
    progress = 40;
    statusLabel = "En revisión";
    statusColor = "bg-amber-500/10 text-amber-500 border-amber-500/20";
    ultimaActualizacion = "Estamos analizando tus requerimientos.";
    proximoPaso = "Aprobación del diseño y plan de trabajo.";
    deliverables = {
      diagnostico: true,
      diseno: true,
      desarrollo: false,
      pruebas: false,
      entrega: false,
    };
  } else if (normalized.includes("aprobado") || normalized.includes("asignado")) {
    progress = 50;
    statusLabel = "Aprobado";
    statusColor = "bg-purple-500/10 text-purple-500 border-purple-500/20";
    ultimaActualizacion = "Estamos preparando el desarrollo.";
    proximoPaso = "Inicio del desarrollo de la solución.";
    deliverables = {
      diagnostico: true,
      diseno: true,
      desarrollo: false,
      pruebas: false,
      entrega: false,
    };
  } else if (normalized.includes("desarrollo") || normalized.includes("progreso")) {
    progress = 70;
    statusLabel = "En desarrollo";
    statusColor = "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
    ultimaActualizacion = "Nuestro equipo está desarrollando la solución.";
    proximoPaso = "Pruebas internas y control de calidad.";
    deliverables = {
      diagnostico: true,
      diseno: true,
      desarrollo: true,
      pruebas: false,
      entrega: false,
    };
  } else if (normalized.includes("prueba") || normalized.includes("validac")) {
    progress = 85;
    statusLabel = "Listo para pruebas";
    statusColor = "bg-cyan-500/10 text-cyan-500 border-cyan-500/20";
    ultimaActualizacion = "La solución está lista para validación.";
    proximoPaso = "Revisión y aprobación final por tu parte.";
    deliverables = {
      diagnostico: true,
      diseno: true,
      desarrollo: true,
      pruebas: true,
      entrega: false,
    };
  } else if (normalized.includes("entregado") || normalized.includes("completado")) {
    progress = 100;
    statusLabel = "Entregado";
    statusColor = "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    ultimaActualizacion = "Proyecto entregado correctamente.";
    proximoPaso = "Soporte post-entrega y seguimiento.";
    deliverables = {
      diagnostico: true,
      diseno: true,
      desarrollo: true,
      pruebas: true,
      entrega: true,
    };
  }

  const baseDate = creadoEn ? new Date(creadoEn) : new Date();
  const targetDate = fechaLimite
    ? new Date(fechaLimite)
    : new Date(baseDate.getTime() + 14 * 24 * 60 * 60 * 1000);

  const now = new Date();
  const diffTime = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let diasRestantesText = "";
  if (normalized.includes("entregado") || normalized.includes("completado")) {
    diasRestantesText = "Completado";
  } else if (diffDays > 0) {
    diasRestantesText = `${diffDays} día${diffDays === 1 ? "" : "s"} restante${diffDays === 1 ? "" : "s"}`;
  } else if (diffDays === 0) {
    diasRestantesText = "Entrega hoy";
  } else {
    diasRestantesText = "Finalizado";
  }

  const fechaEstimadaFormatted = targetDate.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    progress,
    statusLabel,
    statusColor,
    ultimaActualizacion,
    proximoPaso,
    deliverables,
    fechaEstimadaFormatted,
    diasRestantesText,
  };
}

export function MiProyectoCard({ solicitud }: { solicitud: SolicitudData }) {
  const details = getProjectStatusDetails(
    solicitud.estado,
    solicitud.creado_en,
    solicitud.fecha_limite,
  );

  const nombreProyecto =
    solicitud.titulo || solicitud.descripcion || `Proyecto #${solicitud.id.slice(0, 8)}`;

  const deliverableItems = [
    { label: "Diagnóstico IA", checked: details.deliverables.diagnostico },
    { label: "Diseño funcional", checked: details.deliverables.diseno },
    { label: "Desarrollo", checked: details.deliverables.desarrollo },
    { label: "Pruebas", checked: details.deliverables.pruebas },
    { label: "Entrega", checked: details.deliverables.entrega },
  ];

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/40 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Mi Proyecto</h3>
            <p className="text-xs font-medium text-foreground/80 line-clamp-1">{nombreProyecto}</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border px-3 py-1 text-xs font-semibold ${details.statusColor}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {details.statusLabel}
        </span>
      </div>

      {/* Grid of details */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <User className="h-3.5 w-3.5 text-primary" />
            Responsable
          </span>
          <p className="mt-1 text-xs font-semibold text-foreground">
            {solicitud.responsable || "Hi COWORKER"}
          </p>
        </div>

        <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            Fecha estimada de entrega
          </span>
          <p className="mt-1 text-xs font-semibold text-foreground">
            {details.fechaEstimadaFormatted}
          </p>
        </div>

        <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" />
            Días restantes
          </span>
          <p className="mt-1 text-xs font-semibold text-foreground">{details.diasRestantesText}</p>
        </div>

        <div className="rounded-xl border border-border/40 bg-muted/20 p-3">
          <span className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
            <span>Progreso general</span>
            <span className="font-semibold text-foreground">{details.progress}%</span>
          </span>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all duration-500 rounded-full"
              style={{ width: `${details.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Progress & Updates Box */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border/50 bg-card p-4 space-y-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            Última actualización
          </span>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {details.ultimaActualizacion}
          </p>
        </div>

        <div className="rounded-xl border border-border/50 bg-card p-4 space-y-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <ArrowRight className="h-3.5 w-3.5 text-primary" />
            Próximo paso
          </span>
          <p className="text-xs text-muted-foreground leading-relaxed">{details.proximoPaso}</p>
        </div>
      </div>

      {/* Entregables List */}
      <div className="space-y-3 border-t border-border/40 pt-4">
        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
          Entregables del Proyecto
        </h4>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {deliverableItems.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs transition-colors ${
                item.checked
                  ? "border-emerald-500/30 bg-emerald-500/5 text-foreground font-medium"
                  : "border-border/50 bg-muted/20 text-muted-foreground"
              }`}
            >
              {item.checked ? (
                <CheckSquare className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <Square className="h-4 w-4 shrink-0 text-muted-foreground/50" />
              )}
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
