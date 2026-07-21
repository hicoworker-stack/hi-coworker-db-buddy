import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/Logo";

interface SplashScreenProps {
  onComplete?: () => void;
  maxDurationMs?: number;
}

export function SplashScreen({ onComplete, maxDurationMs = 1800 }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, maxDurationMs);

    return () => clearTimeout(timer);
  }, [maxDurationMs]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        if (onComplete) onComplete();
      }}
    >
      {isVisible && (
        <motion.div
          key="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050505] text-white select-none pointer-events-auto"
        >
          {/* Subtle background glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute h-[320px] w-[320px] rounded-full blur-[100px] bg-indigo-600/15"
          />

          <div className="relative z-10 flex flex-col items-center gap-6">
            {/* Logo container with scale, fade and glow */}
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.8,
                filter: "blur(8px) drop-shadow(0 0 0px rgba(99, 102, 241, 0))",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                filter: "blur(0px) drop-shadow(0 0 30px rgba(99, 102, 241, 0.5))",
              }}
              transition={{
                duration: 0.75,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex items-center justify-center p-3"
            >
              <Logo size={72} priority className="h-18 w-18" />
            </motion.div>

            {/* Title / Loading text */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <h1 className="text-xl font-bold tracking-tight text-slate-100">Hi COWORKER</h1>
              <motion.p
                initial={{ opacity: 0.5 }}
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="text-xs font-medium text-slate-400 tracking-wide"
              >
                Cargando inteligencia...
              </motion.p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SplashScreen;
