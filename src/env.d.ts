/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SPACETIMEDB_URI: string;
  readonly VITE_SPACETIMEDB_MODULE: string;
  readonly VITE_SPACETIMEAUTH_ISSUER: string;
  readonly VITE_SPACETIMEAUTH_CLIENT_ID: string;
  readonly VITE_SPACETIMEAUTH_REDIRECT_URI: string;
  readonly VITE_SPACETIMEAUTH_POST_LOGOUT_URI: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
