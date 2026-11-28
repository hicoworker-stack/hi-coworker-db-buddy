import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/api/download-demo-zip") {
        const businessName = url.searchParams.get("business") || "Tu Negocio";
        const solutionTitle = url.searchParams.get("title") || "Solucion Digital IA";

        const { generateDemoZipBuffer } = await import("./lib/demoZipGenerator");
        const zipBytes = await generateDemoZipBuffer({
          businessName,
          solutionTitle,
        });

        const safeName = businessName
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "");

        return new Response(Uint8Array.from(zipBytes), {
          status: 200,
          headers: {
            "Content-Type": "application/zip",
            "Content-Disposition": `attachment; filename="solucion-demo-${safeName || "mype"}.zip"`,
            "Cache-Control": "no-cache",
          },
        });
      }

      if (url.pathname === "/api/hero-narration") {
        if (request.method !== "GET" && request.method !== "HEAD") {
          return new Response(JSON.stringify({ error: "Method not allowed" }), {
            status: 405,
            headers: {
              "Content-Type": "application/json",
              Allow: "GET, HEAD",
            },
          });
        }

        try {
          const { getHeroNarrationWav } = await import("./lib/heroNarration.server");
          const { parseByteRange } = await import("./lib/byteRange");
          const wavBuffer = await getHeroNarrationWav();
          const totalLength = wavBuffer.byteLength;
          const rangeHeader = request.headers.get("range");
          const parsedRange = parseByteRange(rangeHeader, totalLength);

          if (parsedRange === "unsatisfiable") {
            return new Response(null, {
              status: 416,
              headers: {
                "Content-Range": `bytes */${totalLength}`,
              },
            });
          }

          if (parsedRange) {
            const chunk = wavBuffer.subarray(parsedRange.start, parsedRange.end + 1);
            return new Response(request.method === "HEAD" ? null : Uint8Array.from(chunk), {
              status: 206,
              headers: {
                "Content-Type": "audio/wav",
                "Accept-Ranges": "bytes",
                "Content-Range": `bytes ${parsedRange.start}-${parsedRange.end}/${totalLength}`,
                "Content-Length": String(chunk.byteLength),
                "Cache-Control": "private, max-age=3600",
              },
            });
          }

          return new Response(request.method === "HEAD" ? null : Uint8Array.from(wavBuffer), {
            status: 200,
            headers: {
              "Content-Type": "audio/wav",
              "Accept-Ranges": "bytes",
              "Content-Length": String(totalLength),
              "Cache-Control": "private, max-age=3600",
            },
          });
        } catch (err) {
          const { HeroNarrationError } = await import("./lib/heroNarration.server");
          if (err instanceof HeroNarrationError) {
            return new Response(JSON.stringify({ error: err.message, code: err.code }), {
              status: err.status,
              headers: {
                "Content-Type": "application/json",
                "Cache-Control": "no-store",
              },
            });
          }
          console.error("[hero-narration] Unexpected error:", err);
          return new Response(
            JSON.stringify({
              error: "Error interno al preparar la narración.",
              code: "TTS_FAILED",
            }),
            {
              status: 500,
              headers: {
                "Content-Type": "application/json",
                "Cache-Control": "no-store",
              },
            },
          );
        }
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
