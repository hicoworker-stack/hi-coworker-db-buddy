import { createFileRoute, Link } from "@tanstack/react-router";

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

function Diagnostico() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div className="max-w-md">
        <span className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
          Diagnóstico
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Muy pronto</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Aquí construiremos el flujo guiado para contarnos tu problema.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex h-10 items-center rounded-full border border-border bg-transparent px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
