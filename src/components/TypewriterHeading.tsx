import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const DEFAULT_PHRASES = [
  "Impulsa tu negocio con Inteligencia Artificial.",
  "Automatiza tareas. Multiplica resultados.",
  "Creamos soluciones inteligentes para empresas innovadoras.",
  "Convierte tus ideas en herramientas impulsadas por IA.",
  "Evoluciona tu negocio con tecnología que trabaja por ti.",
  "Desarrollamos software con IA para acelerar tu crecimiento.",
];

interface TypewriterHeadingProps {
  phrases?: string[];
  typingSpeed?: number; // ms per char (default 45)
  deletingSpeed?: number; // ms per char (default 25)
  pauseEnd?: number; // ms pause after completed phrase (default 2000)
  pauseStart?: number; // ms pause before typing new phrase (default 500)
  className?: string;
}

export function TypewriterHeading({
  phrases = DEFAULT_PHRASES,
  typingSpeed = 45,
  deletingSpeed = 25,
  pauseEnd = 2000,
  pauseStart = 500,
  className = "",
}: TypewriterHeadingProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!phrases || phrases.length === 0) return;

    const currentPhrase = phrases[phraseIndex % phrases.length];
    let timeoutId: NodeJS.Timeout;

    if (!isDeleting) {
      if (displayedText.length < currentPhrase.length) {
        // Typing character by character
        timeoutId = setTimeout(() => {
          setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
        }, typingSpeed);
      } else {
        // Full phrase finished -> Pause for pauseEnd, then start deleting
        timeoutId = setTimeout(() => {
          setIsDeleting(true);
        }, pauseEnd);
      }
    } else {
      if (displayedText.length > 0) {
        // Deleting character by character
        timeoutId = setTimeout(() => {
          setDisplayedText(currentPhrase.slice(0, displayedText.length - 1));
        }, deletingSpeed);
      } else {
        // Fully deleted -> Pause for pauseStart, then switch phrase
        timeoutId = setTimeout(() => {
          setIsDeleting(false);
          setPhraseIndex((prev) => (prev + 1) % phrases.length);
        }, pauseStart);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [
    displayedText,
    isDeleting,
    phraseIndex,
    phrases,
    typingSpeed,
    deletingSpeed,
    pauseEnd,
    pauseStart,
  ]);

  return (
    <h1
      className={`max-w-[520px] text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl leading-[1.12] mb-6 sm:mb-8 min-h-[4.2em] sm:min-h-[3.6em] md:min-h-[3.4em] flex flex-col justify-start text-foreground ${className}`}
    >
      <span className="inline">
        {displayedText}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 0.85, ease: "easeInOut" }}
          className="inline-block text-primary ml-1 select-none font-light"
          aria-hidden="true"
        >
          |
        </motion.span>
      </span>
    </h1>
  );
}
