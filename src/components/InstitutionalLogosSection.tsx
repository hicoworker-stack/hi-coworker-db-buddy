interface LogoItem {
  id: string;
  name: string;
  alt: string;
  src: string;
}

const INSTITUTIONAL_LOGOS: LogoItem[] = [
  {
    id: "uncp",
    name: "UNCP",
    alt: "UNCP - Universidad Nacional del Centro del Perú",
    src: "/logos/uncp.svg",
  },
  {
    id: "senaju",
    name: "SENAJU",
    alt: "SENAJU - Secretaría Nacional de la Juventud",
    src: "/logos/senaju.svg",
  },
  {
    id: "minedu",
    name: "MINEDU",
    alt: "MINEDU - Ministerio de Educación",
    src: "/logos/minedu.svg",
  },
  {
    id: "mtpe",
    name: "MTPE",
    alt: "MTPE - Ministerio de Trabajo y Promoción del Empleo",
    src: "/logos/mtpe.svg",
  },
];

// Duplicate set twice per track to ensure rich density across mobile, tablet, and desktop
const LOGO_SEQUENCE = [...INSTITUTIONAL_LOGOS, ...INSTITUTIONAL_LOGOS];

export function InstitutionalLogosSection() {
  return (
    <div className="w-full max-w-full relative overflow-hidden py-1 group/marquee select-none">
      {/* Side gradient fade overlays for clean SaaS presentation */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-5 sm:w-12 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-5 sm:w-12 bg-gradient-to-l from-background via-background/80 to-transparent z-10" />

      {/* Infinite marquee track container */}
      <div className="flex w-full overflow-hidden">
        {/* Track 1 */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4 pr-2.5 sm:pr-4 animate-marquee-left will-change-transform">
          {LOGO_SEQUENCE.map((item, idx) => (
            <div
              key={`track1-${item.id}-${idx}`}
              className="flex h-[85px] sm:h-[105px] md:h-[115px] w-[130px] sm:w-[170px] md:w-[190px] shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card/60 p-2.5 sm:p-3.5 md:p-4 backdrop-blur-xs transition-all duration-300 hover:border-foreground/30 hover:bg-card/90 hover:shadow-xs"
              title={item.alt}
            >
              <img
                src={item.src}
                alt={item.alt}
                className="max-h-[44px] sm:max-h-[58px] md:max-h-[68px] w-auto max-w-[85%] object-contain transition-transform duration-300 hover:scale-105 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
                loading="eager"
              />
            </div>
          ))}
        </div>

        {/* Track 2 (Identical clone for seamless 100% loop) */}
        <div
          className="flex shrink-0 items-center gap-2.5 sm:gap-4 pr-2.5 sm:pr-4 animate-marquee-left will-change-transform"
          aria-hidden="true"
        >
          {LOGO_SEQUENCE.map((item, idx) => (
            <div
              key={`track2-${item.id}-${idx}`}
              className="flex h-[85px] sm:h-[105px] md:h-[115px] w-[130px] sm:w-[170px] md:w-[190px] shrink-0 items-center justify-center rounded-xl border border-border/70 bg-card/60 p-2.5 sm:p-3.5 md:p-4 backdrop-blur-xs transition-all duration-300 hover:border-foreground/30 hover:bg-card/90 hover:shadow-xs"
              title={item.alt}
            >
              <img
                src={item.src}
                alt={item.alt}
                className="max-h-[44px] sm:max-h-[58px] md:max-h-[68px] w-auto max-w-[85%] object-contain transition-transform duration-300 hover:scale-105 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
                loading="eager"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
