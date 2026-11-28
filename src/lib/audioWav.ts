/**
 * Ensures an audio Buffer returned from Gemini TTS has a valid RIFF/WAVE header
 * so HTMLAudioElement / Web Audio API `decodeAudioData` can always decode it.
 */
export function ensureWavBuffer(bytes: Buffer, mimeType?: string): Buffer {
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    return bytes;
  }

  const rateMatch = mimeType ? /rate=(\d+)/i.exec(mimeType) : null;
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const safeSampleRate = Number.isFinite(sampleRate) && sampleRate > 0 ? sampleRate : 24000;

  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = safeSampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = bytes.byteLength;

  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16); // PCM subchunk size
  header.writeUInt16LE(1, 20); // AudioFormat = PCM (1)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(safeSampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, bytes]);
}
