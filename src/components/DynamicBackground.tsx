import { useEffect, useRef } from "react";

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  alpha: number;
  // Tech color theme: 'blue' (#3b82f6) or 'magenta' (#d946ef)
  techColor: "blue" | "magenta";
  flashIntensity: number; // 0 to 1, decays rapidly when triggered by cursor
}

export function DynamicBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Track cursor position globally across the viewport
    const mouse = {
      x: -1000,
      y: -1000,
      active: false,
    };

    let mouseTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      if (mouseTimeout) clearTimeout(mouseTimeout);
      mouseTimeout = setTimeout(() => {
        mouse.active = false;
      }, 1500);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let particles: NodeParticle[] = [];

    const initCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);

      // Optimal density for intelligent network nodes: 1 particle per 22,000 px^2 (between 35 and 80 nodes)
      const count = Math.min(Math.max(Math.floor((width * height) / 22000), 35), 80);
      particles = [];

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35, // extremely slow organic drift
          vy: (Math.random() - 0.5) * 0.35,
          baseRadius: Math.random() * 0.8 + 1.2, // crisp digital node size (1.2px - 2.0px)
          alpha: Math.random() * 0.25 + 0.25, // crisp base opacity (0.25 - 0.50)
          techColor: Math.random() > 0.45 ? "blue" : "magenta",
          flashIntensity: 0,
        });
      }
    };

    initCanvas();

    const handleResize = () => {
      initCanvas();
    };

    window.addEventListener("resize", handleResize, { passive: true });

    // Handle Page Visibility API to suspend loop on inactive tab
    let isTabVisible = true;
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReducedMotion) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let lastTime = performance.now();

    const render = (time: number) => {
      if (!isTabVisible) return;

      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const proximityRadius = 120; // Cursor interaction zone
      const maxDistance = 130; // Neural connection range

      // Draw faint interconnecting network lines between adjacent nodes
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxDistance * maxDistance) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / maxDistance) * (isDark ? 0.12 : 0.14);
            ctx.strokeStyle = isDark
              ? `rgba(148, 163, 184, ${lineAlpha})`
              : `rgba(71, 85, 105, ${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Update & render digital network nodes
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          // Slow organic movement
          p.x += p.vx * (delta * 60);
          p.y += p.vy * (delta * 60);

          // Wrap gently around viewport boundaries
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        // Check cursor proximity
        if (mouse.active) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mDistSq = mdx * mdx + mdy * mdy;

          if (mDistSq < proximityRadius * proximityRadius) {
            p.flashIntensity = Math.min(p.flashIntensity + 0.2, 0.7);
          }
        }

        // Rapid decay of flash intensity (short duration pulse, no long trails)
        if (p.flashIntensity > 0) {
          p.flashIntensity = Math.max(0, p.flashIntensity - delta * 4.0);
        }

        const isBlue = p.techColor === "blue";
        const currentAlpha = Math.min(p.alpha + p.flashIntensity * 0.3, 0.65);

        // Draw soft glow aura when triggered (reduced brightness / 40% more transparency)
        if (p.flashIntensity > 0.05) {
          const glowRadius = p.baseRadius + p.flashIntensity * 5;
          const glowColor = isBlue
            ? `rgba(59, 130, 246, ${p.flashIntensity * 0.25})`
            : `rgba(217, 70, 239, ${p.flashIntensity * 0.25})`;

          ctx.fillStyle = glowColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw central particle node
        const coreColor =
          p.flashIntensity > 0.1
            ? isBlue
              ? `rgba(96, 165, 250, ${currentAlpha})`
              : `rgba(240, 171, 252, ${currentAlpha})`
            : isDark
              ? `rgba(186, 198, 218, ${p.alpha})`
              : `rgba(71, 85, 105, ${p.alpha * 0.75})`;

        ctx.fillStyle = coreColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.baseRadius + p.flashIntensity * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion && isTabVisible) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    if (prefersReducedMotion) {
      render(performance.now());
    } else {
      animationFrameId = requestAnimationFrame(render);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (mouseTimeout) clearTimeout(mouseTimeout);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background transition-colors duration-300 dark:bg-[#050505]"
    >
      {/* Radial ambient glow vignette (light mode) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-100 transition-opacity duration-300 dark:opacity-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(148, 163, 184, 0.16) 0%, rgba(248, 250, 252, 0.7) 65%, transparent 100%)",
        }}
      />
      {/* Radial ambient glow vignette (dark mode) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300 dark:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(30, 41, 59, 0.45) 0%, rgba(10, 12, 18, 0.8) 65%, #050505 100%)",
        }}
      />
      {/* Interactive network canvas */}
      <canvas ref={canvasRef} className="block h-full w-full opacity-90" />
    </div>
  );
}

export default DynamicBackground;
