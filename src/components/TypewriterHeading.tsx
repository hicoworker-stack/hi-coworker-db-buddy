import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DEFAULT_PHRASES = [
  "Impulsa tu negocio con soluciones inteligentes.",
  "Convierte tus problemas en oportunidades.",
  "Encuentra soluciones con Inteligencia Artificial.",
  "Automatiza, innova y haz crecer tu negocio.",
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
      className={`font-display max-w-[540px] w-full text-3xl xs:text-4xl sm:text-[2.75rem] md:text-[3.25rem] font-bold tracking-[-0.02em] leading-[1.1] mb-4 sm:mb-6 min-h-[2.4em] xs:min-h-[2.6em] sm:min-h-[3.1em] flex flex-col justify-start text-foreground text-left text-balance h-auto overflow-visible break-words ${className}`}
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
