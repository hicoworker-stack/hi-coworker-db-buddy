import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DASHBOARD_SUBTITLE_PHRASES = [
  "Gestiona tus diagnósticos con Inteligencia Artificial, monitorea la automatización de tus procesos y conecta con nuestros expertos.",
  "Las personas que están lo suficientemente locas para cambiar el mundo son quienes terminan haciéndolo.",
  "La innovación distingue a los líderes de quienes simplemente siguen las tendencias del mercado.",
  "Identifica oportunidades de mejora, automatiza procesos y acelera el crecimiento de tu negocio.",
  "El éxito no llega por casualidad, se construye resolviendo problemas de forma constante.",
  "Conecta tus ideas con expertos tecnológicos capaces de convertirlas en soluciones reales.",
  "La mejor forma de predecir el futuro es comenzar a construirlo desde hoy.",
  "Cada proceso optimizado representa más tiempo para enfocarte en hacer crecer tu empresa.",
  "No esperes a que aparezca una oportunidad, crea una mediante innovación y ejecución.",
  "Las grandes empresas nacen cuando alguien decide resolver un problema que otros ignoran.",
];

interface DashboardSubtitleTypewriterProps {
  phrases?: string[];
  typingSpeed?: number; // 45 ms per char
  holdDuration?: number; // 4000 ms
  fadeDuration?: number; // 300 ms (0.3s)
  className?: string;
}

export function DashboardSubtitleTypewriter({
  phrases = DASHBOARD_SUBTITLE_PHRASES,
  typingSpeed = 45,
  holdDuration = 4000,
  fadeDuration = 0.3,
  className = "",
}: DashboardSubtitleTypewriterProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedLength, setDisplayedLength] = useState(0);
  const [phase, setPhase] = useState<"typing" | "holding" | "fading">("typing");

  const prevIndexRef = useRef(0);

  const safePhrases = phrases.length > 0 ? phrases : DASHBOARD_SUBTITLE_PHRASES;
  const currentPhrase = safePhrases[phraseIndex % safePhrases.length] || safePhrases[0];

  const getNextRandomIndex = (currentIndex: number, total: number) => {
    if (total <= 1) return 0;
    let nextIndex = Math.floor(Math.random() * total);
    while (nextIndex === currentIndex) {
      nextIndex = Math.floor(Math.random() * total);
    }
    return nextIndex;
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (phase === "typing") {
      if (displayedLength < currentPhrase.length) {
        timer = setTimeout(() => {
          setDisplayedLength((prev) => prev + 1);
        }, typingSpeed);
      } else {
        // Completed phrase -> hold visible
        setPhase("holding");
      }
    } else if (phase === "holding") {
      timer = setTimeout(() => {
        setPhase("fading");
      }, holdDuration);
    } else if (phase === "fading") {
      // Smooth fade out then pick next random phrase without repeating previous
      timer = setTimeout(() => {
        const nextIndex = getNextRandomIndex(phraseIndex, safePhrases.length);
        prevIndexRef.current = phraseIndex;
        setDisplayedLength(0);
        setPhraseIndex(nextIndex);
        setPhase("typing");
      }, fadeDuration * 1000);
    }

    return () => clearTimeout(timer);
  }, [
    displayedLength,
    phase,
    phraseIndex,
    currentPhrase,
    typingSpeed,
    holdDuration,
    fadeDuration,
    safePhrases.length,
  ]);

  return (
    <div
      className={`min-h-[48px] sm:min-h-[42px] md:min-h-[44px] flex items-center overflow-hidden ${className}`}
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={`${phraseIndex}-${phase === "fading" ? "fading" : "active"}`}
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "fading" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: fadeDuration, ease: "easeInOut" }}
          className="text-xs md:text-sm text-muted-foreground leading-relaxed"
        >
          <span>{currentPhrase.slice(0, displayedLength)}</span>
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{
              repeat: Infinity,
              duration: 1, // 500ms on, 500ms off
              ease: "easeInOut",
            }}
            className="inline-block w-[2px] h-[1em] bg-primary align-middle ml-1 rounded-full select-none"
            aria-hidden="true"
          />
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
