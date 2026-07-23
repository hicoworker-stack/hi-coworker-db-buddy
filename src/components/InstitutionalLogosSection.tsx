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
    src: "/logos/uncp.png",
    darkBg: true,
  },
  {
    id: "senaju",
    name: "SENAJU",
    alt: "SENAJU - Secretaría Nacional de la Juventud",
    src: "/logos/senaju.png",
    darkBg: true,
  },
  {
    id: "mtpe",
    name: "MTPE",
    alt: "MTPE - Ministerio de Trabajo y Promoción del Empleo",
    src: "/logos/mtpe.png",
    darkBg: false,
  },
  {
    id: "minedu",
    name: "MINEDU",
    alt: "MINEDU - Ministerio de Educación",
    src: "/logos/minedu.png",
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLogos(parsed);
          return;
        }
      }
      // Check old key if user had uploaded custom logos before
      const oldSaved = localStorage.getItem("custom_institutional_logos_v1");
      if (oldSaved) {
        const parsed = JSON.parse(oldSaved);
        if (Array.isArray(parsed) && parsed.length >= 4) {
          const swapped = [...parsed];
          const temp = swapped[0];
          swapped[0] = swapped[3];
          swapped[3] = temp;
          setLogos(swapped);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(swapped));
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

      {/* Grid of Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
        {logos.map((item) => (
          <div
            key={item.id}
            className={`flex h-20 items-center justify-center rounded-xl border border-border/60 ${
              item.darkBg ? "bg-slate-950 dark:bg-slate-950" : "bg-white dark:bg-slate-950"
            } p-2.5 hover:border-primary/50 transition-all shadow-xs group overflow-hidden relative`}
          >
            <img
              src={item.src}
              alt={item.alt}
              className="h-full w-auto max-w-full object-contain transition-all group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
