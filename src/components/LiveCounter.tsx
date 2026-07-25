import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";

const INITIAL_COUNT = 105863;
const STORAGE_KEY = "solution_counter_value";

export function LiveCounter() {
  const [mounted, setMounted] = useState(false);
  const [count, setCount] = useState<number>(INITIAL_COUNT);
  const [isHighlight, setIsHighlight] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= INITIAL_COUNT) {
          setCount(parsed);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, count.toString());
    }
  }, [count]);

  useEffect(() => {
    let timerId: NodeJS.Timeout;

    const scheduleNextIncrement = () => {
      // Random interval between 3500ms (3.5s) and 8500ms (8.5s)
      const randomDelay = Math.floor(Math.random() * 5000) + 3500;
      timerId = setTimeout(() => {
        setCount((prev) => prev + 1);
        setIsHighlight(true);
        setTimeout(() => setIsHighlight(false), 600);
        scheduleNextIncrement();
      }, randomDelay);
    };

    scheduleNextIncrement();

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const displayCount = mounted ? count : INITIAL_COUNT;
  const formattedCount = displayCount.toLocaleString("en-US");

  return (
    <div className="w-full border-t border-border/30 pt-5 mt-2 transition-all">
      <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground/90 font-medium">
        <Sparkles className="h-4 w-4 shrink-0 text-primary animate-pulse" aria-hidden />
        <span className="inline-flex items-center gap-1.5 flex-wrap">
          <span
            className={`font-semibold font-mono tracking-tight text-foreground transition-all duration-300 ${
              isHighlight ? "text-primary scale-105" : ""
            }`}
          >
            {formattedCount}
          </span>
          <span className="text-muted-foreground">soluciones creadas con IA</span>
        </span>
      </div>
    </div>
  );
}
