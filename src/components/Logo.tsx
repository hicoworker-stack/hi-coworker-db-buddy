import { cn } from "@/lib/utils";

type LogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
  alt?: string;
};

/**
 * Componente oficial de logotipo Hi COWORKER.
 * Usa el SVG original sin modificaciones (public/logo.svg).
 * Reutilizable en Navbar, Landing, Footer, Login, Dashboards, Wizard, Admin, etc.
 */
export function Logo({
  size = 32,
  className,
  priority = false,
  alt = "Hi COWORKER",
}: LogoProps) {
  return (
    <img
      src="/logo.svg"
      alt={alt}
      width={size}
      height={size}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      draggable={false}
      className={cn("select-none", className)}
      style={{ background: "transparent" }}
    />
  );
}

export default Logo;
