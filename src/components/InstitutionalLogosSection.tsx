import { useState, useEffect, ReactNode } from "react";
import { UncpLogo, SenajuLogo, MtpeLogo, MineduLogo } from "@/components/InstitutionLogos";

const STORAGE_KEY = "permanent_custom_svg_slots_v1";

interface LogoItem {
  id: string;
  name: string;
  alt: string;
  defaultSrc: string;
  VectorComponent: (props: { className?: string }) => ReactNode;
}

const DEFAULT_LOGOS: LogoItem[] = [
  {
    id: "uncp",
    name: "UNCP",
    alt: "UNCP - Universidad Nacional del Centro del Perú",
    defaultSrc: "/logos/uncp.svg",
    VectorComponent: ({ className }) => <UncpLogo className={className} />,
  },
  {
    id: "senaju",
    name: "SENAJU",
    alt: "SENAJU - Secretaría Nacional de la Juventud",
    defaultSrc: "/logos/senaju.svg",
    VectorComponent: ({ className }) => <SenajuLogo className={className} />,
  },
  {
    id: "mtpe",
    name: "MTPE",
    alt: "MTPE - Ministerio de Trabajo y Promoción del Empleo",
    defaultSrc: "/logos/mtpe.svg",
    VectorComponent: ({ className }) => <MtpeLogo className={className} />,
  },
  {
    id: "minedu",
    name: "MINEDU",
    alt: "MINEDU - Ministerio de Educación",
    defaultSrc: "/logos/minedu.svg",
    VectorComponent: ({ className }) => <MineduLogo className={className} />,
  },
];

export function InstitutionalLogosSection() {
  const [customSources, setCustomSources] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 4) {
          const sourcesMap: Record<string, string> = {};
          DEFAULT_LOGOS.forEach((item, idx) => {
            if (parsed[idx] && parsed[idx] !== item.defaultSrc) {
              sourcesMap[item.id] = parsed[idx];
            }
          });
          setCustomSources(sourcesMap);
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
        {DEFAULT_LOGOS.map((item) => {
          const customSrc = customSources[item.id];
          const VectorComponent = item.VectorComponent;

          return (
            <div
              key={item.id}
              className="group flex h-24 sm:h-28 items-center justify-center rounded-xl border border-border/70 bg-card/60 p-3 sm:p-4 backdrop-blur-xs transition-all duration-300 hover:border-foreground/20 hover:bg-card/90 hover:shadow-xs overflow-hidden"
              title={item.alt}
            >
              {customSrc ? (
                <img
                  src={customSrc}
                  alt={item.alt}
                  className="max-h-12 sm:max-h-16 w-auto max-w-[88%] object-contain transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full p-1 text-foreground">
                  <VectorComponent className="h-11 sm:h-14 w-auto max-w-[90%] max-h-full object-contain transition-transform duration-300 group-hover:scale-105" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
