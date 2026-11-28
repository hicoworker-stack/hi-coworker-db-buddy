import { motion } from "framer-motion";

interface GlobalLoadingScreenProps {
  /** Permite forzar si es pantalla completa fixed o bloque en contenedor */
  fullScreen?: boolean;
  /** Clases CSS adicionales */
  className?: string;
}

/**
 * Pantalla de Carga Ultra Minimalista Oficial de Hi COWORKER.
 * - Mantiene únicamente el logo de Hi COWORKER con animación lenta de respiración (escala 95% - 105%).
 * - Brillo blanco muy sutil que recorre el logo ocasionalmente con CSS mask.
 * - Tres pequeños puntos semitransparentes con animación secuencial fade in / fade out debajo del logo.
 * - Estilo negro puro, blanco y transparencias, transmitiendo la elegancia de Apple/Linear/Vercel.
 */
export function GlobalLoadingScreen({
  fullScreen = true,
  className = "",
}: GlobalLoadingScreenProps) {
  const content = (
    <div className="relative z-10 flex flex-col items-center justify-center gap-10 text-center select-none">
      {/* Contenedor del Logo con respiración suave e hipnótica (95% -> 105%) y rotación sutil en ambos sentidos */}
      <motion.div
        animate={{
          scale: [0.95, 1.05, 0.95],
          rotate: [0, 10, 0, -10, 0],
        }}
        transition={{
          scale: {
            duration: 3.4,
            repeat: Infinity,
            ease: "easeInOut",
          },
          rotate: {
            duration: 5.2,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
        className="relative flex items-center justify-center p-2"
      >
        {/* Logo Base */}
        <img
          src="/assets/aistudio/LOGO_sin_text_10057481.png"
          alt="Hi COWORKER"
          width={76}
          height={76}
          draggable={false}
          className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-[0_0_20px_rgba(255,255,255,0.08)] select-none"
        />

        {/* Brillo blanco sutil ocasional que recorre la máscara del logo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{
            WebkitMaskImage: "url(/assets/aistudio/LOGO_sin_text_10057481.png)",
            WebkitMaskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskImage: "url(/assets/aistudio/LOGO_sin_text_10057481.png)",
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center",
          }}
        >
          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/35 to-transparent animate-logo-shimmer" />
        </div>
      </motion.div>

      {/* Indicador de carga: 3 pequeños puntos semitransparentes animados en secuencia */}
      <div className="flex items-center justify-center gap-2.5">
        <span className="h-1.5 w-1.5 rounded-full bg-white/90 animate-dot-1" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/90 animate-dot-2" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/90 animate-dot-3" />
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#050505] text-white select-none pointer-events-auto ${className}`}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <div
      className={`flex min-h-[320px] w-full flex-col items-center justify-center bg-[#050505] text-white select-none py-16 ${className}`}
    >
      {content}
    </div>
  );
}

export default GlobalLoadingScreen;
