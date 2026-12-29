/**
 * File names of the social preview images in public/og/. Shared by the pages
 * and by `scripts/generate-og.ts`; it must not import `astro:content`.
 */
import type { Entidad, Incidente } from './schemas.ts';

/** Raise it when the design of the image changes, so that every image is generated again. */
const DESIGN_VERSION = 1;

export type OgIncident = Pick<Incidente, 'id' | 'titulo' | 'riesgo' | 'estado' | 'fecha_publicacion'> & {
  entidad: Pick<Entidad, 'nombre'>;
};

/** FNV-1a, 32 bits: it only has to notice an edit, not to resist an attack. */
function fnv1a(text: string): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  return hash.toString(16).padStart(8, '0');
}

export function ogImageFile({ id, titulo, riesgo, estado, fecha_publicacion, entidad }: OgIncident): string {
  return `${id}.${fnv1a(JSON.stringify([DESIGN_VERSION, entidad.nombre, titulo, riesgo, estado, fecha_publicacion]))}.png`;
}
