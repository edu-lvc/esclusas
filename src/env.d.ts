/// <reference types="astro/client" />

declare module 'virtual:esclusas-logos' {
  export const ENTITY_LOGO_MAP: Readonly<Record<string, string>>;
}

declare module 'virtual:esclusas-og' {
  /** File names in public/og/. */
  export const OG_IMAGE_FILES: readonly string[];
}
