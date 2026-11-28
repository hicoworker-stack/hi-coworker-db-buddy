import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { Loader2, Pause, Play, RotateCcw } from "lucide-react";
import {
  HERO_NARRATION_CLOSING_PHRASE,
  HERO_STORY_DURATION_SEC,
  getAutomationModules,
  getLogoTranslatePercent,
  getPhaseForProgress,
  getSectorNodes,
} from "@/lib/heroStoryGeometry";

const AUTOMATION_MODULES = getAutomationModules();
const SECTOR_NODES = getSectorNodes();
const PARKED_LOGO = getLogoTranslatePercent({ x: 156, y: 118 });
const HERO_TIMELINE_MS = HERO_STORY_DURATION_SEC * 1000;

const TIMELINE_SYNC_ANIMATIONS = new Set([
  "hero-act-problem",
  "hero-act-solution",
  "hero-act-benefit",
  "hero-act-emotion",
  "hero-act-closing",
  "hero-logo-choreography",
  "hero-morph-stream",
  "hero-clock-minute",
  "hero-clock-hour",
  "hero-benefit-wave",
  "hero-growth-draw",
]);

type NarrationStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

interface MorphFragment {
  id: string;
  startX: number;
  startY: number;
  chaosRot: string;
  midX: string;
  midY: string;
  endX: string;
  endY: string;
  delay: string;
}

