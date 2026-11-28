export interface ByteRange {
  start: number;
  end: number;
}

/**
 * Parses an HTTP `Range: bytes=start-end` header against a known byte length.
 * Returns null if no Range header is provided, "unsatisfiable" for malformed/out-of-bounds ranges,
 * or the inclusive `{ start, end }` range.
 */
export function parseByteRange(
  rangeHeader: string | null | undefined,
  totalLength: number,
): ByteRange | "unsatisfiable" | null {
  if (!rangeHeader) return null;
  if (totalLength <= 0) return "unsatisfiable";

  const trimmed = rangeHeader.trim();
  if (!trimmed.toLowerCase().startsWith("bytes=")) {
    return "unsatisfiable";
  }

  const spec = trimmed.slice(6).split(",")[0]?.trim() ?? "";
  const match = /^(\d*)-(\d*)$/.exec(spec);
  if (!match) {
    return "unsatisfiable";
  }

  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") {
    return "unsatisfiable";
  }

  // Suffix byte-range: bytes=-N (last N bytes)
  if (rawStart === "") {
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return "unsatisfiable";
    }
    const start = Math.max(0, totalLength - suffixLength);
    return { start, end: totalLength - 1 };
  }

  const start = Number(rawStart);
  if (!Number.isFinite(start) || start < 0 || start >= totalLength) {
    return "unsatisfiable";
  }

  if (rawEnd === "") {
    return { start, end: totalLength - 1 };
  }

  const parsedEnd = Number(rawEnd);
  if (!Number.isFinite(parsedEnd) || parsedEnd < start) {
    return "unsatisfiable";
  }

  return {
    start,
    end: Math.min(parsedEnd, totalLength - 1),
  };
}
