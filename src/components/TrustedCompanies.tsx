import React from "react";

interface CompanyLogo {
  id: string;
  name: string;
  src: string;
}

const COMPANIES: CompanyLogo[] = [
  { id: "empresa-1", name: "Empresa 1", src: "/logos/empresas/empresa-1.svg" },
  { id: "empresa-2", name: "Empresa 2", src: "/logos/empresas/empresa-2.svg" },
  { id: "empresa-3", name: "Empresa 3", src: "/logos/empresas/empresa-3.svg" },
  { id: "empresa-4", name: "Empresa 4", src: "/logos/empresas/empresa-4.svg" },
  { id: "empresa-5", name: "Empresa 5", src: "/logos/empresas/empresa-5.svg" },
];

export function TrustedCompanies() {
  // Multiply the companies array to guarantee continuous infinite marquee coverage across all screen widths
  const logoList = [...COMPANIES, ...COMPANIES];

  return (
    <section
      id="empresas-confianza"
      className="relative w-full border-b border-border/60 bg-transparent py-10 sm:py-14 overflow-hidden"
      aria-label="Empresas que confiaron en nosotros"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Subtle, minimalist section header */}
        <div className="text-center mb-8 sm:mb-10">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground/70 font-medium">
            Empresas que confiaron en nosotros
          </h3>
        </div>

        {/* Carousel Container with edge fade masks */}
        <div
          className="group/marquee relative flex w-full overflow-hidden select-none py-2"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          }}
        >
          {/* Primary Marquee Track */}
          <div className="flex shrink-0 items-center justify-around gap-12 sm:gap-16 md:gap-24 min-w-full animate-marquee-left pr-12 sm:pr-16 md:pr-24">
            {logoList.map((company, index) => (
              <div
                key={`track1-${company.id}-${index}`}
                className="flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105"
              >
                <img
                  src={company.src}
                  alt={company.name}
                  loading="lazy"
                  className="h-7 sm:h-8 md:h-9 w-auto max-w-[130px] sm:max-w-[160px] object-contain opacity-65 grayscale hover:opacity-100 hover:grayscale-0 dark:invert-[0.85] dark:hover:invert-0 transition-all duration-300"
                  onError={(e) => {
                    // Fallback to prevent layout breakage or broken image icons if file is missing
                    const target = e.currentTarget;
                    target.style.display = "none";
                  }}
                />
              </div>
            ))}
          </div>

          {/* Duplicated Marquee Track for Seamless Infinite Loop */}
          <div
            className="flex shrink-0 items-center justify-around gap-12 sm:gap-16 md:gap-24 min-w-full animate-marquee-left pr-12 sm:pr-16 md:pr-24"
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
                  loading="lazy"
                  className="h-7 sm:h-8 md:h-9 w-auto max-w-[130px] sm:max-w-[160px] object-contain opacity-65 grayscale hover:opacity-100 hover:grayscale-0 dark:invert-[0.85] dark:hover:invert-0 transition-all duration-300"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.style.display = "none";
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
