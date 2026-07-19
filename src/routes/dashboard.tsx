import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: () => {
    throw redirect({ to: "/diagnostico" });
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Redirigiendo al diagnóstico...</div>;
}
