export interface StoryPoint {
  x: number;
  y: number;
}

export interface AutomationModuleSpec {
  id: string;
  x: number;
  y: number;
  anchorX: number;
  anchorY: number;
  curvePath: string;
  pulseDelaySec: number;
}

export interface SectorNodeSpec {
  id: string;
  x: number;
  y: number;
  curvePath: string;
  pulseDelaySec: number;
}

export const HERO_STORY_VIEWBOX = {
  width: 720,
  height: 450,
  centerX: 360,
  centerY: 225,
} as const;

export const HERO_STORY_DURATION_SEC = 30;

export const HERO_NARRATION_SCRIPT =
  "¿Tu negocio todavía pierde horas en tareas manuales? Registrar, ordenar, calcular... ese tiempo podría ser tuyo.\n\nEn Hi COWORKER automatizamos procesos y creamos soluciones digitales adaptadas a tu negocio, sea cual sea tu rubro.\n\nTrabaja con más eficiencia y recupera tiempo para lo que más importa: disfrutar con tu familia.\n\nHi COWORKER. Tecnología que te devuelve el tiempo.";

export const HERO_NARRATION_CLOSING_PHRASE = "Tecnología que te devuelve el tiempo";

export const HERO_STORY_PHASES = [
  { id: "problem", startSec: 0, endSec: 7.8 },
  { id: "solution", startSec: 7.8, endSec: 13.8 },
  { id: "benefit", startSec: 13.8, endSec: 19.8 },
  { id: "emotion", startSec: 19.8, endSec: 25.8 },
  { id: "closing", startSec: 25.8, endSec: 30 },
] as const;

const MODULE_ANCHORS = [
  { id: "whatsapp-sales", x: 150, y: 116, anchorX: 226, anchorY: 138, pulseDelaySec: 0 },
  { id: "electronic-invoicing", x: 570, y: 116, anchorX: 494, anchorY: 138, pulseDelaySec: 0.45 },
  { id: "inventory-control", x: 150, y: 334, anchorX: 226, anchorY: 312, pulseDelaySec: 0.9 },
  { id: "financial-growth", x: 570, y: 334, anchorX: 494, anchorY: 312, pulseDelaySec: 1.35 },
] as const;

const SECTOR_POSITIONS = [
  { id: "retail", x: 136, y: 262, pulseDelaySec: 0 },
  { id: "gastronomy", x: 285, y: 262, pulseDelaySec: 0.35 },
  { id: "services", x: 435, y: 262, pulseDelaySec: 0.7 },
  { id: "logistics", x: 584, y: 262, pulseDelaySec: 1.05 },
] as const;

export function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

export function buildModuleCurvePath(center: StoryPoint, anchor: StoryPoint): string {
  const dx = anchor.x - center.x;
  const ctrl1X = roundCoord(center.x + dx * 0.48);
  const ctrl1Y = center.y;
  const ctrl2X = roundCoord(center.x + dx * 0.52);
  const ctrl2Y = anchor.y;
  return `M ${center.x} ${center.y} C ${ctrl1X} ${ctrl1Y}, ${ctrl2X} ${ctrl2Y}, ${anchor.x} ${anchor.y}`;
}

export function getAutomationModules(): AutomationModuleSpec[] {
  const center: StoryPoint = {
    x: HERO_STORY_VIEWBOX.centerX,
    y: HERO_STORY_VIEWBOX.centerY,
  };

  return MODULE_ANCHORS.map((mod) => ({
    id: mod.id,
    x: mod.x,
    y: mod.y,
    anchorX: mod.anchorX,
    anchorY: mod.anchorY,
    curvePath: buildModuleCurvePath(center, { x: mod.anchorX, y: mod.anchorY }),
    pulseDelaySec: mod.pulseDelaySec,
  }));
}

export function getSectorNodes(): SectorNodeSpec[] {
  const hub: StoryPoint = { x: 360, y: 126 };

  return SECTOR_POSITIONS.map((sector) => {
    const targetY = sector.y - 46;
    const ctrl1Y = roundCoord(hub.y + (targetY - hub.y) * 0.55);
    const ctrl2Y = roundCoord(hub.y + (targetY - hub.y) * 0.55);
    return {
      id: sector.id,
      x: sector.x,
      y: sector.y,
      curvePath: `M ${hub.x} ${hub.y} C ${hub.x} ${ctrl1Y}, ${sector.x} ${ctrl2Y}, ${sector.x} ${targetY}`,
      pulseDelaySec: sector.pulseDelaySec,
    };
  });
}

export function getLogoTranslatePercent(
  target: StoryPoint,
  logoWidthFraction = 0.155,
): { txPercent: number; tyPercent: number } {
  const logoPxInViewBox = HERO_STORY_VIEWBOX.width * logoWidthFraction;
  const dx = target.x - HERO_STORY_VIEWBOX.centerX;
  const dy = target.y - HERO_STORY_VIEWBOX.centerY;

  return {
    txPercent: roundCoord((dx / logoPxInViewBox) * 100),
    tyPercent: roundCoord((dy / logoPxInViewBox) * 100),
  };
}

/**
 * Maps normalized audiovisual progress [0, 1] to the active narrative phase id.
 */
export function getPhaseForProgress(progress: number): (typeof HERO_STORY_PHASES)[number]["id"] {
  const clamped = Math.max(0, Math.min(0.9999, progress));
  const sec = clamped * HERO_STORY_DURATION_SEC;
  const found = HERO_STORY_PHASES.find((p) => sec >= p.startSec && sec < p.endSec);
  return found ? found.id : "closing";
}
