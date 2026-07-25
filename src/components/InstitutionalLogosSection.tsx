import { useState, useEffect } from "react";

const STORAGE_KEY = "permanent_custom_svg_slots_v1";

interface LogoItem {
  id: string;
  name: string;
  alt: string;
  defaultSrc: string;
  darkBg?: boolean;
}

const DEFAULT_LOGOS: LogoItem[] = [
  {
    id: "uncp",
    name: "UNCP",
    alt: "UNCP - Universidad Nacional del Centro del Perú",
    defaultSrc: "/logos/uncp.svg",
    darkBg: true,
  },
  {
    id: "senaju",
    name: "SENAJU",
    alt: "SENAJU - Secretaría Nacional de la Juventud",
    defaultSrc: "/logos/senaju.svg",
    darkBg: true,
  },
  {
    id: "mtpe",
    name: "MTPE",
    alt: "MTPE - Ministerio de Trabajo y Promoción del Empleo",
    defaultSrc: "/logos/mtpe.svg",
    darkBg: false,
  },
  {
    id: "minedu",
    name: "MINEDU",
    alt: "MINEDU - Ministerio de Educación",
    defaultSrc: "/logos/minedu.svg",
    darkBg: false,
  },
];

export function InstitutionalLogosSection() {
  const [logos, setLogos] = useState<{ id: string; name: string; alt: string; src: string }[]>(
    DEFAULT_LOGOS.map((item) => ({ ...item, src: item.defaultSrc })),
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 4) {
          setLogos(
            DEFAULT_LOGOS.map((item, idx) => ({
              ...item,
              src: parsed[idx] || item.defaultSrc,
            })),
          );
        }
      }
    } catch (e) {
      console.error("Error loading institutional SVG logos", e);
    }
  }, []);

  return (
    <div className="w-full">
      {/* Permanent, Balanced Grid of Institutional SVG Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
        {logos.map((item) => (
          <div
            key={item.id}
            className="group flex h-25 sm:h-28 items-center justify-center rounded-xl border border-border/70 bg-card/60 p-3.5 backdrop-blur-xs transition-all duration-300 hover:border-foreground/20 hover:bg-card/90 hover:shadow-xs overflow-hidden"
          >
            <img
              src={item.src}
              alt={item.alt}
              className="max-h-15 sm:max-h-16 w-auto max-w-[92%] object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
