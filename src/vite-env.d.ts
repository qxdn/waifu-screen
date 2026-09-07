/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MEDIA_FILES?: string;
  readonly VITE_MEDIA_BASE_PATH?: string;
  readonly VITE_MEDIA_INTERVAL_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
