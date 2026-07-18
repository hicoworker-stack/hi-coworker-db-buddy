import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/diagnostico")({
  head: () => ({
    meta: [
      { title: "Diagnóstico — Hi COWORKER" },
      { name: "description", content: "Cuéntanos tu problema y recibe un diagnóstico con IA." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Diagnostico,
});

type FormState = {
  empresa: string;
  sector: string;
  problema: string;
  objetivo: string;
};

function Diagnostico() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormState>({
    empresa: "",
    sector: "",
    problema: "",
    objetivo: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!data.session) {
          // No autenticado: redirigir a /login
          window.location.replace("/login");
          return;
        }
      } catch (e) {
        window.location.replace("/login");
        return;
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md">
          <p className="text-sm text-muted-foreground">Comprobando sesión…</p>
        </div>
      </div>
    );
  }

  async function detectTable() {
    // Heurística: probar tablas que probablemente contienen diagnósticos
    const candidates = ["problemas", "diagnosticos", "diagnostico", "issues"];
    for (const t of candidates) {
      try {
        // intentar una consulta mínima; si la tabla no existe supabase devuelve error
        const res = await supabase.from(t).select("id").limit(1);
        if (!res.error) return t;
      } catch (e) {
        // ignore y probar siguiente
      }
    }
    // Fallback: usar 'problemas' si existe en el proyecto (lo más probable)
    return "problemas";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user?.id;
      if (!userId) {
        window.location.replace("/login");
        return;
      }

      // Enviar al endpoint server-side que usa la clave de servicio para insertar
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          empresa: form.empresa,
          sector: form.sector,
          problema: form.problema,
          objetivo: form.objetivo,
          userId,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error ?? "Error al guardar el diagnóstico");
        return;
      }

      setCreatedId(payload?.id ?? null);
    } catch (err) {
      setError((err as Error)?.message ?? String(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (createdId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md rounded-2xl border border-border/70 bg-card/40 p-8">
          <h1 className="text-2xl font-semibold">Problema registrado</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Estamos preparando el análisis de tu caso.
          </p>
          <div className="mt-6 flex justify-center">
            <button
              className="inline-flex h-10 items-center rounded-full bg-foreground px-4 text-sm font-medium text-background"
              onClick={() => {
                // Preparar navegación futura — a implementar: /diagnostico/resultados
                window.location.assign(`/diagnostico/resultados?problemId=${createdId}`);
              }}
            >
              Continuar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <div className="mx-auto max-w-2xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
          >
            Hi COWORKER
          </Link>

          <header className="mt-6">
            <h1 className="text-3xl font-semibold">Cuéntanos tu problema</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Rellena los campos para que podamos analizar tu caso.
            </p>
          </header>

          <form
            className="mt-8 grid gap-4"
            onSubmit={handleSubmit}
            aria-describedby={error ? "form-error" : undefined}
          >
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                Nombre de empresa
              </label>
              <input
                name="empresa"
                required
                value={form.empresa}
                onChange={(e) => setForm((s) => ({ ...s, empresa: e.target.value }))}
                className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                aria-label="Nombre de empresa"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                Sector o rubro
              </label>
              <input
                name="sector"
                required
                value={form.sector}
                onChange={(e) => setForm((s) => ({ ...s, sector: e.target.value }))}
                className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                aria-label="Sector o rubro"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                Problema principal
              </label>
              <textarea
                name="problema"
                required
                value={form.problema}
                onChange={(e) => setForm((s) => ({ ...s, problema: e.target.value }))}
                rows={6}
                className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                aria-label="Problema principal"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                Resultado esperado
              </label>
              <input
                name="objetivo"
                required
                value={form.objetivo}
                onChange={(e) => setForm((s) => ({ ...s, objetivo: e.target.value }))}
                className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                aria-label="Resultado esperado"
              />
            </div>

            {error ? (
              <p id="form-error" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <div className="mt-4 flex items-center gap-4">
              <button
                type="submit"
                className="inline-flex h-10 items-center rounded-full bg-foreground px-4 text-sm font-medium text-background"
                disabled={submitting}
              >
                {submitting ? "Enviando…" : "Enviar"}
              </button>

              <Link
                to="/"
                className="inline-flex h-10 items-center rounded-full border border-border bg-transparent px-4 text-sm font-medium text-foreground"
              >
                Volver
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
