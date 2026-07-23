import { useState, useEffect } from "react";

interface LogoItem {
  id: string;
  name: string;
  alt: string;
  src: string;
  darkBg?: boolean;
}

const DEFAULT_LOGOS: LogoItem[] = [
  {
    id: "uncp",
    name: "UNCP",
    alt: "UNCP - Universidad Nacional del Centro del Perú",
    src: "/logos/uncp.svg",
    darkBg: true,
  },
  {
    id: "senaju",
    name: "SENAJU",
    alt: "SENAJU - Secretaría Nacional de la Juventud",
    src: "/logos/senaju.svg",
    darkBg: true,
  },
  {
    id: "mtpe",
    name: "MTPE",
    alt: "MTPE - Ministerio de Trabajo y Promoción del Empleo",
    src: "/logos/mtpe.svg",
    darkBg: false,
  },
  {
    id: "minedu",
    name: "MINEDU",
    alt: "MINEDU - Ministerio de Educación",
    src: "/logos/minedu.svg",
    darkBg: false,
  },
];

const STORAGE_KEY = "custom_institutional_logos_v2";

export function InstitutionalLogosSection() {
  const [logos, setLogos] = useState<LogoItem[]>(DEFAULT_LOGOS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 4) {
          setLogos(parsed);
          return;
        }
      }
    } catch (e) {
      console.error("Error loading saved logos", e);
    }
  }, []);

  return (
    <div className="w-full">
      <p className="text-xs text-muted-foreground leading-normal mb-3">
        Reconocido por instituciones que impulsan la innovación, el emprendimiento y el talento
        joven en el Perú.
      </p>

      {/* Permanent Grid of Institutional SVG Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
        {logos.map((item) => (
          <div
            key={item.id}
            className={`flex h-20 items-center justify-center rounded-xl border border-border/60 ${
              item.darkBg ? "bg-slate-950 dark:bg-slate-950" : "bg-white dark:bg-slate-950"
            } p-3 hover:border-primary/50 transition-all shadow-xs overflow-hidden`}
          >
            <img
              src={item.src}
              alt={item.alt}
              className="h-full w-auto max-w-full object-contain transition-transform hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
