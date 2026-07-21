import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/Logo";

interface GlobalLoadingScreenProps {
  /** Texto principal opcional debajo del título (por defecto "Preparando tu experiencia") */
  text?: string;
  /** Permite forzar si es pantalla completa fixed o bloque en contenedor */
  fullScreen?: boolean;
  /** Clases CSS adicionales */
  className?: string;
}

/**
 * Componente Global Loading Screen oficial de Hi COWORKER.
 * Muestra una pantalla de carga minimalista, elegante y profesional en fondo #050505.
 * Se reutiliza automáticamente en cambios de ruta, carga inicial y estados pendinetes de servidor.
 */
export function GlobalLoadingScreen({
  text = "Preparando tu experiencia",
  fullScreen = true,
  className = "",
}: GlobalLoadingScreenProps) {
  const [dots, setDots] = useState(".");

  // Animación suave de puntos suspensores
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "." : prev + "."));
    }, 450);
    return () => clearInterval(interval);
  }, []);

  const content = (
    <div className="relative z-10 flex flex-col items-center justify-center gap-6 text-center">
      {/* Glow ambiental tenue de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-64 w-64 rounded-full bg-primary/10 blur-[100px]"
      />

      {/* Contenedor del Logo con animación minimalista de entrada y suave respiración */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{
          opacity: [0.85, 1, 0.85],
          scale: [0.97, 1, 0.97],
        }}
        transition={{
          duration: 2.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative flex items-center justify-center p-2"
      >
        <Logo
          size={64}
          priority
          className="h-16 w-16 drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]"
        />
      </motion.div>

      {/* Identidad de marca y texto de carga */}
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="text-xl font-bold tracking-tight text-slate-100 font-sans">Hi COWORKER</h2>
        <p className="text-xs font-medium text-slate-400 tracking-wide flex items-center justify-center gap-0.5">
          <span>{text}</span>
          <span className="inline-block w-4 text-left font-mono text-primary font-bold">
            {dots}
          </span>
        </p>
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#050505] text-white select-none pointer-events-auto ${className}`}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <div
      className={`flex min-h-[300px] w-full flex-col items-center justify-center bg-[#050505] text-white select-none py-12 ${className}`}
    >
      {content}
    </div>
  );
}

export default GlobalLoadingScreen;
