import test from "node:test";
import assert from "node:assert/strict";
import { ensureWavBuffer } from "./audioWav.ts";
import { parseByteRange } from "./byteRange.ts";
import {
  HERO_NARRATION_CLOSING_PHRASE,
  HERO_NARRATION_SCRIPT,
  HERO_STORY_DURATION_SEC,
  HERO_STORY_PHASES,
  HERO_STORY_VIEWBOX,
  getAutomationModules,
  getLogoTranslatePercent,
  getPhaseForProgress,
  getSectorNodes,
} from "./heroStoryGeometry.ts";

test("hero story timeline spans 30s across 5 contiguous scenes", () => {
  assert.equal(HERO_STORY_DURATION_SEC, 30);
  assert.equal(HERO_STORY_PHASES.length, 5);
  assert.equal(HERO_STORY_PHASES[0].startSec, 0);
  for (let i = 1; i < HERO_STORY_PHASES.length; i++) {
    assert.equal(HERO_STORY_PHASES[i - 1].endSec, HERO_STORY_PHASES[i].startSec);
  }
  assert.equal(HERO_STORY_PHASES[4].endSec, HERO_STORY_DURATION_SEC);
});

test("exact narration script and closing phrase match specification", () => {
  assert.ok(HERO_NARRATION_SCRIPT.includes("¿Tu negocio todavía pierde horas en tareas manuales?"));
  assert.ok(HERO_NARRATION_SCRIPT.includes("sea cual sea tu rubro"));
  assert.ok(HERO_NARRATION_SCRIPT.includes("disfrutar con tu familia"));
  assert.ok(HERO_NARRATION_SCRIPT.includes(HERO_NARRATION_CLOSING_PHRASE));
});

test("automation modules and sector nodes stay within viewBox bounds", () => {
  const modules = getAutomationModules();
  assert.equal(modules.length, 4);
  for (const mod of modules) {
    assert.ok(mod.x >= 100 && mod.x <= HERO_STORY_VIEWBOX.width - 100);
    assert.ok(mod.y >= 80 && mod.y <= HERO_STORY_VIEWBOX.height - 80);
  }

  const sectors = getSectorNodes();
  assert.equal(sectors.length, 4);
  for (const sector of sectors) {
    assert.ok(sector.x >= 90 && sector.x <= HERO_STORY_VIEWBOX.width - 90);
    assert.ok(sector.curvePath.startsWith("M 360 126 C "));
  }
});

test("logo choreography coordinates and progress phase resolver work accurately", () => {
  assert.deepEqual(getLogoTranslatePercent({ x: 360, y: 225 }), { txPercent: 0, tyPercent: 0 });
  const multiSectorHub = getLogoTranslatePercent({ x: 360, y: 106 });
  assert.equal(multiSectorHub.txPercent, 0);
  assert.ok(multiSectorHub.tyPercent < -100);

  assert.equal(getPhaseForProgress(0.05), "problem");
  assert.equal(getPhaseForProgress(0.3), "solution");
  assert.equal(getPhaseForProgress(0.55), "benefit");
  assert.equal(getPhaseForProgress(0.78), "emotion");
  assert.equal(getPhaseForProgress(0.95), "closing");
});

test("parseByteRange handles standard, open-ended, suffix, and invalid headers", () => {
  assert.equal(parseByteRange(null, 1000), null);
  assert.deepEqual(parseByteRange("bytes=0-499", 1000), { start: 0, end: 499 });
  assert.deepEqual(parseByteRange("bytes=250-", 1000), { start: 250, end: 999 });
  assert.deepEqual(parseByteRange("bytes=-200", 1000), { start: 800, end: 999 });
  assert.equal(parseByteRange("bytes=1200-1500", 1000), "unsatisfiable");
  assert.equal(parseByteRange("bytes=500-100", 1000), "unsatisfiable");
});

test("ensureWavBuffer passes valid RIFF WAV through and wraps raw L16 PCM cleanly", () => {
  const existingWav = Buffer.from("RIFF\x24\x00\x00\x00WAVEfmt ", "binary");
  assert.equal(ensureWavBuffer(existingWav, "audio/wav"), existingWav);

  const rawPcm = Buffer.alloc(4800);
  const wrapped = ensureWavBuffer(rawPcm, "audio/l16;rate=24000");
  assert.equal(wrapped.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(wrapped.subarray(8, 12).toString("ascii"), "WAVE");
  assert.equal(wrapped.readUInt32LE(24), 24000);
  assert.equal(wrapped.readUInt32LE(40), rawPcm.length);
  assert.equal(wrapped.length, 44 + rawPcm.length);
});
