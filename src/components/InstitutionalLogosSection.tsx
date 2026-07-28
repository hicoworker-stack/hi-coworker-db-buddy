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

export function InstitutionalLogosSection() {
  return (
    <div className="w-full">
      {/* Permanent, Balanced Grid of Institutional SVG Logos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 items-center">
        {INSTITUTIONAL_LOGOS.map((item) => (
          <div
            key={item.id}
            className="group flex h-[120px] sm:h-[140px] items-center justify-center rounded-xl border border-border/70 bg-card/60 p-4 sm:p-5 backdrop-blur-xs transition-all duration-300 hover:border-foreground/20 hover:bg-card/90 hover:shadow-xs overflow-hidden"
            title={item.alt}
          >
            <img
              src={item.src}
              alt={item.alt}
              className="max-h-[60px] sm:max-h-[80px] w-auto max-w-[90%] object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
