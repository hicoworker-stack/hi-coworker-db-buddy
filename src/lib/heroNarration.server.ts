import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { ensureWavBuffer } from "./audioWav";
import { HERO_NARRATION_SCRIPT } from "./heroStoryGeometry";

export class HeroNarrationError extends Error {
  readonly status: number;
  readonly code: "MISSING_API_KEY" | "TTS_FAILED";

  constructor(message: string, status: number, code: "MISSING_API_KEY" | "TTS_FAILED") {
    super(message);
    this.name = "HeroNarrationError";
    this.status = status;
    this.code = code;
  }
}

const VOICE_STYLE_PROMPT =
  "Voz femenina cálida, emotiva, cercana y natural en español latinoamericano neutro con cadencia peruana sutil y auténtica. " +
  "Ritmo pausado, expresivo y humano, sin sonar acelerada ni robótica ni corporativa. " +
  "Empieza con empatía genuina al describir el desgaste de las tareas manuales; " +
  "evoluciona hacia un tono optimista, claro y esperanzador al presentar la solución de Hi COWORKER; " +
  "transmite calidez emocional al hablar de disfrutar con la familia; " +
  "y cierra con serenidad, seguridad y elegancia de marca.";

const TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"] as const;

let cachedWavBuffer: Buffer | null = null;
let inflightGeneration: Promise<Buffer> | null = null;

function resolveServerGeminiApiKey(): string {
  const candidates: Array<string | undefined> = [
    process.env.GEMINI_API_KEY,
    process.env.VITE_GEMINI_API_KEY,
  ];

  const envFiles = [".env", ".env.local", ".env.production", ".env.development"];
  for (const filename of envFiles) {
    try {
      const envPath = path.resolve(process.cwd(), filename);
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf-8");
        const match = content.match(/^(?:VITE_)?GEMINI_API_KEY\s*=\s*["']?([^"'\r\n#]+)["']?/m);
        if (match?.[1]?.trim()) {
          candidates.push(match[1].trim());
        }
      }
    } catch {
      // Ignore filesystem read errors
    }
  }

  for (const value of candidates) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }

  return "";
}

function isTransientError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("500") ||
    msg.includes("502") ||
    msg.includes("503") ||
    msg.includes("504") ||
    msg.includes("timeout") ||
    msg.includes("econnreset") ||
    msg.includes("network")
  );
}

function isModelUnavailableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return msg.includes("404") || msg.includes("not_found") || msg.includes("not found");
}

async function synthesizeWithGemini(): Promise<Buffer> {
  const apiKey = resolveServerGeminiApiKey();
  if (!apiKey) {
    throw new HeroNarrationError(
      "La narración de voz requiere configurar GEMINI_API_KEY en Settings > Secrets.",
      503,
      "MISSING_API_KEY",
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  let lastError: unknown;

  for (const model of TTS_MODELS) {
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: HERO_NARRATION_SCRIPT,
                  speechMetadata: {
                    style: VOICE_STYLE_PROMPT,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: "Kore",
                },
              },
            },
          },
        });

        const part = response.candidates?.[0]?.content?.parts?.[0];
        const base64Audio = part?.inlineData?.data;
        if (!base64Audio) {
          throw new HeroNarrationError(
            "El servicio de voz no devolvió datos de audio válidos.",
            502,
            "TTS_FAILED",
          );
        }

        const rawBuffer = Buffer.from(base64Audio, "base64");
        return ensureWavBuffer(rawBuffer, part?.inlineData?.mimeType);
      } catch (error) {
        if (error instanceof HeroNarrationError) {
          throw error;
        }
        lastError = error;
        if (isModelUnavailableError(error)) {
          break;
        }
        if (attempt < maxAttempts && isTransientError(error)) {
          await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** (attempt - 1)));
          continue;
        }
        break;
      }
    }

    if (lastError && !isModelUnavailableError(lastError)) {
      break;
    }
  }

  const detail =
    lastError instanceof Error && lastError.message
      ? `No se pudo generar la narración (${lastError.message}).`
      : "No se pudo generar la narración en este momento.";
  throw new HeroNarrationError(detail, 502, "TTS_FAILED");
}

/**
 * Generates (and caches in server memory) the WAV narration track for the Hero animation.
 */
export async function getHeroNarrationWav(): Promise<Buffer> {
  if (cachedWavBuffer) {
    return cachedWavBuffer;
  }

  if (!inflightGeneration) {
    inflightGeneration = synthesizeWithGemini()
      .then((buffer) => {
        cachedWavBuffer = buffer;
        return buffer;
      })
      .finally(() => {
        inflightGeneration = null;
      });
  }

  return inflightGeneration;
}
