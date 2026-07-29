import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAdminProjectsFn } from "@/lib/server-fns";
import {
  Building2,
  Search,
  RefreshCw,
  Download,
  Mail,
  Phone,
  Calendar,
  FileSpreadsheet,
  FileText,
  User,
  Tag,
  ArrowUpDown,
  Layers,
} from "lucide-react";

export interface EmpresaItem {
  id: string;
  nombreEmpresa: string;
  nombreResponsable: string;
  email: string;
  telefono: string;
  sector: string;
  tamanoEmpresa: string;
  pais: string;
  fechaRegistro: string;
  diagnosticosCount: number;
  solicitudesCount: number;
}

export function EmpresasAdmin() {
  const [empresas, setEmpresas] = useState<EmpresaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSector, setSelectedSector] = useState("todos");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const fetchEmpresas = async () => {
    setLoading(true);
    try {
      let profiles: Array<Record<string, unknown>> = [];
      let problemas: Array<Record<string, unknown>> = [];
      let solicitudes: Array<Record<string, unknown>> = [];

      try {
        const res = await fetchAdminProjectsFn();
        if (res && res.success) {
          profiles = res.perfiles || [];
          problemas = res.problemas || [];
          solicitudes = res.solicitudes || [];
        }
      } catch (err) {
        console.warn("[EmpresasAdmin] Server fn warn, falling back:", err);
      }

      if (profiles.length === 0) {
        const { data: pData } = await supabase
          .from("perfiles")
          .select(
            "id, nombre_empresa, nombre_completo, email, telefono, sector, tamano_empresa, pais, creado_en, rol",
          )
          .order("creado_en", { ascending: false });
        if (pData) profiles = pData;

        const { data: probData } = await supabase.from("problemas").select("empresa_id");
        if (probData) problemas = probData;

        const { data: solData } = await supabase
          .from("solicitudes_personalizadas")
          .select("empresa_id");
        if (solData) solicitudes = solData;
      }

      const diagCounts: Record<string, number> = {};
      (problemas || []).forEach((p) => {
        if (p.empresa_id) {
          diagCounts[p.empresa_id] = (diagCounts[p.empresa_id] || 0) + 1;
        }
      });

      const solCounts: Record<string, number> = {};
      (solicitudes || []).forEach((s) => {
        if (s.empresa_id) {
          solCounts[s.empresa_id] = (solCounts[s.empresa_id] || 0) + 1;
        }
      });

      // Filter profiles that are companies (rol == 'empresa' or nombre_empresa set or has diagnosis/requests)
      const empresaProfiles = (profiles || []).filter(
        (p) =>
          p.rol === "empresa" ||
          (p.nombre_empresa && p.nombre_empresa.trim().length > 0) ||
          (diagCounts[p.id] || 0) > 0 ||
          (solCounts[p.id] || 0) > 0,
      );

      const items: EmpresaItem[] = empresaProfiles.map((p) => ({
        id: p.id,
        nombreEmpresa: p.nombre_empresa || p.nombre_completo || "Empresa Sin Nombre",
        nombreResponsable: p.nombre_completo || "No registrado",
        email: p.email || "Sin correo",
        telefono: p.telefono || "Sin teléfono",
        sector: p.sector || "General / No especificado",
        tamanoEmpresa: p.tamano_empresa || "No especificado",
        pais: p.pais || "Perú",
        fechaRegistro: p.creado_en || new Date().toISOString(),
        diagnosticosCount: diagCounts[p.id] || 0,
        solicitudesCount: solCounts[p.id] || 0,
      }));

      setEmpresas(items);
    } catch (err) {
      console.error("[EmpresasAdmin] Error fetching empresas:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmpresas();
  }, []);

  // Unique list of sectors for dropdown filter
  const sectorsList = Array.from(new Set(empresas.map((e) => e.sector).filter(Boolean))).sort();

  // Filter & Search logic
  const filteredEmpresas = empresas
    .filter((emp) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        emp.nombreEmpresa.toLowerCase().includes(search) ||
        emp.nombreResponsable.toLowerCase().includes(search) ||
        emp.email.toLowerCase().includes(search) ||
        emp.sector.toLowerCase().includes(search);

      const matchesSector = selectedSector === "todos" || emp.sector === selectedSector;

      return matchesSearch && matchesSector;
    })
    .sort((a, b) => {
      const dateA = new Date(a.fechaRegistro).getTime();
      const dateB = new Date(b.fechaRegistro).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  // Export CSV
  const handleExportCSV = () => {
    if (filteredEmpresas.length === 0) return;

    const headers = [
      "ID",
      "Nombre Empresa",
      "Responsable",
      "Correo Electrónico",
      "Teléfono",
      "Sector / Rubro",
      "Tamaño Empresa",
      "País",
      "Fecha Registro",
      "Diagnósticos Realizados",
      "Solicitudes Publicadas",
    ];

    const rows = filteredEmpresas.map((e) => [
      `"${e.id}"`,
      `"${e.nombreEmpresa.replace(/"/g, '""')}"`,
      `"${e.nombreResponsable.replace(/"/g, '""')}"`,
      `"${e.email}"`,
      `"${e.telefono}"`,
      `"${e.sector.replace(/"/g, '""')}"`,
      `"${e.tamanoEmpresa}"`,
      `"${e.pais}"`,
      `"${new Date(e.fechaRegistro).toLocaleDateString("es-PE")}"`,
      e.diagnosticosCount,
      e.solicitudesCount,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `empresas_registradas_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Excel (CSV with BOM for automatic UTF-8 recognition in MS Excel)
  const handleExportExcel = () => {
    if (filteredEmpresas.length === 0) return;

    const headers = [
      "ID",
      "Nombre Empresa",
      "Responsable",
      "Correo Electrónico",
      "Teléfono",
      "Sector / Rubro",
      "Tamaño Empresa",
      "País",
      "Fecha Registro",
      "Diagnósticos Realizados",
      "Solicitudes Publicadas",
    ];

    const rows = filteredEmpresas.map((e) => [
      `"${e.id}"`,
      `"${e.nombreEmpresa.replace(/"/g, '""')}"`,
      `"${e.nombreResponsable.replace(/"/g, '""')}"`,
      `"${e.email}"`,
      `"${e.telefono}"`,
      `"${e.sector.replace(/"/g, '""')}"`,
      `"${e.tamanoEmpresa}"`,
      `"${e.pais}"`,
      `"${new Date(e.fechaRegistro).toLocaleDateString("es-PE")}"`,
      e.diagnosticosCount,
      e.solicitudesCount,
    ]);

    // Prepend UTF-8 BOM \uFEFF for Excel compatibility
    const csvContent = "\uFEFF" + [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");
    const blob = new Blob([csvContent], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `empresas_registradas_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("es-PE", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const totalDiagnosticos = empresas.reduce((acc, curr) => acc + curr.diagnosticosCount, 0);
  const totalSolicitudes = empresas.reduce((acc, curr) => acc + curr.solicitudesCount, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner & Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Total Empresas</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">{empresas.length}</h3>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Diagnósticos IA Generados</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {totalDiagnosticos}
            </h3>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Solicitudes Publicadas</p>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {totalSolicitudes}
            </h3>
          </div>
        </div>
      </div>

      {/* Action Bar & Controls */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por nombre, responsable, correo o sector..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 rounded-full border border-border bg-background pl-10 pr-4 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter by sector */}
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="h-10 rounded-full border border-border bg-background px-4 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
            >
              <option value="todos">Todos los Sectores / Rubros</option>
              {sectorsList.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>

            {/* Sort Order */}
            <button
              onClick={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium hover:bg-muted cursor-pointer transition-colors"
              title="Cambiar orden por fecha"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{sortOrder === "desc" ? "Más Recientes" : "Más Antiguos"}</span>
            </button>

            {/* Refresh */}
            <button
              onClick={fetchEmpresas}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium hover:bg-muted cursor-pointer transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-primary" : ""}`} />
            </button>

            {/* Export buttons */}
            <button
              onClick={handleExportCSV}
              disabled={filteredEmpresas.length === 0}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50 cursor-pointer transition-all shadow-xs"
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              <span>Exportar CSV</span>
            </button>

            <button
              onClick={handleExportExcel}
              disabled={filteredEmpresas.length === 0}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50 cursor-pointer transition-all shadow-xs"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Exportar Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empresas Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto" />
            <p className="text-xs text-muted-foreground">Cargando empresas desde Supabase...</p>
          </div>
        ) : filteredEmpresas.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Building2 className="h-8 w-8 text-muted-foreground mx-auto" />
            <h3 className="font-semibold text-sm">No se encontraron empresas</h3>
            <p className="text-xs text-muted-foreground">
              {searchTerm || selectedSector !== "todos"
                ? "Prueba cambiando los filtros de búsqueda."
                : "No hay empresas registradas actualmente en la base de datos."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border/80 text-muted-foreground font-semibold">
                <tr>
                  <th className="py-3.5 px-4">Empresa / Razón Social</th>
                  <th className="py-3.5 px-4">Responsable</th>
                  <th className="py-3.5 px-4">Contacto</th>
                  <th className="py-3.5 px-4">Rubro / Sector</th>
                  <th className="py-3.5 px-4 text-center">Diagnósticos</th>
                  <th className="py-3.5 px-4 text-center">Solicitudes</th>
                  <th className="py-3.5 px-4">Fecha Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredEmpresas.map((emp) => (
                  <tr key={emp.id} className="hover:bg-muted/30 transition-colors">
                    {/* Empresa */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                          {emp.nombreEmpresa.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-foreground text-xs">{emp.nombreEmpresa}</p>
                          <span className="text-[10px] text-muted-foreground">
                            {emp.tamanoEmpresa} • {emp.pais}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Responsable */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-foreground">
                        <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span>{emp.nombreResponsable}</span>
                      </div>
                    </td>

                    {/* Contacto */}
                    <td className="py-3.5 px-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Mail className="h-3 w-3 shrink-0 text-primary" />
                        <span className="truncate max-w-[160px]">{emp.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="h-3 w-3 shrink-0 text-emerald-500" />
                        <span>{emp.telefono}</span>
                      </div>
                    </td>

                    {/* Sector */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                        <Tag className="h-3 w-3 text-primary" />
                        {emp.sector}
                      </span>
                    </td>

                    {/* Diagnósticos Count */}
                    <td className="py-3.5 px-4 text-center font-bold">
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold ${
                          emp.diagnosticosCount > 0
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {emp.diagnosticosCount}
                      </span>
                    </td>

                    {/* Solicitudes Count */}
                    <td className="py-3.5 px-4 text-center font-bold">
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold ${
                          emp.solicitudesCount > 0
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {emp.solicitudesCount}
                      </span>
                    </td>

                    {/* Fecha Registro */}
                    <td className="py-3.5 px-4 text-muted-foreground text-[11px]">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>{formatDate(emp.fechaRegistro)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
