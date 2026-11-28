import { useState } from "react";
import { cn } from "@/lib/utils";

type LogoProps = {
  size?: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string;
  src?: string;
};

/**
 * Componente oficial de logotipo Hi COWORKER con animación interactiva de red neuronal.
 * Usa el SVG original sin modificaciones (public/logo.svg) por defecto y muestra finas y sutiles
 * conexiones luminosas inspiradas en redes neuronales al pasar el cursor o seleccionarlo.
 */
export function Logo({
  size = 32,
  className,
  imgClassName,
  priority = false,
  alt = "Hi COWORKER",
  src = "/logo.svg",
}: LogoProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center group cursor-pointer select-none",
        className,
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onTouchStart={() => {
        setIsHovered(true);
        setTimeout(() => setIsHovered(false), 1500);
      }}
    >
      {/* Resplandor sutil de fondo al pasar el cursor */}
      <div className="absolute inset-0 rounded-full bg-primary/10 blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none scale-110" />

      {/* Imagen principal del logo */}
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
        className={cn(
          "relative z-10 select-none transition-transform duration-300 group-hover:scale-105 object-contain aspect-square max-w-full max-h-full",
          imgClassName,
        )}
        style={{ background: "transparent" }}
      />

      {/* Conexiones luminosas sutiles tipo red neuronal alrededor del logo */}
      <div
        className={cn(
          "absolute -inset-3.5 w-[calc(100%+28px)] h-[calc(100%+28px)] pointer-events-none z-20 transition-opacity duration-500",
          isHovered ? "opacity-100" : "opacity-0",
        )}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="neuralGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0.6" />
            </linearGradient>
            <filter id="neuralGlowBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="0.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Guías ténues de la red */}
          <g stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.6">
            <path d="M 18 22 Q 35 12 50 10" />
            <path d="M 50 10 Q 68 12 82 20" />
            <path d="M 82 20 Q 90 48 84 78" />
            <path d="M 84 78 Q 50 90 16 78" />
            <path d="M 16 78 Q 10 48 18 22" />
          </g>

          {/* Impulsos luminosos animados a lo largo de las conexiones */}
          <g
            stroke="url(#neuralGlowGrad)"
            strokeWidth="1.1"
            strokeLinecap="round"
            filter="url(#neuralGlowBlur)"
          >
            <path
              d="M 18 22 Q 35 12 50 10"
              strokeDasharray="12 30"
              className="animate-neural-dash"
              style={{ animationDelay: "0s" }}
            />
            <path
              d="M 50 10 Q 68 12 82 20"
              strokeDasharray="10 28"
              className="animate-neural-dash"
              style={{ animationDelay: "0.4s" }}
            />
            <path
              d="M 82 20 Q 90 48 84 78"
              strokeDasharray="14 32"
              className="animate-neural-dash"
              style={{ animationDelay: "0.8s" }}
            />
            <path
              d="M 84 78 Q 50 90 16 78"
              strokeDasharray="12 28"
              className="animate-neural-dash"
              style={{ animationDelay: "1.2s" }}
            />
            <path
              d="M 16 78 Q 10 48 18 22"
              strokeDasharray="10 30"
              className="animate-neural-dash"
              style={{ animationDelay: "0.2s" }}
            />
          </g>

          {/* Nodos pequeños de luz (puntos de conexión) */}
          <g fill="#e0f2fe">
            <circle
              cx="18"
              cy="22"
              r="1.4"
              className="animate-neural-node"
              style={{ transformOrigin: "18px 22px", animationDelay: "0s" }}
            />
            <circle
              cx="50"
              cy="10"
              r="1.4"
              className="animate-neural-node"
              style={{ transformOrigin: "50px 10px", animationDelay: "0.4s" }}
            />
            <circle
              cx="82"
              cy="20"
              r="1.4"
              className="animate-neural-node"
              style={{ transformOrigin: "82px 20px", animationDelay: "0.8s" }}
            />
            <circle
              cx="84"
              cy="78"
              r="1.4"
              className="animate-neural-node"
              style={{ transformOrigin: "84px 78px", animationDelay: "1.2s" }}
            />
            <circle
              cx="16"
              cy="78"
              r="1.4"
              className="animate-neural-node"
              style={{ transformOrigin: "16px 78px", animationDelay: "0.2s" }}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default Logo;
