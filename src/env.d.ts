/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SPACETIMEDB_URI: string;
  readonly VITE_SPACETIMEDB_MODULE: string;
  readonly VITE_CLERK_PUBLISHABLE_KEY: string;
  readonly VITE_INFERENCE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