const MORPH_FRAGMENTS: MorphFragment[] = [
  {
    id: "frag-1",
    startX: 382,
    startY: 298,
    chaosRot: "-14deg",
    midX: "-8px",
    midY: "-44px",
    endX: "-22px",
    endY: "-73px",
    delay: "0s",
  },
  {
    id: "frag-2",
    startX: 414,
    startY: 274,
    chaosRot: "10deg",
    midX: "-24px",
    midY: "-30px",
    endX: "-54px",
    endY: "-49px",
    delay: "0.09s",
  },
  {
    id: "frag-3",
    startX: 462,
    startY: 266,
    chaosRot: "-9deg",
    midX: "-48px",
    midY: "-26px",
    endX: "-102px",
    endY: "-41px",
    delay: "0.18s",
  },
  {
    id: "frag-4",
    startX: 526,
    startY: 296,
    chaosRot: "15deg",
    midX: "-82px",
    midY: "-42px",
    endX: "-166px",
    endY: "-71px",
    delay: "0.05s",
  },
  {
    id: "frag-5",
    startX: 558,
    startY: 312,
    chaosRot: "-11deg",
    midX: "-96px",
    midY: "-50px",
    endX: "-198px",
    endY: "-87px",
    delay: "0.14s",
  },
  {
    id: "frag-6",
    startX: 312,
    startY: 292,
    chaosRot: "8deg",
    midX: "22px",
    midY: "-38px",
    endX: "48px",
    endY: "-67px",
    delay: "0.22s",
  },
];

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function DetailedModuleArt({ id }: { id: string }) {
  switch (id) {
    case "whatsapp-sales":
      return (
        <g>
          <rect
            x="-66"
            y="-44"
            width="132"
            height="88"
            rx="12"
            fill="var(--background)"
            fillOpacity="0.45"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <rect
            x="-52"
            y="-30"
            width="58"
            height="14"
            rx="5"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <line
            x1="-44"
            y1="-23"
            x2="-8"
            y2="-23"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect
            x="-12"
            y="-10"
            width="64"
            height="14"
            rx="5"
            fill="#f59e0b"
            fillOpacity="0.14"
            stroke="#f59e0b"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <line
            x1="-4"
            y1="-3"
            x2="38"
            y2="-3"
            stroke="#f59e0b"
            strokeOpacity="0.85"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect
            x="-52"
            y="12"
            width="104"
            height="20"
            rx="5"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="1"
          />
          <line
            x1="-43"
            y1="19"
            x2="10"
            y2="19"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="-43"
            y1="25"
            x2="-8"
            y2="25"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="38" cy="22" r="6" fill="#f59e0b" fillOpacity="0.2" />
          <path
            d="M 35 22 L 37.2 24.2 L 41.2 19.8"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case "electronic-invoicing":
      return (
        <g>
          <rect
            x="-66"
            y="-44"
            width="132"
            height="88"
            rx="12"
            fill="var(--background)"
            fillOpacity="0.45"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <path
            d="M -44 -31 H 12 V 31 L 4 27 L -4 31 L -12 27 L -20 31 L -28 27 L -36 31 L -44 27 Z"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="-35" y="-22" width="16" height="5" rx="2" fill="#f59e0b" fillOpacity="0.7" />
          <line
            x1="-35"
            y1="-10"
            x2="3"
            y2="-10"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="-35"
            y1="-2"
            x2="-4"
            y2="-2"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="-35"
            y1="6"
            x2="2"
            y2="6"
            stroke="currentColor"
            strokeOpacity="0.25"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="-35"
            y1="15"
            x2="3"
            y2="15"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M 36 -18 L 50 -12 V 2 C 50 12 43 19 36 22 C 29 19 22 12 22 2 V -12 Z"
            fill="#f59e0b"
            fillOpacity="0.14"
            stroke="#f59e0b"
            strokeOpacity="0.75"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M 30.5 2 L 34.5 6 L 42 -2.5"
            stroke="#f59e0b"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case "inventory-control":
      return (
        <g>
          <rect
            x="-66"
            y="-44"
            width="132"
            height="88"
            rx="12"
            fill="var(--background)"
            fillOpacity="0.45"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <g transform="translate(-34 -6)">
            <path
              d="M 0 -13 L 12 -6.5 V 6.5 L 0 13 L -12 6.5 V -6.5 Z"
              fill="currentColor"
              fillOpacity="0.06"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M -12 -6.5 L 0 0 L 12 -6.5 M 0 0 V 13"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1.1"
            />
          </g>
          <g transform="translate(-6 8)">
            <path
              d="M 0 -13 L 12 -6.5 V 6.5 L 0 13 L -12 6.5 V -6.5 Z"
              fill="#f59e0b"
              fillOpacity="0.12"
              stroke="#f59e0b"
              strokeOpacity="0.75"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M -12 -6.5 L 0 0 L 12 -6.5 M 0 0 V 13"
              stroke="#f59e0b"
              strokeOpacity="0.6"
              strokeWidth="1.1"
            />
          </g>
          <line
            x1="-50"
            y1="26"
            x2="12"
            y2="26"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <rect
            x="24"
            y="-26"
            width="7"
            height="28"
            rx="3"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <rect x="24" y="-14" width="7" height="16" rx="3" fill="currentColor" fillOpacity="0.5" />
          <rect
            x="36"
            y="-26"
            width="7"
            height="28"
            rx="3"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <rect x="36" y="-22" width="7" height="24" rx="3" fill="#f59e0b" fillOpacity="0.85" />
          <path
            d="M 27 16 A 8.5 8.5 0 0 1 42 13 M 43 21 A 8.5 8.5 0 0 1 28 24"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <polyline
            points="39 11 42.5 13.5 40 16.5"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    default:
      return (
        <g>
          <rect
            x="-66"
            y="-44"
            width="132"
            height="88"
            rx="12"
            fill="var(--background)"
            fillOpacity="0.45"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
          <rect
            x="-52"
            y="-26"
            width="42"
            height="46"
            rx="6"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.15"
          />
          <line
            x1="-52"
            y1="-14"
            x2="-10"
            y2="-14"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.1"
          />
          <circle cx="-41" cy="-3" r="3" fill="currentColor" fillOpacity="0.3" />
          <circle cx="-31" cy="-3" r="3" fill="#f59e0b" fillOpacity="0.85" />
          <circle cx="-21" cy="-3" r="3" fill="currentColor" fillOpacity="0.3" />
          <circle cx="-41" cy="9" r="3" fill="currentColor" fillOpacity="0.3" />
          <circle cx="-31" cy="9" r="3" fill="currentColor" fillOpacity="0.3" />
          <circle cx="-21" cy="9" r="3" fill="#f59e0b" fillOpacity="0.85" />

          <rect x="2" y="10" width="8" height="14" rx="2" fill="currentColor" fillOpacity="0.2" />
          <rect x="14" y="2" width="8" height="22" rx="2" fill="currentColor" fillOpacity="0.32" />
          <rect x="26" y="-6" width="8" height="30" rx="2" fill="currentColor" fillOpacity="0.48" />
          <rect x="38" y="-16" width="8" height="40" rx="2" fill="#f59e0b" fillOpacity="0.88" />
          <path
            d="M 4 -8 C 18 -11 30 -20 44 -28"
            stroke="#f59e0b"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="44" cy="-28" r="2.6" fill="#f59e0b" />
        </g>
      );
  }
}

function SectorNodeArt({ id }: { id: string }) {
  return (
    <g>
      <rect
        x="-60"
        y="-46"
        width="120"
        height="92"
        rx="14"
        fill="var(--background)"
        fillOpacity="0.48"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.2"
      />
      {/* Top verified autopilot pulse badge */}
      <circle cx="42" cy="-30" r="6.5" fill="#f59e0b" fillOpacity="0.18" />
      <path
        d="M 39.2 -30 L 41.2 -28 L 45 -32"
        stroke="#f59e0b"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {id === "retail" && (
        <g>
          {/* Minimalist Retail Storefront & Automated POS */}
          <path
            d="M -34 -12 L -28 -26 H 16 L 22 -12 Z"
            fill="#f59e0b"
            fillOpacity="0.14"
            stroke="#f59e0b"
            strokeOpacity="0.72"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect
            x="-30"
            y="-12"
            width="48"
            height="34"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeOpacity="0.42"
            strokeWidth="1.2"
          />
          {/* Display window & doorway */}
          <rect
            x="-22"
            y="-4"
            width="18"
            height="14"
            rx="2"
            fill="currentColor"
            fillOpacity="0.08"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
          <rect
            x="2"
            y="-2"
            width="10"
            height="24"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.12"
          />
          {/* POS receipt strip */}
          <line
            x1="-36"
            y1="22"
            x2="26"
            y2="22"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="-22"
            y1="32"
            x2="22"
            y2="32"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {id === "gastronomy" && (
        <g>
          {/* Minimalist Gastronomy Cloche & Smart Kitchen Flow */}
          <path
            d="M -12 -22 Q -9 -28 -12 -33 M 0 -24 Q 3 -30 0 -35"
            stroke="#f59e0b"
            strokeOpacity="0.72"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="-4" cy="-14" r="3" fill="#f59e0b" fillOpacity="0.78" />
          <path
            d="M -30 12 A 26 24 0 0 1 22 12 Z"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeOpacity="0.52"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M -36 16 H 28"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Subtle automated order progress dots */}
          <line
            x1="-24"
            y1="28"
            x2="4"
            y2="28"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="15" cy="28" r="2.2" fill="#f59e0b" fillOpacity="0.85" />
          <circle cx="24" cy="28" r="2.2" fill="#f59e0b" fillOpacity="0.45" />
        </g>
      )}

      {id === "services" && (
        <g>
          {/* Minimalist Services / Studio Scheduling & Briefcase */}
          <rect
            x="-32"
            y="-18"
            width="54"
            height="38"
            rx="6"
            fill="currentColor"
            fillOpacity="0.04"
            stroke="currentColor"
            strokeOpacity="0.42"
            strokeWidth="1.2"
          />
          <path
            d="M -14 -18 V -24 Q -14 -26 -11 -26 H 1 Q 4 -26 4 -24 V -18"
            stroke="currentColor"
            strokeOpacity="0.42"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="-32"
            y1="-6"
            x2="22"
            y2="-6"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.1"
          />
          {/* Automated appointment slots */}
          <rect x="-23" y="2" width="16" height="5" rx="2.5" fill="#f59e0b" fillOpacity="0.78" />
          <rect
            x="-1"
            y="2"
            width="14"
            height="5"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.26"
          />
          <rect
            x="-23"
            y="10"
            width="10"
            height="5"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.24"
          />
          <rect x="-8" y="10" width="21" height="5" rx="2.5" fill="#f59e0b" fillOpacity="0.55" />
          <line
            x1="-22"
            y1="30"
            x2="16"
            y2="30"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {id === "logistics" && (
        <g>
          {/* Minimalist Logistics / Warehouse & Delivery Sync */}
          <rect
            x="-36"
            y="-14"
            width="36"
            height="24"
            rx="3.5"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
          <path
            d="M 0 -6 H 15 L 24 3 V 10 H 0 Z"
            fill="#f59e0b"
            fillOpacity="0.14"
            stroke="#f59e0b"
            strokeOpacity="0.72"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle
            cx="-20"
            cy="14"
            r="5"
            fill="var(--background)"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          <circle
            cx="13"
            cy="14"
            r="5"
            fill="var(--background)"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          {/* Clean route line */}
          <path
            d="M -30 29 C -14 29 -4 23 12 29 H 26"
            stroke="#f59e0b"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="26" cy="29" r="2.2" fill="#f59e0b" />
        </g>
      )}
    </g>
  );
}

export function AutomationFlowDiagram() {
  const prefersReducedMotion = useReducedMotion();
  const prefersReducedMotionRef = useRef(prefersReducedMotion);
  prefersReducedMotionRef.current = prefersReducedMotion;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const decodedBufferRef = useRef<AudioBuffer | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const startedAtCtxTimeRef = useRef(0);
  const pausedOffsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const isUnmountedRef = useRef(false);

  const [status, setStatus] = useState<NarrationStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState<number>(HERO_STORY_DURATION_SEC);

  const syncAnimationsToAudio = useCallback(
    (
      mode: "sync" | "cueStart" | "pause" | "resumeAmbient",
      currentSec = 0,
      totalSec = HERO_STORY_DURATION_SEC,
      forceReset = false,
    ) => {
      const stage = stageRef.current;
      if (!stage || typeof stage.getAnimations !== "function") return;

      const animations = stage.getAnimations({ subtree: true });
      const realDuration =
        Number.isFinite(totalSec) && totalSec > 0 ? totalSec : HERO_STORY_DURATION_SEC;

      for (const anim of animations) {
        const animName =
          "animationName" in anim ? String((anim as CSSAnimation).animationName) : "";
        if (!animName.startsWith("hero-")) continue;

        if (mode === "cueStart") {
          anim.pause();
          anim.playbackRate = 1;
          anim.currentTime = 0;
          continue;
        }

        if (mode === "resumeAmbient") {
          anim.playbackRate = 1;
          if (anim.playState === "paused") {
            anim.play();
          }
          continue;
        }

        if (mode === "pause") {
          if (anim.playState === "running") {
            anim.pause();
          }
          continue;
        }

        if (TIMELINE_SYNC_ANIMATIONS.has(animName)) {
          const targetRate = HERO_STORY_DURATION_SEC / realDuration;
          const progress = Math.max(0, Math.min(0.999, currentSec / realDuration));
          const targetMs = progress * HERO_TIMELINE_MS;

          if (forceReset) {
            anim.pause();
            anim.playbackRate = targetRate;
            anim.currentTime = targetMs;
            anim.play();
            continue;
          }

          if (Math.abs(anim.playbackRate - targetRate) > 0.01) {
            anim.playbackRate = targetRate;
          }
          const rawMs = typeof anim.currentTime === "number" ? anim.currentTime : 0;
          const wrappedMs = ((rawMs % HERO_TIMELINE_MS) + HERO_TIMELINE_MS) % HERO_TIMELINE_MS;
          if (rawMs > HERO_TIMELINE_MS || Math.abs(wrappedMs - targetMs) > 80) {
            anim.currentTime = targetMs;
          }
        } else if (forceReset) {
          anim.pause();
          anim.playbackRate = 1;
          anim.currentTime = 0;
          anim.play();
          continue;
        }

        if (anim.playState === "paused") {
          anim.play();
        }
      }
    },
    [],
  );

  const stopActiveWebAudioSource = useCallback(() => {
    const src = activeSourceRef.current;
    if (!src) return;
    activeSourceRef.current = null;
    src.onended = null;
    try {
      src.stop();
    } catch {
      // Ignore already-stopped source
    }
    try {
      src.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }, []);

  const getOrCreateAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      return audioCtxRef.current;
    }
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    audioCtxRef.current = ctx;
    return ctx;
  }, []);

  const playWebAudioFromOffset = useCallback(
    (ctx: AudioContext, buffer: AudioBuffer, offsetSec: number) => {
      stopActiveWebAudioSource();

      const clampedOffset = Math.max(0, Math.min(offsetSec, Math.max(0, buffer.duration - 0.05)));
      const isStartFromBeginning = clampedOffset <= 0.001;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      source.onended = () => {
        if (activeSourceRef.current !== source || isUnmountedRef.current) return;
        activeSourceRef.current = null;
        pausedOffsetRef.current = buffer.duration;
        setStatus("ended");
        setCurrentTimeSec(buffer.duration);
        if (!prefersReducedMotionRef.current) {
          syncAnimationsToAudio("resumeAmbient", buffer.duration, buffer.duration);
        }
      };

      activeSourceRef.current = source;
      startedAtCtxTimeRef.current = ctx.currentTime - clampedOffset;
      pausedOffsetRef.current = clampedOffset;
      setDurationSec(buffer.duration);
      setCurrentTimeSec(clampedOffset);
      setStatus("playing");

      if (!prefersReducedMotionRef.current) {
        syncAnimationsToAudio("sync", clampedOffset, buffer.duration, isStartFromBeginning);
      }

      source.start(0, clampedOffset);
    },
    [stopActiveWebAudioSource, syncAnimationsToAudio],
  );

  useEffect(() => {
    if (status !== "playing") {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let active = true;
    const tick = () => {
      if (!active) return;

      const ctx = audioCtxRef.current;
      const webBuffer = decodedBufferRef.current;
      if (ctx && webBuffer && activeSourceRef.current) {
        const elapsed = Math.max(
          0,
          Math.min(webBuffer.duration, ctx.currentTime - startedAtCtxTimeRef.current),
        );
        setCurrentTimeSec(elapsed);
        if (!prefersReducedMotion) {
          syncAnimationsToAudio("sync", elapsed, webBuffer.duration);
        }
      } else {
        const audio = audioRef.current;
        if (audio && !audio.paused) {
          const total =
            Number.isFinite(audio.duration) && audio.duration > 0
              ? audio.duration
              : HERO_STORY_DURATION_SEC;
          setCurrentTimeSec(audio.currentTime);
          setDurationSec(total);
          if (!prefersReducedMotion) {
            syncAnimationsToAudio("sync", audio.currentTime, total);
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      active = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [prefersReducedMotion, status, syncAnimationsToAudio]);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      stopActiveWebAudioSource();
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [stopActiveWebAudioSource]);

  const fetchNarrationBytes = useCallback(async (): Promise<ArrayBuffer> => {
    const res = await fetch("/api/hero-narration");
    if (!res.ok) {
      let message = "La narración de voz no está disponible en este momento.";
      try {
        const body = (await res.json()) as { error?: string; code?: string };
        if (body?.code !== "MISSING_API_KEY" && body?.error) {
          message = body.error;
        }
      } catch {
        // Ignore non-JSON error body
      }
      throw new Error(message);
    }
    return res.arrayBuffer();
  }, []);

  const loadHtmlAudioFallback = useCallback(
    async (bytes: ArrayBuffer) => {
      const audio = audioRef.current;
      if (!audio) {
        throw new Error("Reproductor de audio no disponible.");
      }

      if (!objectUrlRef.current) {
        const blob = new Blob([bytes], { type: "audio/wav" });
        objectUrlRef.current = URL.createObjectURL(blob);
        audio.src = objectUrlRef.current;

        await new Promise<void>((resolve, reject) => {
          const onLoaded = () => {
            cleanup();
            resolve();
          };
          const onError = () => {
            cleanup();
            reject(new Error("El navegador no pudo decodificar el audio de narración."));
          };
          const cleanup = () => {
            audio.removeEventListener("loadedmetadata", onLoaded);
            audio.removeEventListener("error", onError);
          };
          audio.addEventListener("loadedmetadata", onLoaded);
          audio.addEventListener("error", onError);
          audio.load();
        });
      }

      const total =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : HERO_STORY_DURATION_SEC;
      setDurationSec(total);
      audio.currentTime = 0;
      setCurrentTimeSec(0);
      await audio.play();
      setStatus("playing");
      if (!prefersReducedMotionRef.current) {
        syncAnimationsToAudio("sync", 0, total, true);
      }
    },
    [syncAnimationsToAudio],
  );

  const handleToggleNarration = useCallback(async () => {
    if (status === "loading") return;
    setErrorMessage(null);

    // Unlock Web Audio synchronously within user click gesture (critical for iOS Safari / mobile)
    const ctx = getOrCreateAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    try {
      const webBuffer = decodedBufferRef.current;

      if (status === "playing") {
        if (ctx && webBuffer && activeSourceRef.current) {
          const elapsed = Math.max(
            0,
            Math.min(webBuffer.duration, ctx.currentTime - startedAtCtxTimeRef.current),
          );
          pausedOffsetRef.current = elapsed;
          stopActiveWebAudioSource();
          setCurrentTimeSec(elapsed);
          setStatus("paused");
          if (!prefersReducedMotion) {
            syncAnimationsToAudio("pause", elapsed, webBuffer.duration);
          }
          return;
        }

        const audio = audioRef.current;
        if (audio) {
          audio.pause();
          setStatus("paused");
          if (!prefersReducedMotion) {
            syncAnimationsToAudio("pause", audio.currentTime, audio.duration);
          }
        }
        return;
      }

      if (status === "paused") {
        if (ctx && webBuffer) {
          if (ctx.state === "suspended") {
            await ctx.resume();
          }
          playWebAudioFromOffset(ctx, webBuffer, pausedOffsetRef.current);
          return;
        }

        const audio = audioRef.current;
        if (audio) {
          await audio.play();
          setStatus("playing");
          if (!prefersReducedMotion) {
            syncAnimationsToAudio("sync", audio.currentTime, audio.duration);
          }
          return;
        }
      }

      // Starting from beginning (initial play or replay): immediately cue Scene 1 (t=0)
      pausedOffsetRef.current = 0;
      setCurrentTimeSec(0);
      if (!prefersReducedMotion) {
        syncAnimationsToAudio("cueStart");
      }

      // Replay from start if already decoded in memory
      if (ctx && webBuffer) {
        if (ctx.state === "suspended") {
          await ctx.resume();
        }
        playWebAudioFromOffset(ctx, webBuffer, 0);
        return;
      }

      if (objectUrlRef.current && audioRef.current) {
        const audio = audioRef.current;
        const total =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : HERO_STORY_DURATION_SEC;
        audio.currentTime = 0;
        setCurrentTimeSec(0);
        await audio.play();
        setStatus("playing");
        if (!prefersReducedMotion) {
          syncAnimationsToAudio("sync", 0, total, true);
        }
        return;
      }

      // Cold fetch from server TTS endpoint
      setStatus("loading");
      const bytes = await fetchNarrationBytes();
      if (isUnmountedRef.current) return;

      if (ctx) {
        try {
          if (ctx.state === "suspended") {
            await ctx.resume();
          }
          const decoded = await ctx.decodeAudioData(bytes.slice(0));
          if (isUnmountedRef.current) return;
          decodedBufferRef.current = decoded;
          playWebAudioFromOffset(ctx, decoded, 0);
          return;
        } catch {
          // Fall back cleanly to HTMLAudioElement if Web Audio decoding rejects
        }
      }

      await loadHtmlAudioFallback(bytes);
    } catch (err) {
      if (isUnmountedRef.current) return;
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "No se pudo reproducir la narración.");
      if (!prefersReducedMotion) {
        syncAnimationsToAudio("resumeAmbient");
      }
    }
  }, [
    fetchNarrationBytes,
    getOrCreateAudioContext,
    loadHtmlAudioFallback,
    playWebAudioFromOffset,
    prefersReducedMotion,
    status,
    stopActiveWebAudioSource,
    syncAnimationsToAudio,
  ]);

  const handleAudioEnded = useCallback(() => {
    setStatus("ended");
    setCurrentTimeSec(durationSec);
    if (!prefersReducedMotion) {
      syncAnimationsToAudio("resumeAmbient", durationSec, durationSec);
    }
  }, [durationSec, prefersReducedMotion, syncAnimationsToAudio]);

  const audioProgress =
    durationSec > 0 ? Math.max(0, Math.min(1, currentTimeSec / durationSec)) : 0;
  const activeReducedPhase =
    status === "loading" || status === "playing" || status === "paused"
      ? getPhaseForProgress(audioProgress)
      : "emotion";

  const reducedLogoConfig =
    activeReducedPhase === "closing"
      ? { target: { x: 360, y: 176 }, scale: 1.1, visible: true }
      : activeReducedPhase === "benefit"
        ? { target: { x: 360, y: 106 }, scale: 0.56, visible: true }
        : activeReducedPhase === "solution"
          ? { target: { x: 360, y: 225 }, scale: 1, visible: true }
          : activeReducedPhase === "emotion"
            ? { target: PARKED_LOGO, scale: 0.42, visible: true }
            : { target: { x: 360, y: 225 }, scale: 0.55, visible: false };

  const reducedTranslate =
    "txPercent" in reducedLogoConfig.target
      ? reducedLogoConfig.target
      : getLogoTranslatePercent(reducedLogoConfig.target);

  const buttonLabel =
    status === "loading"
      ? "Preparando narración…"
      : status === "playing"
        ? "Pausar narración"
        : status === "paused"
          ? "Reanudar narración"
          : status === "ended"
            ? "Volver a escuchar"
            : "Escuchar narración";

  return (
    <div className="lg:col-span-7 relative w-full">
      {/* Completely borderless & transparent over the Hero canvas */}
      <div className="relative w-full">
        <div aria-hidden="true" className="hidden" />

        <div className="relative w-full">
          <div
            ref={stageRef}
            role="img"
            aria-label="Historia audiovisual de Hi COWORKER: del trabajo manual repetitivo a la automatización para distintos rubros comerciales y más tiempo para disfrutar en familia."
            className="relative w-full aspect-[16/10] select-none overflow-visible"
          >
            <svg
              viewBox="0 0 720 450"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full block text-foreground overflow-visible"
            >
              <defs>
                <radialGradient id="heroWarmGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="heroCenterHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
                  <stop offset="65%" stopColor="currentColor" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="heroPulseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="currentColor" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.25" />
                </linearGradient>

                <linearGradient id="heroGrowthFill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>

              {prefersReducedMotion ? (
                /* Static accessible fallback synchronized discretely to audio phase */
                <g>
                  {activeReducedPhase === "closing" ? (
                    <g>
                      <circle cx="360" cy="186" r="142" fill="url(#heroCenterHalo)" />
                      <line
                        x1="312"
                        y1="258"
                        x2="408"
                        y2="258"
                        stroke="currentColor"
                        strokeOpacity="0.22"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <text
                        x="360"
                        y="290"
                        textAnchor="middle"
                        fill="currentColor"
                        className="font-display text-[17px] font-semibold tracking-[0.08em]"
                      >
                        Hi COWORKER
                      </text>
                      <text
                        x="360"
                        y="322"
                        textAnchor="middle"
                        fill="currentColor"
                        fillOpacity="0.82"
                        className="font-sans text-[18px] font-medium tracking-[-0.01em]"
                      >
                        {HERO_NARRATION_CLOSING_PHRASE}
                      </text>
                    </g>
                  ) : activeReducedPhase === "benefit" ? (
                    <g>
                      <circle cx="360" cy="215" r="165" fill="url(#heroCenterHalo)" />
                      {SECTOR_NODES.map((sector) => (
                        <g key={`static-sector-${sector.id}`}>
                          <path
                            d={sector.curvePath}
                            stroke="currentColor"
                            strokeOpacity="0.22"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                          <g transform={`translate(${sector.x} ${sector.y})`}>
                            <SectorNodeArt id={sector.id} />
                          </g>
                        </g>
                      ))}
                      <path
                        d="M 102 364 C 240 360 380 344 618 326"
                        stroke="#f59e0b"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : activeReducedPhase === "solution" ? (
                    <g>
                      <circle cx="360" cy="225" r="145" fill="url(#heroCenterHalo)" />
                      {AUTOMATION_MODULES.map((mod) => (
                        <g key={`static-mod-${mod.id}`}>
                          <path
                            d={mod.curvePath}
                            stroke="currentColor"
                            strokeOpacity="0.2"
                            strokeWidth="1.25"
                          />
                          <g transform={`translate(${mod.x} ${mod.y})`}>
                            <DetailedModuleArt id={mod.id} />
                          </g>
                        </g>
                      ))}
                    </g>
                  ) : (
                    /* Emotion / default reduced-motion resting scene */
                    <g>
                      <circle cx="486" cy="246" r="160" fill="url(#heroWarmGlow)" />
                      <rect
                        x="68"
                        y="82"
                        width="176"
                        height="282"
                        rx="18"
                        fill="currentColor"
                        fillOpacity="0.02"
                        stroke="currentColor"
                        strokeOpacity="0.14"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="156"
                        y1="154"
                        x2="156"
                        y2="174"
                        stroke="currentColor"
                        strokeOpacity="0.18"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 102 174 H 210"
                        stroke="currentColor"
                        strokeOpacity="0.16"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 94 334 C 132 328 172 296 220 272 L 220 342 L 94 342 Z"
                        fill="url(#heroGrowthFill)"
                      />
                      <path
                        d="M 94 334 C 132 328 172 296 220 272"
                        stroke="#f59e0b"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 280 348 Q 478 324 668 348"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <g fill="currentColor" fillOpacity="0.88">
                        <ellipse cx="386" cy="176" rx="12" ry="13.8" />
                        <path d="M 371 199 Q 386 193 401 199 C 401 224 398 254 395 275 Q 386 278 377 275 C 374 254 371 224 371 199 Z" />
                        <path
                          d="M 380 273 L 376 340 M 392 273 L 396 340"
                          stroke="currentColor"
                          strokeWidth="8.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 373 202 Q 361 234 364 262 M 399 203 Q 409 229 418 249"
                          stroke="currentColor"
                          strokeWidth="6.5"
                          strokeLinecap="round"
                        />
                        <ellipse cx="442" cy="224" rx="9.5" ry="11" />
                        <path d="M 432 241 Q 442 236 452 241 C 452 260 450 279 448 295 Q 442 297 436 295 C 434 279 432 260 432 241 Z" />
                        <path
                          d="M 437.5 293 L 435.5 338 M 446.5 293 L 448.5 338"
                          stroke="currentColor"
                          strokeWidth="7"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 433 244 Q 424 249 418 249 M 451 244 Q 459 249 464 249"
                          stroke="currentColor"
                          strokeWidth="5.2"
                          strokeLinecap="round"
                        />
                        <ellipse cx="498" cy="182" rx="11.5" ry="13" />
                        <path d="M 484 203 Q 498 197 512 203 C 513 229 514 260 515 285 Q 498 289 481 285 C 482 260 483 229 484 203 Z" />
                        <path
                          d="M 491.5 284 L 489 340 M 504.5 284 L 507 340"
                          stroke="currentColor"
                          strokeWidth="8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 486 206 Q 474 229 464 249 M 510 206 Q 520 236 517 262"
                          stroke="currentColor"
                          strokeWidth="6.2"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  )}
                </g>
              ) : (
                <>
                  {/* ========================================================== */}
                  {/* 0-6s | EL PROBLEMA: Tareas manuales, desgaste y tiempo     */}
                  {/* ========================================================== */}
                  <g className="animate-hero-problem">
                    <line
                      x1="98"
                      y1="344"
                      x2="612"
                      y2="344"
                      stroke="currentColor"
                      strokeOpacity="0.34"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="146"
                      y1="344"
                      x2="146"
                      y2="380"
                      stroke="currentColor"
                      strokeOpacity="0.16"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="566"
                      y1="344"
                      x2="566"
                      y2="380"
                      stroke="currentColor"
                      strokeOpacity="0.16"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />

                    {/* Minimalist chair */}
                    <path
                      d="M 164 236 C 162 278 164 306 174 312 H 224"
                      stroke="currentColor"
                      strokeOpacity="0.3"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                    <line
                      x1="196"
                      y1="312"
                      x2="196"
                      y2="376"
                      stroke="currentColor"
                      strokeOpacity="0.22"
                      strokeWidth="1.6"
                    />
                    <line
                      x1="174"
                      y1="376"
                      x2="218"
                      y2="376"
                      stroke="currentColor"
                      strokeOpacity="0.28"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />

                    {/* Fatigued Entrepreneur Silhouette hunched over manual work */}
                    <g className="animate-hero-typing-sway">
                      <ellipse
                        cx="220"
                        cy="195"
                        rx="12"
                        ry="14"
                        transform="rotate(15 220 195)"
                        fill="currentColor"
                        fillOpacity="0.9"
                      />
                      <path
                        d="M 206 213 C 192 224 187 256 193 295 C 195 304 205 306 220 304 C 226 303 229 294 227 276 C 225 254 224 228 216 215 Q 211 210 206 213 Z"
                        fill="currentColor"
                        fillOpacity="0.9"
                      />
                      <path
                        d="M 216 227 C 226 249 234 272 246 284 C 256 292 271 295 286 295"
                        stroke="currentColor"
                        strokeOpacity="0.9"
                        strokeWidth="7.5"
                        strokeLinecap="round"
                      />
                    </g>

                    <path
                      d="M 214 300 H 258 Q 270 300 272 314 L 276 374"
                      stroke="currentColor"
                      strokeOpacity="0.88"
                      strokeWidth="10.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Laptop & urgent unread badge */}
                    <polygon
                      points="324,340 344,288 296,308 278,340"
                      fill="currentColor"
                      fillOpacity="0.06"
                    />
                    <path
                      d="M 266 343 H 326 L 346 288"
                      stroke="currentColor"
                      strokeOpacity="0.72"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <g transform="translate(306 254)" opacity="0.72">
                      <rect
                        x="0"
                        y="0"
                        width="32"
                        height="22"
                        rx="3.5"
                        fill="var(--background)"
                        fillOpacity="0.85"
                        stroke="currentColor"
                        strokeOpacity="0.35"
                        strokeWidth="1.1"
                      />
                      <line
                        x1="5"
                        y1="7"
                        x2="27"
                        y2="7"
                        stroke="currentColor"
                        strokeOpacity="0.3"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="5"
                        y1="12"
                        x2="22"
                        y2="12"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="5"
                        y1="17"
                        x2="18"
                        y2="17"
                        stroke="currentColor"
                        strokeOpacity="0.2"
                        strokeWidth="1.2"
                      />
                      <circle
                        cx="29"
                        cy="2"
                        r="4"
                        fill="#f59e0b"
                        className="animate-hero-alert-pulse"
                      />
                    </g>

                    {/* Manual stack of invoices / receipts */}
                    <g className="animate-hero-paper-jitter">
                      <g transform="translate(384 322) rotate(-6)">
                        <rect
                          x="-20"
                          y="-13"
                          width="40"
                          height="26"
                          rx="2.5"
                          fill="var(--background)"
                          fillOpacity="0.92"
                          stroke="currentColor"
                          strokeOpacity="0.52"
                          strokeWidth="1.2"
                        />
                        <line
                          x1="-12"
                          y1="-5"
                          x2="12"
                          y2="-5"
                          stroke="currentColor"
                          strokeOpacity="0.3"
                          strokeWidth="1.2"
                        />
                        <line
                          x1="-12"
                          y1="2"
                          x2="6"
                          y2="2"
                          stroke="currentColor"
                          strokeOpacity="0.22"
                          strokeWidth="1.2"
                        />
                      </g>
                      <g transform="translate(398 304) rotate(5)">
                        <rect
                          x="-20"
                          y="-13"
                          width="40"
                          height="26"
                          rx="2.5"
                          fill="var(--background)"
                          fillOpacity="0.92"
                          stroke="currentColor"
                          strokeOpacity="0.58"
                          strokeWidth="1.2"
                        />
                        <line
                          x1="-12"
                          y1="-5"
                          x2="12"
                          y2="-5"
                          stroke="currentColor"
                          strokeOpacity="0.34"
                          strokeWidth="1.2"
                        />
                        <line
                          x1="-12"
                          y1="2"
                          x2="4"
                          y2="2"
                          stroke="currentColor"
                          strokeOpacity="0.24"
                          strokeWidth="1.2"
                        />
                      </g>
                      <g transform="translate(414 282) rotate(-9)">
                        <rect
                          x="-18"
                          y="-12"
                          width="36"
                          height="24"
                          rx="2.5"
                          fill="var(--background)"
                          fillOpacity="0.92"
                          stroke="currentColor"
                          strokeOpacity="0.45"
                          strokeWidth="1.2"
                        />
                        <line
                          x1="-10"
                          y1="-4"
                          x2="10"
                          y2="-4"
                          stroke="currentColor"
                          strokeOpacity="0.3"
                          strokeWidth="1.2"
                        />
                      </g>
                    </g>

                    {/* Piling messages over phone */}
                    <g transform="translate(454 294)">
                      <rect
                        x="0"
                        y="18"
                        width="22"
                        height="32"
                        rx="4"
                        fill="var(--background)"
                        fillOpacity="0.9"
                        stroke="currentColor"
                        strokeOpacity="0.52"
                        strokeWidth="1.25"
                      />
                      <line
                        x1="7"
                        y1="45"
                        x2="15"
                        y2="45"
                        stroke="currentColor"
                        strokeOpacity="0.3"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <g className="animate-hero-alert-pulse">
                        <rect
                          x="-8"
                          y="-26"
                          width="34"
                          height="16"
                          rx="5"
                          fill="var(--background)"
                          fillOpacity="0.92"
                          stroke="#f59e0b"
                          strokeOpacity="0.72"
                          strokeWidth="1.2"
                        />
                        <circle cx="3" cy="-18" r="1.5" fill="#f59e0b" />
                        <circle cx="9" cy="-18" r="1.5" fill="#f59e0b" />
                        <circle cx="15" cy="-18" r="1.5" fill="#f59e0b" />
                      </g>
                      <rect
                        x="4"
                        y="-4"
                        width="30"
                        height="14"
                        rx="4.5"
                        fill="var(--background)"
                        fillOpacity="0.92"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1.15"
                      />
                      <line
                        x1="10"
                        y1="3"
                        x2="27"
                        y2="3"
                        stroke="currentColor"
                        strokeOpacity="0.35"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Manual calculator + uncounted inventory boxes */}
                    <g transform="translate(504 312)">
                      <rect
                        x="0"
                        y="0"
                        width="28"
                        height="31"
                        rx="4"
                        fill="var(--background)"
                        fillOpacity="0.92"
                        stroke="currentColor"
                        strokeOpacity="0.48"
                        strokeWidth="1.2"
                      />
                      <line
                        x1="6"
                        y1="8"
                        x2="22"
                        y2="8"
                        stroke="currentColor"
                        strokeOpacity="0.32"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle cx="9" cy="16" r="1.4" fill="currentColor" fillOpacity="0.4" />
                      <circle cx="14" cy="16" r="1.4" fill="currentColor" fillOpacity="0.4" />
                      <circle cx="19" cy="16" r="1.4" fill="currentColor" fillOpacity="0.4" />
                      <circle cx="9" cy="22" r="1.4" fill="currentColor" fillOpacity="0.4" />
                      <circle cx="14" cy="22" r="1.4" fill="currentColor" fillOpacity="0.4" />
                      <circle cx="19" cy="22" r="1.4" fill="#f59e0b" fillOpacity="0.85" />
                    </g>

                    <g transform="translate(562 328) rotate(-4)">
                      <path
                        d="M 0 -13 L 13 -6.5 V 6.5 L 0 13 L -13 6.5 V -6.5 Z"
                        fill="var(--background)"
                        fillOpacity="0.9"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M -13 -6.5 L 0 0 L 13 -6.5 M 0 0 V 13"
                        stroke="currentColor"
                        strokeOpacity="0.3"
                        strokeWidth="1.1"
                      />
                    </g>
                    <g transform="translate(556 302) rotate(7)">
                      <path
                        d="M 0 -11 L 11 -5.5 V 5.5 L 0 11 L -11 5.5 V -5.5 Z"
                        fill="var(--background)"
                        fillOpacity="0.9"
                        stroke="currentColor"
                        strokeOpacity="0.4"
                        strokeWidth="1.15"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M -11 -5.5 L 0 0 L 11 -5.5 M 0 0 V 11"
                        stroke="currentColor"
                        strokeOpacity="0.28"
                        strokeWidth="1.05"
                      />
                    </g>

                    {/* Fast-ticking Clock */}
                    <g>
                      <circle
                        cx="536"
                        cy="112"
                        r="58"
                        stroke="#f59e0b"
                        strokeOpacity="0.35"
                        strokeWidth="1"
                        strokeDasharray="4 8"
                        className="animate-hero-time-ripple"
                      />
                      <circle
                        cx="536"
                        cy="112"
                        r="72"
                        stroke="currentColor"
                        strokeOpacity="0.16"
                        strokeWidth="1"
                        strokeDasharray="2 10"
                        className="animate-hero-time-ripple"
                        style={{ animationDelay: "1.4s" }}
                      />
                      <circle
                        cx="536"
                        cy="112"
                        r="44"
                        fill="var(--background)"
                        fillOpacity="0.65"
                        stroke="currentColor"
                        strokeOpacity="0.56"
                        strokeWidth="1.45"
                      />
                      <line
                        x1="536"
                        y1="74"
                        x2="536"
                        y2="79"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <line
                        x1="574"
                        y1="112"
                        x2="569"
                        y2="112"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <line
                        x1="536"
                        y1="150"
                        x2="536"
                        y2="145"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <line
                        x1="498"
                        y1="112"
                        x2="503"
                        y2="112"
                        stroke="currentColor"
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <line
                        x1="536"
                        y1="112"
                        x2="536"
                        y2="88"
                        stroke="currentColor"
                        strokeOpacity="0.82"
                        strokeWidth="2"
                        strokeLinecap="round"
                        className="animate-hero-clock-hour"
                      />
                      <line
                        x1="536"
                        y1="112"
                        x2="536"
                        y2="76"
                        stroke="#f59e0b"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        className="animate-hero-clock-minute"
                      />
                      <circle cx="536" cy="112" r="2.7" fill="#f59e0b" />
                    </g>
                  </g>

                  {/* ========================================================== */}
                  {/* MORPH STREAM: Manual chaos converges into Hi COWORKER core */}
                  {/* ========================================================== */}
                  <g>
                    {MORPH_FRAGMENTS.map((frag) => {
                      const cssVars = {
                        "--chaos-rot": frag.chaosRot,
                        "--mid-x": frag.midX,
                        "--mid-y": frag.midY,
                        "--end-x": frag.endX,
                        "--end-y": frag.endY,
                        animationDelay: frag.delay,
                      } as CSSProperties;

                      return (
                        <g key={frag.id} transform={`translate(${frag.startX} ${frag.startY})`}>
                          <g className="animate-hero-morph-stream" style={cssVars}>
                            <rect
                              x="-12"
                              y="-8.5"
                              width="24"
                              height="17"
                              rx="3"
                              fill="var(--background)"
                              fillOpacity="0.85"
                              stroke="#f59e0b"
                              strokeOpacity="0.72"
                              strokeWidth="1.3"
                            />
                            <line
                              x1="-7"
                              y1="-2"
                              x2="7"
                              y2="-2"
                              stroke="currentColor"
                              strokeOpacity="0.45"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                            <line
                              x1="-7"
                              y1="3"
                              x2="3"
                              y2="3"
                              stroke="currentColor"
                              strokeOpacity="0.3"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                          </g>
                        </g>
                      );
                    })}
                  </g>

                  {/* ========================================================== */}
                  {/* 6-14s | LA SOLUCIÓN: Automatización digital en piloto autom */}
                  {/* ========================================================== */}
                  <g className="animate-hero-solution">
                    <circle cx="360" cy="225" r="145" fill="url(#heroCenterHalo)" />

                    <g className="animate-hero-orbit-spin">
                      <circle
                        cx="360"
                        cy="225"
                        r="84"
                        stroke="currentColor"
                        strokeOpacity="0.14"
                        strokeWidth="1"
                        strokeDasharray="2 6"
                      />
                      <circle
                        cx="360"
                        cy="225"
                        r="116"
                        stroke="currentColor"
                        strokeOpacity="0.09"
                        strokeWidth="1"
                        strokeDasharray="3 9"
                      />
                    </g>

                    {AUTOMATION_MODULES.map((mod) => (
                      <g key={`path-${mod.id}`}>
                        <path
                          d={mod.curvePath}
                          stroke="currentColor"
                          strokeOpacity="0.16"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                        <path
                          d={mod.curvePath}
                          stroke="url(#heroPulseGrad)"
                          strokeWidth="1.85"
                          strokeLinecap="round"
                          strokeDasharray="22 138"
                          className="animate-hero-pulse-path"
                          style={{ animationDelay: `${mod.pulseDelaySec}s` }}
                        />
                        <circle
                          cx={mod.anchorX}
                          cy={mod.anchorY}
                          r="3.2"
                          fill="#f59e0b"
                          fillOpacity="0.75"
                        />
                      </g>
                    ))}

                    {AUTOMATION_MODULES.map((mod, idx) => (
                      <g key={`mod-${mod.id}`} transform={`translate(${mod.x} ${mod.y})`}>
                        <g
                          className="animate-hero-module-breath"
                          style={{ animationDelay: `${idx * 0.55}s` }}
                        >
                          <DetailedModuleArt id={mod.id} />
                        </g>
                      </g>
                    ))}
                  </g>

                  {/* ========================================================== */}
                  {/* 14-21s | EL BENEFICIO: Adaptado a distintos rubros         */}
                  {/* ========================================================== */}
                  <g className="animate-hero-benefit">
                    <circle cx="360" cy="220" r="175" fill="url(#heroCenterHalo)" />

                    {/* Top hub node beneath the gliding Hi COWORKER logo (360, 106) */}
                    <circle
                      cx="360"
                      cy="106"
                      r="36"
                      stroke="currentColor"
                      strokeOpacity="0.14"
                      strokeWidth="1"
                      strokeDasharray="2 5"
                    />

                    {/* Distribution S-curves feeding all 4 commercial sectors */}
                    {SECTOR_NODES.map((sector) => (
                      <g key={`sector-link-${sector.id}`}>
                        <path
                          d={sector.curvePath}
                          stroke="currentColor"
                          strokeOpacity="0.16"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                        />
                        <path
                          d={sector.curvePath}
                          stroke="url(#heroPulseGrad)"
                          strokeWidth="1.85"
                          strokeLinecap="round"
                          strokeDasharray="22 138"
                          className="animate-hero-pulse-path"
                          style={{ animationDelay: `${sector.pulseDelaySec}s` }}
                        />
                        <circle
                          cx={sector.x}
                          cy={sector.y - 46}
                          r="3"
                          fill="#f59e0b"
                          fillOpacity="0.8"
                        />
                      </g>
                    ))}

                    {/* 4 Distinct Commercial Sectors (Retail, Gastronomy, Services, Logistics) */}
                    {SECTOR_NODES.map((sector, idx) => (
                      <g
                        key={`sector-${sector.id}`}
                        transform={`translate(${sector.x} ${sector.y})`}
                      >
                        <g
                          className="animate-hero-module-breath"
                          style={{ animationDelay: `${idx * 0.45}s` }}
                        >
                          <SectorNodeArt id={sector.id} />
                        </g>
                      </g>
                    ))}

                    {/* Unified efficiency wave underneath all sectors */}
                    <path
                      d="M 102 364 C 240 360 380 344 618 326"
                      stroke="currentColor"
                      strokeOpacity="0.14"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 102 364 C 240 360 380 344 618 326"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="560"
                      className="animate-hero-benefit-wave"
                    />
                    <circle cx="618" cy="326" r="3.5" fill="#f59e0b" fillOpacity="0.85" />
                  </g>

                  {/* ========================================================== */}
                  {/* 21-27s | LA EMOCIÓN: Negocio organizado + Tiempo en familia */}
                  {/* ========================================================== */}
                  <g className="animate-hero-emotion">
                    <circle cx="486" cy="246" r="160" fill="url(#heroWarmGlow)" />

                    {/* Left Autopilot Business Hub (Logo rests cleanly at 156, 118) */}
                    <rect
                      x="68"
                      y="82"
                      width="176"
                      height="282"
                      rx="18"
                      fill="currentColor"
                      fillOpacity="0.02"
                      stroke="currentColor"
                      strokeOpacity="0.14"
                      strokeWidth="1.2"
                    />
                    <line
                      x1="156"
                      y1="154"
                      x2="156"
                      y2="174"
                      stroke="currentColor"
                      strokeOpacity="0.18"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M 102 174 H 210"
                      stroke="currentColor"
                      strokeOpacity="0.16"
                      strokeWidth="1.2"
                    />

                    <g transform="translate(88 188)">
                      <rect
                        x="0"
                        y="0"
                        width="18"
                        height="13"
                        rx="3.5"
                        fill="currentColor"
                        fillOpacity="0.05"
                        stroke="currentColor"
                        strokeOpacity="0.32"
                        strokeWidth="1.1"
                      />
                      <line
                        x1="26"
                        y1="6.5"
                        x2="108"
                        y2="6.5"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle cx="128" cy="6.5" r="6" fill="#f59e0b" fillOpacity="0.18" />
                      <path
                        d="M 125.5 6.5 L 127.2 8.2 L 130.8 4.8"
                        stroke="#f59e0b"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />

                      <rect
                        x="2"
                        y="23"
                        width="14"
                        height="16"
                        rx="2.5"
                        fill="currentColor"
                        fillOpacity="0.05"
                        stroke="currentColor"
                        strokeOpacity="0.32"
                        strokeWidth="1.1"
                      />
                      <line
                        x1="26"
                        y1="31"
                        x2="96"
                        y2="31"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle cx="128" cy="31" r="6" fill="#f59e0b" fillOpacity="0.18" />
                      <path
                        d="M 125.5 31 L 127.2 32.8 L 130.8 29.2"
                        stroke="#f59e0b"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />

                      <path
                        d="M 9 47 L 17 51 V 59 L 9 63 L 1 59 V 51 Z"
                        fill="currentColor"
                        fillOpacity="0.05"
                        stroke="currentColor"
                        strokeOpacity="0.32"
                        strokeWidth="1.1"
                      />
                      <line
                        x1="26"
                        y1="55"
                        x2="104"
                        y2="55"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <circle cx="128" cy="55" r="6" fill="#f59e0b" fillOpacity="0.18" />
                      <path
                        d="M 125.5 55 L 127.2 56.8 L 130.8 53.2"
                        stroke="#f59e0b"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    </g>

                    <path
                      d="M 94 334 C 132 328 172 296 220 272 L 220 342 L 94 342 Z"
                      fill="url(#heroGrowthFill)"
                    />
                    <path
                      d="M 94 334 C 132 328 172 296 220 272"
                      stroke="#f59e0b"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="160"
                      className="animate-hero-growth-draw"
                    />

                    <path
                      d="M 244 225 C 266 225 278 225 298 225"
                      stroke="currentColor"
                      strokeOpacity="0.15"
                      strokeDasharray="3 5"
                      strokeWidth="1.2"
                    />

                    {/* Calm outdoor horizon & stylized tree */}
                    <path
                      d="M 280 348 Q 478 324 668 348"
                      stroke="currentColor"
                      strokeOpacity="0.26"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <g opacity="0.24" stroke="currentColor" fill="currentColor">
                      <line x1="618" y1="340" x2="618" y2="256" strokeWidth="2.5" />
                      <path d="M 618 286 L 604 270 M 618 276 L 632 264" strokeWidth="1.6" />
                      <circle cx="618" cy="236" r="28" fillOpacity="0.12" stroke="none" />
                      <circle cx="600" cy="248" r="19" fillOpacity="0.1" stroke="none" />
                      <circle cx="636" cy="248" r="19" fillOpacity="0.1" stroke="none" />
                    </g>

                    {/* Warm Family Moment */}
                    <g className="animate-hero-family-sway" fill="currentColor" fillOpacity="0.9">
                      <ellipse cx="386" cy="176" rx="12" ry="13.8" />
                      <path d="M 371 199 Q 386 193 401 199 C 401 224 398 254 395 275 Q 386 278 377 275 C 374 254 371 224 371 199 Z" />
                      <path
                        d="M 380 273 L 376 340 M 392 273 L 396 340"
                        stroke="currentColor"
                        strokeWidth="8.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 373 202 Q 361 234 364 262 M 399 203 Q 409 229 418 249"
                        stroke="currentColor"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                      />

                      <ellipse cx="442" cy="224" rx="9.5" ry="11" />
                      <path d="M 432 241 Q 442 236 452 241 C 452 260 450 279 448 295 Q 442 297 436 295 C 434 279 432 260 432 241 Z" />
                      <path
                        d="M 437.5 293 L 435.5 338 M 446.5 293 L 448.5 338"
                        stroke="currentColor"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 433 244 Q 424 249 418 249 M 451 244 Q 459 249 464 249"
                        stroke="currentColor"
                        strokeWidth="5.2"
                        strokeLinecap="round"
                      />

                      <ellipse cx="498" cy="182" rx="11.5" ry="13" />
                      <path d="M 484 203 Q 498 197 512 203 C 513 229 514 260 515 285 Q 498 289 481 285 C 482 260 483 229 484 203 Z" />
                      <path
                        d="M 491.5 284 L 489 340 M 504.5 284 L 507 340"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 486 206 Q 474 229 464 249 M 510 206 Q 520 236 517 262"
                        stroke="currentColor"
                        strokeWidth="6.2"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Gentle floating kite */}
                    <g>
                      <path
                        d="M 449 245 Q 458 205 466 154"
                        stroke="currentColor"
                        strokeOpacity="0.22"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                      />
                      <g transform="translate(468 142)">
                        <g
                          className="animate-hero-kite-float"
                          style={{ transformOrigin: "0px 0px" }}
                        >
                          <polygon
                            points="0,-13 10,0 0,13 -10,0"
                            fill="#f59e0b"
                            fillOpacity="0.2"
                            stroke="#f59e0b"
                            strokeOpacity="0.82"
                            strokeWidth="1.25"
                            strokeLinejoin="round"
                          />
                          <line
                            x1="0"
                            y1="-13"
                            x2="0"
                            y2="13"
                            stroke="#f59e0b"
                            strokeOpacity="0.45"
                            strokeWidth="0.9"
                          />
                          <line
                            x1="-10"
                            y1="0"
                            x2="10"
                            y2="0"
                            stroke="#f59e0b"
                            strokeOpacity="0.45"
                            strokeWidth="0.9"
                          />
                        </g>
                      </g>
                    </g>

                    <circle cx="566" cy="144" r="2.2" fill="#f59e0b" fillOpacity="0.48" />
                    <circle cx="332" cy="136" r="1.8" fill="currentColor" fillOpacity="0.22" />
                  </g>

                  {/* ========================================================== */}
                  {/* 27-30s | CIERRE DE MARCA: Logo + Tecnología que te devuelve */}
                  {/* ========================================================== */}
                  <g className="animate-hero-closing">
                    <circle cx="360" cy="186" r="142" fill="url(#heroCenterHalo)" />
                    <circle
                      cx="360"
                      cy="176"
                      r="74"
                      stroke="currentColor"
                      strokeOpacity="0.12"
                      strokeWidth="1"
                      strokeDasharray="2 6"
                    />
                    <line
                      x1="312"
                      y1="258"
                      x2="408"
                      y2="258"
                      stroke="currentColor"
                      strokeOpacity="0.22"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <text
                      x="360"
                      y="290"
                      textAnchor="middle"
                      fill="currentColor"
                      className="font-display text-[17px] font-semibold tracking-[0.08em]"
                    >
                      Hi COWORKER
                    </text>
                    <text
                      x="360"
                      y="322"
                      textAnchor="middle"
                      fill="currentColor"
                      fillOpacity="0.82"
                      className="font-sans text-[18px] font-medium tracking-[-0.01em]"
                    >
                      {HERO_NARRATION_CLOSING_PHRASE}
                    </text>
                  </g>
                </>
              )}
            </svg>

            {/* Original Hi COWORKER Logo Overlay (untouched asset, theme-adaptive contrast) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div
                className={`relative w-[15.5%] aspect-square flex items-center justify-center transition-opacity duration-300 ${
                  prefersReducedMotion ? "" : "animate-hero-logo-choreography"
                }`}
                style={
                  prefersReducedMotion
                    ? {
                        opacity: reducedLogoConfig.visible ? 1 : 0,
                        transform: `translate3d(${reducedTranslate.txPercent}%, ${reducedTranslate.tyPercent}%, 0) scale(${reducedLogoConfig.scale})`,
                      }
                    : undefined
                }
              >
                <div className="absolute -inset-3 rounded-full bg-amber-400/15 dark:bg-amber-400/20 blur-lg" />
                <img
                  src="/assets/aistudio/LOGO_sin_text_10057481.png"
                  alt=""
                  draggable={false}
                  loading="eager"
                  decoding="sync"
                  className="relative z-10 w-full h-full object-contain invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0"
                />
              </div>
            </div>
          </div>

          {/* Minimalist Narration Trigger (never autoplays, syncs animation 1:1 with real audio) */}
          <div className="mt-2 flex flex-col items-center sm:items-end gap-1.5">
            <audio ref={audioRef} preload="none" onEnded={handleAudioEnded} className="hidden" />
            <button
              type="button"
              onClick={handleToggleNarration}
              disabled={status === "loading"}
              aria-pressed={status === "playing"}
              aria-label={buttonLabel}
              className="font-sans inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/50 backdrop-blur-sm px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:border-border hover:text-foreground disabled:opacity-60 cursor-pointer"
            >
              {status === "loading" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" aria-hidden />
              ) : status === "playing" ? (
                <Pause className="h-3.5 w-3.5 text-amber-500" aria-hidden />
              ) : status === "ended" ? (
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
              )}

              <span>{buttonLabel}</span>

              {status === "playing" && (
                <span aria-hidden="true" className="inline-flex items-end gap-0.5 h-3 ml-0.5">
                  <span className="w-[2px] h-full rounded-full bg-amber-500 animate-hero-eq-1" />
                  <span className="w-[2px] h-full rounded-full bg-amber-500 animate-hero-eq-2" />
                  <span className="w-[2px] h-full rounded-full bg-amber-500 animate-hero-eq-3" />
                </span>
              )}

              {(status === "playing" || status === "paused") && (
                <span className="font-mono text-[11px] text-muted-foreground/80 tabular-nums">
                  {formatDuration(currentTimeSec)} / {formatDuration(durationSec)}
                </span>
              )}
            </button>

            {errorMessage && (
              <p
                role="status"
                className="text-[11px] text-muted-foreground text-center sm:text-right max-w-sm"
              >
                {errorMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AutomationFlowDiagram;
