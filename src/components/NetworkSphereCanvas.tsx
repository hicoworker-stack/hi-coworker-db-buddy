import { useEffect, useRef } from "react";

interface Node3D {
  uX: number;
  uY: number;
  uZ: number;
  rFactor: number;
  phase: number;
  size: number;
}

interface Connection {
  i: number;
  j: number;
  phase: number;
  speed: number;
}

interface Pulse {
  connIndex: number;
  progress: number;
  speed: number;
}

interface AscendingParticle {
  nodeIndex: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  vx: number;
  vy: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  life: number;
  lifeSpeed: number;
  baseSize: number;
  peakAlpha: number;
}

export function NetworkSphereCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animFrameId: number;
    let isVisible = true;

    // Dimensions & responsive DPR detection
    let width = container.clientWidth;
    let height = container.clientHeight;
    let isMobile = width < 640 || (typeof window !== "undefined" && window.innerWidth < 640);
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    function resize() {
      if (!container || !canvas) return;
      width = container.clientWidth;
      height = container.clientHeight;
      isMobile = width < 640 || window.innerWidth < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    resize();
    window.addEventListener("resize", resize);

    // Mouse & Touch tracking with smooth damping
    const mouse = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      isHovered: false,
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
      mouse.isHovered = true;
    };

    const handleMouseLeave = () => {
      mouse.targetX = -9999;
      mouse.targetY = -9999;
      mouse.isHovered = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        mouse.targetX = touch.clientX - rect.left;
        mouse.targetY = touch.clientY - rect.top;
        mouse.isHovered = true;
      }
    };

    const handleTouchEnd = () => {
      mouse.targetX = -9999;
      mouse.targetY = -9999;
      mouse.isHovered = false;
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);
    container.addEventListener("touchstart", handleTouchMove, { passive: true });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });
    container.addEventListener("touchend", handleTouchEnd, { passive: true });
    container.addEventListener("touchcancel", handleTouchEnd, { passive: true });

    // Adaptive node count for optimal mobile performance (72 on mobile, 96 on desktop)
    const nodeCount = isMobile ? 72 : 96;
    const nodes: Node3D[] = [];

    // Golden ratio Fibonacci sphere distribution (unit coordinates)
    const phiAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phiAngle * i;

      // Subtle radial variations (shell + interior depth)
      const rFactor = i % 5 === 0 ? 0.72 : i % 3 === 0 ? 0.88 : 1.0;

      const uX = Math.cos(theta) * radiusAtY;
      const uY = y;
      const uZ = Math.sin(theta) * radiusAtY;

      nodes.push({
        uX,
        uY,
        uZ,
        rFactor,
        phase: Math.random() * Math.PI * 2,
        size: Math.random() * 0.9 + 1.1,
      });
    }

    // Build sparse, balanced connections on normalized unit distance
    const connections: Connection[] = [];
    const maxConnUnitDist = 0.68;

    for (let i = 0; i < nodeCount; i++) {
      let nodeConnCount = 0;
      for (let j = i + 1; j < nodeCount; j++) {
        const dx = nodes[i].uX * nodes[i].rFactor - nodes[j].uX * nodes[j].rFactor;
        const dy = nodes[i].uY * nodes[i].rFactor - nodes[j].uY * nodes[j].rFactor;
        const dz = nodes[i].uZ * nodes[i].rFactor - nodes[j].uZ * nodes[j].rFactor;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < maxConnUnitDist && nodeConnCount < 3) {
          connections.push({
            i,
            j,
            phase: Math.random() * Math.PI * 2,
            speed: 0.005 + Math.random() * 0.007,
          });
          nodeConnCount++;
        }
      }
    }

    // Node flash illumination array
    const nodeIllumination = new Float32Array(nodeCount);

    // Light pulses transmitting knowledge along connections
    const pulses: Pulse[] = [];
    const maxPulses = isMobile ? 5 : 7;

    // Ascending energy / idea particles escaping from nodes towards top of screen
    const ascendingParticles: AscendingParticle[] = [];
    const maxAscending = isMobile ? 9 : 14;

    function spawnPulse() {
      if (connections.length === 0 || pulses.length >= maxPulses) return;
      const connIdx = Math.floor(Math.random() * connections.length);
      pulses.push({
        connIndex: connIdx,
        progress: 0,
        speed: 0.007 + Math.random() * 0.008,
      });
    }

    // Angles and time variables (extremely slow, relaxing movement)
    let angleX = 0;
    let angleY = 0;
    let time = 0;

    // IntersectionObserver to pause when offscreen
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.1 },
    );
    observer.observe(container);

    // Render loop
    function render() {
      if (!ctx) return;
      if (!isVisible) {
        animFrameId = requestAnimationFrame(render);
        return;
      }

      time += 1;

      // Smooth mouse / touch damping
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      const isDark = document.documentElement.classList.contains("dark");
      const rgb = isDark ? "255, 255, 255" : "15, 23, 42";

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // Dynamic responsive sphere radius based on current container size
      const baseRadiusRatio = isMobile ? 0.38 : 0.44;
      const sphereRadius = Math.min(width, height) * baseRadiusRatio;

      // Ultra slow rotation
      angleY += 0.0008;
      angleX += 0.0003;

      // Soft breathing scale (doubled amplitude for organic movement)
      const breathingScale = 1 + Math.sin(time * 0.008) * 0.035;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Project & update nodes
      const projectedNodes: {
        x2d: number;
        y2d: number;
        z3d: number;
        origNode: Node3D;
        scaleFactor: number;
      }[] = [];

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        // Compute 3D coordinates based on dynamic sphere radius
        const r = sphereRadius * node.rFactor;
        const floatOffset = Math.sin(time * 0.015 + node.phase) * 2;
        const bx = node.uX * r;
        const by = node.uY * r + floatOffset;
        const bz = node.uZ * r;

        // Rotation Y then X
        let x1 = bx * cosY - bz * sinY;
        const z1 = bx * sinY + bz * cosY;
        let y1 = by * cosX - z1 * sinX;
        let z2 = by * sinX + z1 * cosX;

        x1 *= breathingScale;
        y1 *= breathingScale;
        z2 *= breathingScale;

        const perspective = 700;
        const scaleFactor = perspective / (perspective + z2 + sphereRadius);
        const projX = centerX + x1 * scaleFactor;
        const projY = centerY + y1 * scaleFactor;

        // Magnetic & elastic attraction towards cursor / touch
        if (mouse.isHovered) {
          const dxMouse = mouse.x - projX;
          const dyMouse = mouse.y - projY;
          const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
          const maxInfluence = isMobile ? 160 : 220;

          if (distMouse < maxInfluence) {
            const normDist = 1 - distMouse / maxInfluence;
            const elasticOscillation = Math.sin(time * 0.05 + node.phase) * normDist * 6;
            const pullForce = normDist * (isMobile ? 12 : 18) + elasticOscillation;
            x1 += (dxMouse / distMouse) * pullForce;
            y1 += (dyMouse / distMouse) * pullForce;
          }
        }

        projectedNodes.push({
          x2d: centerX + x1 * scaleFactor,
          y2d: centerY + y1 * scaleFactor,
          z3d: z2,
          origNode: node,
          scaleFactor,
        });
      }

      // Draw Glass Sphere Rim - Ultra Minimalist & Ethereal
      const currentRadius = sphereRadius * breathingScale;
      ctx.save();

      // Ethereal radial glass gradient tint
      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius * 1.04, 0, Math.PI * 2);
      const glassGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        currentRadius * 0.85,
        centerX,
        centerY,
        currentRadius * 1.08,
      );
      glassGlow.addColorStop(0, `rgba(${rgb}, 0)`);
      glassGlow.addColorStop(0.85, `rgba(${rgb}, ${isDark ? 0.022 : 0.045})`);
      glassGlow.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = glassGlow;
      ctx.fill();

      // Outer glass ring (subtle refined highlight)
      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius * 1.02, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.032 : 0.085})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Inner subtle latitude line (soft glass reflection)
      const minorAxis = Math.abs(currentRadius * 0.28 * Math.cos(angleX));
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, currentRadius * 0.98, minorAxis, angleY * 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.016 : 0.05})`;
      ctx.lineWidth = 0.45;
      ctx.stroke();
      ctx.restore();

      // Decay node illumination
      for (let i = 0; i < nodeCount; i++) {
        nodeIllumination[i] *= 0.91;
      }

      // Draw Connections
      for (let idx = 0; idx < connections.length; idx++) {
        const conn = connections[idx];
        const p1 = projectedNodes[conn.i];
        const p2 = projectedNodes[conn.j];

        if (!p1 || !p2) continue;

        const dx = p1.x2d - p2.x2d;
        const dy = p1.y2d - p2.y2d;
        const dist2d = Math.sqrt(dx * dx + dy * dy);

        // Organic slow fade in/out wave for each connection
        const organicFade = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * conn.speed + conn.phase));

        const max2dDist = currentRadius * 0.95;
        if (dist2d < max2dDist && organicFade > 0.15) {
          const avgZ = (p1.z3d + p2.z3d) / 2;
          const zDepthNorm = (avgZ + sphereRadius) / (sphereRadius * 2); // 0 to 1
          const proximityAlpha = 1 - dist2d / max2dDist;
          const alpha = Math.max(
            0.045,
            Math.min(0.48, proximityAlpha * zDepthNorm * organicFade * 0.63),
          );

          ctx.beginPath();
          ctx.moveTo(p1.x2d, p1.y2d);
          ctx.lineTo(p2.x2d, p2.y2d);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isMobile ? 0.75 : 0.85;
          ctx.stroke();
        }
      }

      // Cursor / touch interaction: elastic interactive connection web
      if (mouse.isHovered) {
        let connCount = 0;
        const maxInteractiveDist = isMobile ? 140 : 180;
        const maxInteractiveConns = isMobile ? 3 : 5;

        for (let i = 0; i < projectedNodes.length; i++) {
          const p = projectedNodes[i];
          const dx = mouse.x - p.x2d;
          const dy = mouse.y - p.y2d;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxInteractiveDist && connCount < maxInteractiveConns) {
            const alpha = (1 - dist / maxInteractiveDist) * 0.45;
            ctx.beginPath();
            ctx.moveTo(p.x2d, p.y2d);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
            connCount++;
          }
        }

        // Crisp soft cursor / touch core dot
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, 0.7)`;
        ctx.fill();
      }

      // Light pulses
      if (Math.random() < (isMobile ? 0.015 : 0.02)) {
        spawnPulse();
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i];
        const conn = connections[pulse.connIndex];

        // Light pulses accelerate when near the cursor / touch
        let pulseSpeedMultiplier = 1.0;
        if (mouse.isHovered && conn) {
          const p1 = projectedNodes[conn.i];
          const p2 = projectedNodes[conn.j];
          if (p1 && p2) {
            const currentPx = p1.x2d + (p2.x2d - p1.x2d) * pulse.progress;
            const currentPy = p1.y2d + (p2.y2d - p1.y2d) * pulse.progress;
            const distMouse = Math.sqrt(
              (mouse.x - currentPx) * (mouse.x - currentPx) +
                (mouse.y - currentPy) * (mouse.y - currentPy),
            );
            if (distMouse < 200) {
              pulseSpeedMultiplier = 1.0 + (1.0 - distMouse / 200) * 2.2;
            }
          }
        }

        pulse.progress += pulse.speed * pulseSpeedMultiplier;

        if (pulse.progress >= 1) {
          if (conn) {
            nodeIllumination[conn.j] = 0.9;
          }
          pulses.splice(i, 1);
          continue;
        }

        if (conn) {
          if (pulse.progress < 0.12) {
            nodeIllumination[conn.i] = Math.max(nodeIllumination[conn.i], 0.7);
          }
          if (pulse.progress > 0.88) {
            nodeIllumination[conn.j] = Math.max(nodeIllumination[conn.j], 0.7);
          }

          const p1 = projectedNodes[conn.i];
          const p2 = projectedNodes[conn.j];

          if (p1 && p2) {
            const px = p1.x2d + (p2.x2d - p1.x2d) * pulse.progress;
            const py = p1.y2d + (p2.y2d - p1.y2d) * pulse.progress;

            const pulseAlpha = Math.sin(pulse.progress * Math.PI) * 0.88;

            // Soft pulse bead
            ctx.beginPath();
            ctx.arc(px, py, 2.0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${pulseAlpha.toFixed(3)})`;
            ctx.fill();

            // Pulse bloom
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${(pulseAlpha * 0.22).toFixed(3)})`;
            ctx.fill();
          }
        }
      }

      // Render Nodes
      for (let i = 0; i < projectedNodes.length; i++) {
        const p = projectedNodes[i];
        const zNorm = (p.z3d + sphereRadius) / (sphereRadius * 2); // 0 to 1
        const flash = nodeIllumination[i] || 0;
        const alpha = Math.min(1.0, Math.max(0.2, zNorm * 0.8 + 0.18) + flash * 0.4);
        const radius = Math.max(
          1.0,
          p.origNode.size * p.scaleFactor * (0.65 + zNorm * 0.45) + flash * 0.7,
        );

        // Soft glow halo
        const haloRadius = radius * (2.2 + flash * 1.4);
        const haloAlpha = (alpha * (0.2 + flash * 0.25)).toFixed(3);
        ctx.beginPath();
        ctx.arc(p.x2d, p.y2d, haloRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${haloAlpha})`;
        ctx.fill();

        // Core solid node
        ctx.beginPath();
        ctx.arc(p.x2d, p.y2d, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Ascending idea energy particles escaping from sphere towards top of screen
      if (
        Math.random() < (isMobile ? 0.035 : 0.055) &&
        ascendingParticles.length < maxAscending &&
        projectedNodes.length > 0
      ) {
        const emitterPool = [];
        for (let idx = 0; idx < projectedNodes.length; idx++) {
          if (idx % 2 === 0 || projectedNodes[idx].y2d < centerY + sphereRadius * 0.2) {
            emitterPool.push(idx);
          }
        }
        const chosenIdx =
          emitterPool.length > 0
            ? emitterPool[Math.floor(Math.random() * emitterPool.length)]
            : Math.floor(Math.random() * projectedNodes.length);

        const nodeP = projectedNodes[chosenIdx];
        if (nodeP) {
          nodeIllumination[chosenIdx] = Math.max(nodeIllumination[chosenIdx], 0.9);
          ascendingParticles.push({
            nodeIndex: chosenIdx,
            startX: nodeP.x2d,
            startY: nodeP.y2d,
            currentX: nodeP.x2d,
            currentY: nodeP.y2d,
            vx: (Math.random() - 0.5) * 0.65,
            vy: -(0.65 + Math.random() * 0.55),
            swayFreq: 0.012 + Math.random() * 0.018,
            swayAmp: 0.25 + Math.random() * 0.35,
            phase: Math.random() * Math.PI * 2,
            life: 0,
            lifeSpeed: 0.0045 + Math.random() * 0.003,
            baseSize: 1.2 + Math.random() * 0.5,
            peakAlpha: 0.6 + Math.random() * 0.25,
          });
        }
      }

      for (let i = ascendingParticles.length - 1; i >= 0; i--) {
        const ap = ascendingParticles[i];
        ap.life += ap.lifeSpeed;

        if (ap.life >= 1 || ap.currentY < 18) {
          ascendingParticles.splice(i, 1);
          continue;
        }

        ap.currentY += ap.vy;
        ap.currentX += ap.vx + Math.sin(time * ap.swayFreq + ap.phase) * ap.swayAmp;

        let alpha = 0;
        if (ap.life < 0.15) {
          alpha = (ap.life / 0.15) * ap.peakAlpha;
        } else {
          alpha = ((1 - ap.life) / 0.85) * ap.peakAlpha;
        }

        const currentRadius = Math.max(0.4, ap.baseSize * (1 - ap.life * 0.55));

        // Particle core
        ctx.beginPath();
        ctx.arc(ap.currentX, ap.currentY, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();

        // Soft aura bloom
        ctx.beginPath();
        ctx.arc(ap.currentX, ap.currentY, currentRadius * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.25).toFixed(3)})`;
        ctx.fill();
      }

      ctx.restore();
      animFrameId = requestAnimationFrame(render);
    }

    animFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener("resize", resize);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      container.removeEventListener("touchstart", handleTouchMove);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
      container.removeEventListener("touchcancel", handleTouchEnd);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[380px] sm:h-[540px] md:h-[660px] flex items-center justify-center bg-transparent overflow-hidden select-none pointer-events-auto touch-pan-y"
      style={{ background: "transparent" }}
    >
      <canvas ref={canvasRef} className="block w-full h-full bg-transparent cursor-crosshair" />
    </div>
  );
}
