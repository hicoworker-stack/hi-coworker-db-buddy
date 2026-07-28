import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Database,
  Table,
  RefreshCw,
  Search,
  AlertCircle,
  FileText,
  Layers,
  Code,
  Eye,
  X,
  Copy,
  Check,
} from "lucide-react";

type TableName =
  | "perfiles"
  | "problemas"
  | "soluciones_recomendadas"
  | "solicitudes_personalizadas"
  | "proyectos"
  | "builders"
  | "chatbots"
  | "base_conocimiento"
  | "notificaciones"
  | "eventos_analitica";

const AVAILABLE_TABLES: { id: TableName; label: string; description: string }[] = [
  {
    id: "perfiles",
    label: "perfiles",
    description: "Usuarios, empresas, builders y administradores",
  },
  {
    id: "problemas",
    label: "problemas",
    description: "Diagnósticos de problemas ingresados por empresas",
  },
  {
    id: "soluciones_recomendadas",
    label: "soluciones_recomendadas",
    description: "Soluciones de IA recomendadas por el diagnóstico",
  },
  {
    id: "solicitudes_personalizadas",
    label: "solicitudes_personalizadas",
    description: "Solicitudes de proyectos a la red de builders",
  },
  {
    id: "proyectos",
    label: "proyectos",
    description: "Proyectos asignados a builders",
  },
  {
    id: "builders",
    label: "builders",
    description: "Talentos aprobados o postulantes a la red",
  },
  {
    id: "chatbots",
    label: "chatbots",
    description: "Asistentes virtuales creados por empresas",
  },
  {
    id: "base_conocimiento",
    label: "base_conocimiento",
    description: "Patrones de soluciones reutilizables",
  },
  {
    id: "notificaciones",
    label: "notificaciones",
    description: "Avisos del sistema para usuarios",
  },
  {
    id: "eventos_analitica",
    label: "eventos_analitica",
    description: "Registros de interacción y métricas",
  },
];

