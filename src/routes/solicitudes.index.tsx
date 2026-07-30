import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { MiProyectoCard } from "@/components/solicitudes/MiProyectoCard";
import type { SolicitudData } from "@/components/solicitudes/MiProyectoCard";
import { FolderKanban, Plus, ArrowRight, Loader2, Search, LogOut } from "lucide-react";

export const Route = createFileRoute("/solicitudes/")({
  head: () => ({
    meta: [
      { title: "Mis Solicitudes — Hi COWORKER" },
      { name: "description", content: "Lista de proyectos y solicitudes personalizadas." },
    ],
  }),
  component: SolicitudesListPage,
});

function SolicitudesListPage() {
  const [solicitudes, setSolicitudes] = useState<SolicitudData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");

  useEffect(() => {
    let mounted = true;

    async function fetchSolicitudes() {
      setLoading(true);
      try {
        const { data: sd } = await supabase.auth.getSession();
        const userId = sd?.session?.user?.id;

        if (!userId) {
          if (mounted) {
            setSolicitudes([]);
            setLoading(false);
          }
          return;
        }

        const { data: solsData } = await supabase
          .from("solicitudes_personalizadas")
          .select("*, problemas(titulo, descripcion_original)")
          .eq("empresa_id", userId)
          .order("creado_en", { ascending: false });

        const { data: probsData } = await supabase
          .from("problemas")
          .select("*")
          .eq("empresa_id", userId)
          .order("creado_en", { ascending: false });

        interface ProblemaRelIndex {
          titulo?: string | null;
          descripcion_original?: string;
        }

        const items: SolicitudData[] = [];
        const seenProbIds = new Set<string>();

        if (solsData && solsData.length > 0) {
          solsData.forEach((item) => {
            const prob = item.problemas as unknown as ProblemaRelIndex | null;
            if (item.problema_id) seenProbIds.add(item.problema_id);
            items.push({
              id: item.id,
              titulo: prob?.titulo || item.descripcion || "Solicitud Personalizada",
              descripcion: item.descripcion,
              estado: item.estado || "recibido",
              creado_en: item.creado_en,
              responsable: "Hi COWORKER",
            });
          });
        }

        if (probsData && probsData.length > 0) {
          probsData.forEach((prob) => {
            if (!seenProbIds.has(prob.id)) {
              items.push({
                id: "prob-" + prob.id,
                titulo: prob.titulo || "Diagnóstico Estratégico",
                descripcion:
                  prob.descripcion_original || prob.resumen_ia || "Diagnóstico de negocio.",
                estado:
                  prob.estado === "completado" || prob.estado === "publicado"
                    ? "recibido"
                    : prob.estado || "recibido",
                creado_en: prob.creado_en,
                responsable: "Hi COWORKER",
              });
            }
          });
        }

        if (items.length > 0) {
          if (mounted) {
            setSolicitudes(items);
            setLoading(false);
          }
          return;
        }

        // Fallback mock scoped strictly to current user
        interface MockSolicitudIndexItem {
          id: string;
          empresa_id?: string;
          titulo?: string;
          descripcion?: string;
          estado?: string;
          creado_en?: string;
        }

        const rawMock = JSON.parse(
          localStorage.getItem("sb-mock-table-solicitudes_personalizadas") || "[]",
        );
        const mockTable: MockSolicitudIndexItem[] = rawMock.filter(
          (item: MockSolicitudIndexItem) => item.empresa_id === userId,
        );

        if (mockTable.length > 0) {
          if (mounted) {
            setSolicitudes(
              mockTable.map((item) => ({
                id: item.id,
                titulo: item.titulo || "Solicitud Personalizada",
                descripcion: item.descripcion,
                estado: item.estado || "recibido",
                creado_en: item.creado_en,
                responsable: "Hi COWORKER",
              })),
            );
            setLoading(false);
          }
          return;
        }

        // No records in DB or local storage — show empty state, not fake data
        if (mounted) {
          setSolicitudes([]);
          setLoading(false);
        }
      } catch (err) {
        console.warn("[SolicitudesListPage] Error fetching solicitudes:", err);
        if (mounted) {
          setSolicitudes([]);
          setLoading(false);
        }
      }
    }

    fetchSolicitudes();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <Logo size={28} className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-tight">Hi COWORKER</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                localStorage.removeItem("hi_coworker_local_user_id");
                localStorage.setItem("sb-mock-session", "none");
                window.location.assign("/login");
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-muted/30 px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              title="Cerrar sesión e ingresar con otra cuenta"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
            <Link
              to="/diagnostico"
              className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo Diagnóstico
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Mis Solicitudes y Proyectos</h1>
            <p className="text-xs text-muted-foreground mt-1">
              Monitorea el progreso de tus soluciones tecnológicas en tiempo real.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchId.trim()) {
                window.location.href = `/solicitudes/${encodeURIComponent(searchId.trim())}`;
              }
            }}
            className="flex items-center gap-2"
          >
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Buscar por ID..."
                className="h-9 w-48 rounded-xl border border-border/60 bg-card pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              type="submit"
              className="h-9 rounded-xl bg-muted px-3 text-xs font-medium hover:bg-muted/80 transition-colors"
            >
              Ver
            </button>
          </form>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground">Cargando solicitudes...</p>
          </div>
        ) : solicitudes.length > 0 ? (
          <div className="space-y-6">
            {solicitudes.map((sol) => (
              <div key={sol.id} className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-mono text-muted-foreground">ID: {sol.id}</span>
                  <Link
                    to="/solicitudes/$id"
                    params={{ id: sol.id }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Ver detalle completo <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <MiProyectoCard solicitud={sol} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border/70 bg-card p-12 text-center space-y-4">
            <FolderKanban className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="text-base font-semibold">No tienes solicitudes activas</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Realiza un diagnóstico para recibir una solución personalizada.
            </p>
            <Link
              to="/diagnostico"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Iniciar Diagnóstico
            </Link>
          </div>
        )}
      </main>

      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Hi COWORKER — Plataforma MYPE
      </footer>
    </div>
  );
}
