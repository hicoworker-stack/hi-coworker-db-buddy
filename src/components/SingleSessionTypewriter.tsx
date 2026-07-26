import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface SingleSessionTypewriterProps {
  text: string;
  storageKey?: string;
  typingSpeed?: number; // ms per char (default 22)
  className?: string;
  as?: "p" | "div" | "span" | "h1" | "h2" | "h3";
}

export function SingleSessionTypewriter({
  text,
  storageKey = "typewriter_box_animated_once",
  typingSpeed = 22,
  className = "",
  as: Component = "p",
}: SingleSessionTypewriterProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    // Check if already animated in this session
    try {
      const alreadySeen =
        typeof window !== "undefined" ? sessionStorage.getItem(storageKey) : "true";
      if (alreadySeen === "true") {
        setDisplayedText(text);
        setIsComplete(true);
        setIsTyping(false);
        return;
      }
    } catch {
      // Fallback if sessionStorage is disabled/unsupported
    }

    // First time in session -> start typing animation
    setIsTyping(true);
    setDisplayedText("");
    setIsComplete(false);

    let index = 0;
    const interval = setInterval(() => {
      index++;
      setDisplayedText(text.slice(0, index));
      if (index >= text.length) {
        clearInterval(interval);
        setIsTyping(false);
        setIsComplete(true);
        try {
          if (typeof window !== "undefined") {
            sessionStorage.setItem(storageKey, "true");
          }
        } catch {
          // ignore storage errors
        }
      }
    }, typingSpeed);

    return () => clearInterval(interval);
  }, [text, storageKey, typingSpeed]);

  return (
    <Component
      className={`w-full h-auto max-w-full text-pretty overflow-visible break-words transition-all duration-200 ${className}`}
    >
      <span>{displayedText}</span>
      {isTyping && !isComplete && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 0.7, ease: "easeInOut" }}
          className="inline-block text-primary ml-0.5 font-semibold select-none"
          aria-hidden="true"
        >
          |
        </motion.span>
      )}
    </Component>
  );
}
