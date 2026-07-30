import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const DEFAULT_PHRASES = [
  "Bienvenido a la Red de Expertos IA.",
  "Impulsa tu negocio con IA.",
  "Automatiza tareas, multiplica ventas.",
  "Soluciones inteligentes para tu empresa.",
  "Convierte tus ideas en software con IA.",
];

interface TypewriterHeadingProps {
  phrases?: string[];
  typingSpeed?: number; // ms per char (default 90)
  deletingSpeed?: number; // ms per char (default 50)
  pauseEnd?: number; // ms pause after completed phrase (default 2000)
  pauseStart?: number; // ms pause before typing new phrase (default 500)
  className?: string;
}

export function TypewriterHeading({
  phrases = DEFAULT_PHRASES,
  typingSpeed = 90,
  deletingSpeed = 50,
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
      className={`max-w-[520px] w-full text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.18] sm:leading-[1.12] mb-3 sm:mb-6 min-h-[2.6em] xs:min-h-[2.8em] sm:min-h-[3.2em] flex flex-col justify-start text-foreground text-left h-auto overflow-visible break-words ${className}`}
    >
      <span className="inline">
        {displayedText}
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 1.7, ease: "easeInOut" }}
          className="inline-block text-primary ml-1 select-none font-light"
          aria-hidden="true"
        >
          |
        </motion.span>
      </span>
    </h1>
  );
}
