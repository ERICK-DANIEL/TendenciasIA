/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_UMAMI_WEBSITE_ID?: string;
  readonly PUBLIC_UMAMI_SCRIPT_URL?: string;
  readonly PUBLIC_X_URL?: string;
  readonly PUBLIC_TIKTOK_URL?: string;
  readonly PUBLIC_FEDIVERSE_CREATOR?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