export function DatabaseInspector() {
  const [selectedTable, setSelectedTable] = useState<TableName>("perfiles");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRow, setSelectedRow] = useState<Record<string, unknown> | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchTableData = async (tableName: TableName) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. Attempt ordered query by creado_en or created_at descending
      let res = await supabase
        .from(tableName as unknown as never)
        .select("*")
        .order("creado_en", { ascending: false })
        .limit(100);

      if (res.error) {
        res = await supabase
          .from(tableName as unknown as never)
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100);
      }

      if (res.error) {
        res = await supabase
          .from(tableName as unknown as never)
          .select("*")
          .limit(100);
      }

      if (res.error) {
        console.warn(`[DatabaseInspector] Supabase error fetching ${tableName}:`, res.error);
        setErrorMsg(`Aviso de consulta: ${res.error.message}`);
      } else if (res.data) {
        // Ensure newest records are always top-sorted
        const sorted = [...(res.data as Record<string, unknown>[])].sort((a, b) => {
          const dateA = String(a.creado_en || a.created_at || a.id || "");
          const dateB = String(b.creado_en || b.created_at || b.id || "");
          return dateB.localeCompare(dateA);
        });
        setRows(sorted);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`Error al conectar con la base de datos: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTableData(selectedTable);

    const handleRefresh = () => {
      fetchTableData(selectedTable);
    };

    window.addEventListener("solicitud_created", handleRefresh);
    window.addEventListener("supabase_table_changed", handleRefresh);

    let channelObj: ReturnType<typeof supabase.channel> | null = null;
    try {
      if (typeof supabase.channel === "function") {
        channelObj = supabase
          .channel(`public:${selectedTable}`)
          .on("postgres_changes", { event: "*", schema: "public", table: selectedTable }, () => {
            fetchTableData(selectedTable);
          })
          .subscribe();
      }
    } catch (e) {
      console.warn("[DatabaseInspector] Realtime channel setup warning:", e);
    }

    return () => {
      window.removeEventListener("solicitud_created", handleRefresh);
      window.removeEventListener("supabase_table_changed", handleRefresh);
      if (channelObj && typeof channelObj.unsubscribe === "function") {
        channelObj.unsubscribe();
      }
    };
  }, [selectedTable]);

  // Search filter
  const filteredRows = rows.filter((row) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return Object.values(row).some((val) => {
      if (val === null || val === undefined) return false;
      if (typeof val === "object") return JSON.stringify(val).toLowerCase().includes(term);
      return String(val).toLowerCase().includes(term);
    });
  });

  // Extract keys for header
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  const copyRowJson = (row: Record<string, unknown>) => {
    navigator.clipboard.writeText(JSON.stringify(row, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Visual Header */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Inspector de Base de Datos</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Explorador en tiempo real de esquemas y registros de Supabase.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchTableData(selectedTable)}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium hover:bg-muted transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
              <span>Refrescar</span>
            </button>
          </div>
        </div>

        {/* Table Selector Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 border-b border-border/80">
          {AVAILABLE_TABLES.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTable(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedTable === t.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Table className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mt-3 italic">
          {AVAILABLE_TABLES.find((t) => t.id === selectedTable)?.description}
        </p>
      </div>

      {/* Control Bar: Search & Status */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={`Buscar en la tabla '${selectedTable}'...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Layers className="h-3.5 w-3.5 text-blue-500" />
          <span>
            Mostrando <strong>{filteredRows.length}</strong> de <strong>{rows.length}</strong> filas
          </span>
        </div>
      </div>

      {/* Error / Notice Alert */}
      {errorMsg && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Data Table */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin text-primary" />
            <span>Cargando datos de la tabla {selectedTable}...</span>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="py-16 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
            <FileText className="h-8 w-8 text-muted-foreground/40" />
            <p className="font-semibold text-foreground">Sin registros en esta tabla</p>
            <p className="text-muted-foreground max-w-sm">
              No se encontraron filas que coincidan con la búsqueda o la tabla actualmente no
              contiene datos.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-muted/80 sticky top-0 z-10 text-muted-foreground font-semibold border-b border-border">
                <tr>
                  <th className="px-4 py-3 w-10 text-center">#</th>
                  {columns.map((col) => (
                    <th key={col} className="px-4 py-3 whitespace-nowrap font-mono text-[11px]">
                      {col}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-sans">
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3 text-center text-muted-foreground font-mono text-[11px]">
                      {idx + 1}
                    </td>
                    {columns.map((col) => {
                      const val = row[col];
                      let displayVal = "";
                      if (val === null || val === undefined) {
                        displayVal = "null";
                      } else if (typeof val === "object") {
                        displayVal = JSON.stringify(val);
                      } else {
                        displayVal = String(val);
                      }

                      const isNull = val === null || val === undefined;
                      const isBoolean = typeof val === "boolean";

                      return (
                        <td
                          key={col}
                          className="px-4 py-3 max-w-xs truncate text-[12px] align-middle font-mono"
                          title={displayVal}
                        >
                          {isNull ? (
                            <span className="text-muted-foreground/50 italic font-normal">
                              null
                            </span>
                          ) : isBoolean ? (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                val
                                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                              }`}
                            >
                              {val ? "TRUE" : "FALSE"}
                            </span>
                          ) : (
                            <span className="text-foreground">{displayVal}</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-right whitespace-nowrap align-middle">
                      <button
                        onClick={() => setSelectedRow(row)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-background text-[11px] font-medium hover:bg-muted transition-colors cursor-pointer"
                      >
                        <Eye className="h-3 w-3 text-primary" />
                        <span>Detalles</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Row Detail JSON Modal */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <Code className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold">Detalles del Registro ({selectedTable})</h3>
              </div>
              <button
                onClick={() => setSelectedRow(null)}
                className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 font-mono text-xs bg-slate-950 text-slate-100 rounded-lg m-4 border border-slate-800">
              <pre className="whitespace-pre-wrap break-words">
                {JSON.stringify(selectedRow, null, 2)}
              </pre>
            </div>

            <div className="p-4 border-t border-border flex items-center justify-between bg-muted/20">
              <button
                onClick={() => copyRowJson(selectedRow)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium hover:bg-muted transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar JSON</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setSelectedRow(null)}
                className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
