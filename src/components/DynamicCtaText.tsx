import { useState, useEffect } from "react";

const CTA_PHRASES = ["Cuéntanos tu Problema", "Descubre tu Solución", "Empieza Gratis"];

interface DynamicCtaTextProps {
  isPaused?: boolean;
  className?: string;
}

export function DynamicCtaText({ isPaused = false, className = "" }: DynamicCtaTextProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CTA_PHRASES.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <span
      className={`inline-grid grid-cols-1 grid-rows-1 items-center justify-center text-center ${className}`}
    >
      {CTA_PHRASES.map((phrase, i) => (
        <span
          key={phrase}
          className={`col-start-1 row-start-1 whitespace-nowrap transition-all duration-500 ease-in-out ${
            i === activeIndex
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-1 pointer-events-none"
          }`}
          aria-hidden={i !== activeIndex}
        >
          {phrase}
        </span>
      ))}
    </span>
  );
}
