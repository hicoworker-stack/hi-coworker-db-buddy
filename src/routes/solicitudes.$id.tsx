import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { MiProyectoCard } from "@/components/solicitudes/MiProyectoCard";
import type { SolicitudData } from "@/components/solicitudes/MiProyectoCard";
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/solicitudes/$id")({
  head: () => ({
    meta: [
      { title: "Detalle de Solicitud — Hi COWORKER" },
      { name: "description", content: "Seguimiento de proyecto y estado de entrega." },
    ],
  }),
  component: SolicitudDetallePage,
});

function SolicitudDetallePage() {
  const { id } = Route.useParams();
  const [solicitud, setSolicitud] = useState<SolicitudData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadSolicitud() {
      setLoading(true);
      try {
        const { data: sd } = await supabase.auth.getSession();
        const userId = sd?.session?.user?.id;

        if (!userId) {
          if (mounted) {
            setSolicitud(null);
            setLoading(false);
          }
          return;
        }

        const { data: profile } = await supabase
          .from("perfiles")
          .select("rol")
          .eq("id", userId)
          .maybeSingle();

        const isAdmin = profile?.rol === "admin";

        let query = supabase
          .from("solicitudes_personalizadas")
          .select("*, problemas(titulo, descripcion_original)")
          .eq("id", id);

        if (!isAdmin) {
          query = query.eq("empresa_id", userId);
        }

        const { data } = await query.maybeSingle();

        interface ProblemaRel {
          titulo?: string | null;
          descripcion_original?: string;
        }

        interface MockSolicitudItem {
          id: string;
          empresa_id?: string;
          titulo?: string;
          descripcion?: string;
          estado?: string;
          creado_en?: string;
        }

        if (data) {
          const prob = data.problemas as unknown as ProblemaRel | null;
          if (mounted) {
            setSolicitud({
              id: data.id,
              titulo: prob?.titulo || "Solicitud de Solución Personalizada",
              descripcion: data.descripcion || prob?.descripcion_original,
              estado: data.estado || "recibido",
              creado_en: data.creado_en,
              responsable: "Hi COWORKER",
            });
            setLoading(false);
          }
          return;
        }

        // Check local storage mock table fallback, strictly matching user or admin
        const mockTable: MockSolicitudItem[] = JSON.parse(
          localStorage.getItem("sb-mock-table-solicitudes_personalizadas") || "[]",
        );
        const found = mockTable.find((s) => s.id === id && (isAdmin || s.empresa_id === userId));

        if (found) {
          if (mounted) {
            setSolicitud({
              id: found.id,
              titulo: found.titulo || "Solicitud de Solución Personalizada",
              descripcion: found.descripcion,
              estado: found.estado || "recibido",
              creado_en: found.creado_en,
              responsable: "Hi COWORKER",
            });
            setLoading(false);
          }
          return;
        }

        // No matching record in DB or local storage — show "not found"
        if (mounted) {
          setSolicitud(null);
          setLoading(false);
        }
      } catch (err) {
        console.warn("[SolicitudDetallePage] Error loading solicitud:", err);
        if (mounted) {
          setSolicitud(null);
          setLoading(false);
        }
      }
    }

    loadSolicitud();

    return () => {
      mounted = false;
    };
  }, [id]);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <Logo size={28} className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/diagnostico"
              className="inline-flex h-9 items-center rounded-full border border-border/60 bg-card px-4 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              Nuevo Diagnóstico
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-10 space-y-8">
        {/* Navigation / Header */}
        <div className="flex items-center justify-between">
          <Link
            to="/solicitudes"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a Solicitudes
          </Link>
          <span className="text-xs font-mono text-muted-foreground">ID Solicitud: {id}</span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground">Cargando detalles de la solicitud...</p>
          </div>
        ) : solicitud ? (
          <div className="space-y-8">
            {/* Title Banner */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Solicitud Personalizada
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {solicitud.titulo}
              </h1>
              {solicitud.descripcion && (
                <p className="text-xs text-muted-foreground leading-relaxed max-w-3xl">
                  {solicitud.descripcion}
                </p>
              )}
            </div>

            {/* 1. Bloque: Seguimiento Hi COWORKER */}
            <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Seguimiento Hi COWORKER
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Estado general y canal directo de comunicación con nuestro equipo
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-xl border border-border/40">
                  <UserCheck className="h-4 w-4 text-primary" />
                  Equipo de Soporte Activo
                </div>
              </div>

              {/* Steps timeline for Seguimiento */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border/50 bg-background p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-500 font-semibold text-xs">
                    <CheckCircle2 className="h-4 w-4" /> 1. Solicitud Registrada
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Tu requerimiento ingresó a nuestro sistema y fue asignado al equipo.
                  </p>
                </div>

                <div className="rounded-xl border border-border/50 bg-background p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                    <Clock className="h-4 w-4" /> 2. Análisis y Asignación
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Evaluamos la arquitectura técnica para optimizar recursos y tiempos.
                  </p>
                </div>

                <div className="rounded-xl border border-border/50 bg-background p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-muted-foreground font-semibold text-xs">
                    <MessageSquare className="h-4 w-4" /> 3. Canal Abierto
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Recibirás notificaciones en tiempo real a medida que avance el desarrollo.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Bloque: Mi Proyecto (directamente debajo de Seguimiento Hi COWORKER) */}
            <MiProyectoCard solicitud={solicitud} />
          </div>
        ) : (
          <div className="rounded-2xl border border-border/70 bg-card p-12 text-center space-y-4">
            <AlertCircle className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="text-base font-semibold">Solicitud no encontrada</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              No pudimos encontrar la solicitud con el ID proporcionado.
            </p>
            <Link
              to="/diagnostico"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Ir a Diagnósticos
            </Link>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Hi COWORKER — Plataforma MYPE
      </footer>
    </div>
  );
}
