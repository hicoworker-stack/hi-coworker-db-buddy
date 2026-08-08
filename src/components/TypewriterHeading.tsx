import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_PHRASES = [
  "Impulsa tu negocio con soluciones inteligentes.",
  "Convierte tus problemas en oportunidades.",
  "Encuentra soluciones con Inteligencia Artificial.",
  "Automatiza, innova y haz crecer tu negocio.",
  "Conecta con jóvenes que crean soluciones.",
];

interface TypewriterHeadingProps {
  phrases?: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseEnd?: number;
  pauseStart?: number;
  pauseDuration?: number;
  className?: string;
}

export function TypewriterHeading({
  phrases = DEFAULT_PHRASES,
  pauseEnd,
  pauseDuration = 3000,
  className = "",
}: TypewriterHeadingProps) {
  const safePhrases = useMemo(
    () => (phrases && phrases.length > 0 ? phrases : DEFAULT_PHRASES),
    [phrases],
  );

  const displayPause = pauseEnd ?? pauseDuration;
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % safePhrases.length);
    }, displayPause);

    return () => clearInterval(interval);
  }, [safePhrases, displayPause]);

  return (
    <h1
      className={`max-w-[520px] w-full text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.18] sm:leading-[1.12] mb-3 sm:mb-6 min-h-[2.8em] sm:min-h-[3.3em] flex flex-col justify-start text-foreground text-left h-auto overflow-visible break-words ${className}`}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={currentIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block w-full"
        >
          {safePhrases[currentIndex]}
        </motion.span>
      </AnimatePresence>
    </h1>
  );
}
