import React from "react";

interface CompanyLogo {
  id: string;
  name: string;
  src: string;
}

const COMPANIES: CompanyLogo[] = [
  {
    id: "allinqa",
    name: "ALLINQA",
    src: "/logos/empresas/ALLINQA.svg",
  },
  {
    id: "arquinnove",
    name: "Arquinnove",
    src: "/logos/empresas/Arquinnove.svg",
  },
  {
    id: "ecoloopi",
    name: "Ecoloopi",
    src: "/logos/empresas/Ecoloopi.svg",
  },
  {
    id: "frankcardenas",
    name: "Frank Cárdenas",
    src: "/logos/empresas/Frankcardenas.svg",
  },
  {
    id: "delamanoia",
    name: "De la mano IA",
    src: "/logos/empresas/delamanoia.svg",
  },
];

export function TrustedCompanies() {
  // Multiply the 5 logos 3 times per track (15 logos total per track)
  // to ensure continuous, gapless marquee scrolling across all screen resolutions
  const logoList = [...COMPANIES, ...COMPANIES, ...COMPANIES];

  return (
    <section
      id="empresas-confianza"
      className="relative w-full border-b border-border/60 bg-transparent py-10 sm:py-14 overflow-hidden"
      aria-label="Empresas que confiaron en nosotros"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Minimalist section title */}
        <div className="text-center mb-8 sm:mb-10">
          <h3 className="font-display text-xs font-semibold uppercase tracking-[-0.02em] text-muted-foreground dark:text-muted-foreground/70">
            Empresas que confiaron en nosotros
          </h3>
        </div>

        {/* Carousel Container with smooth gradient edge masks */}
        <div
          className="group/marquee relative flex w-full overflow-hidden select-none py-2"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          }}
        >
          {/* Primary Marquee Track */}
          <div className="flex shrink-0 items-center gap-12 sm:gap-16 md:gap-20 min-w-full animate-marquee-left pr-12 sm:pr-16 md:pr-20">
            {logoList.map((company, index) => (
              <div
                key={`track1-${company.id}-${index}`}
                className="flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105"
              >
                <img
                  src={company.src}
                  alt={company.name}
                  loading="eager"
                  className="h-16 sm:h-20 md:h-20 w-auto max-w-[260px] sm:max-w-[340px] object-contain opacity-100 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
                />
              </div>
            ))}
          </div>

          {/* Duplicated Marquee Track for Seamless Infinite Loop */}
          <div
            className="flex shrink-0 items-center gap-12 sm:gap-16 md:gap-20 min-w-full animate-marquee-left pr-12 sm:pr-16 md:pr-20"
            aria-hidden="true"
          >
            {logoList.map((company, index) => (
              <div
                key={`track2-${company.id}-${index}`}
                className="flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105"
              >
                <img
                  src={company.src}
                  alt={company.name}
                  loading="eager"
                  className="h-16 sm:h-20 md:h-20 w-auto max-w-[260px] sm:max-w-[340px] object-contain opacity-100 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
