import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";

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
  typingSpeed?: number; // 35 ms per char
  deletingSpeed?: number; // 18 ms per char
  holdDuration?: number; // 4000 ms
  className?: string;
}

export function DashboardSubtitleTypewriter({
  phrases = DASHBOARD_SUBTITLE_PHRASES,
  typingSpeed = 35,
  deletingSpeed = 18,
  holdDuration = 4000,
  className = "",
}: DashboardSubtitleTypewriterProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const safePhrases = useMemo(
    () => (phrases && phrases.length > 0 ? phrases : DASHBOARD_SUBTITLE_PHRASES),
    [phrases],
  );

  useEffect(() => {
    const currentPhrase = safePhrases[phraseIndex % safePhrases.length] || safePhrases[0];
    let timeoutId: NodeJS.Timeout;

    if (!isDeleting) {
      if (displayedText.length < currentPhrase.length) {
        timeoutId = setTimeout(() => {
          setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
        }, typingSpeed);
      } else {
        // Completed phrase -> hold visible
        timeoutId = setTimeout(() => {
          setIsDeleting(true);
        }, holdDuration);
      }
    } else {
      if (displayedText.length > 0) {
        timeoutId = setTimeout(() => {
          const nextText = currentPhrase.slice(0, displayedText.length - 1);
          setDisplayedText(nextText);
          if (nextText.length === 0) {
            // Once fully erased, immediately switch to next phrase in order
            setIsDeleting(false);
            setPhraseIndex((prev) => (prev + 1) % safePhrases.length);
          }
        }, deletingSpeed);
      } else {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % safePhrases.length);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [
    displayedText,
    isDeleting,
    phraseIndex,
    safePhrases,
    typingSpeed,
    deletingSpeed,
    holdDuration,
  ]);

  return (
    <div
      className={`min-h-[48px] sm:min-h-[42px] md:min-h-[44px] flex items-center overflow-hidden ${className}`}
    >
      <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
        <span>{displayedText}</span>
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "easeInOut",
          }}
          className="inline-block w-[2px] h-[1em] bg-primary align-middle ml-1 rounded-full select-none"
          aria-hidden="true"
        />
      </p>
    </div>
  );
}
