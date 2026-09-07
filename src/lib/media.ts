export interface MediaConfig {
  files: string[];
  basePath: string;
  intervalMs: number;
}

const DEFAULT_BASE_PATH = "images";
const DEFAULT_INTERVAL_MS = 30_000;
const MIN_INTERVAL_MS = 1_000;

export function getMediaConfig(): MediaConfig {
  // Environment variables are strings, so normalize the comma-separated list
  // before it reaches the media renderer.
  const files = (import.meta.env.VITE_MEDIA_FILES ?? "")
    .split(",")
    .map((file) => file.trim())
    .filter((file) => file.length > 0 && !file.startsWith("/") && !file.includes(".."));
  const basePath =
    (import.meta.env.VITE_MEDIA_BASE_PATH ?? DEFAULT_BASE_PATH).trim() || DEFAULT_BASE_PATH;
  const parsedInterval = Number(import.meta.env.VITE_MEDIA_INTERVAL_MS);
  // Invalid, missing, or too-small intervals fall back to a safe 30-second loop.
  const intervalMs =
    Number.isFinite(parsedInterval) && parsedInterval >= MIN_INTERVAL_MS
      ? Math.round(parsedInterval)
      : DEFAULT_INTERVAL_MS;
  return { files, basePath: basePath.replace(/\/+$/, ""), intervalMs };
}
