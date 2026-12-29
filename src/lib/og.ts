import { OG_IMAGE_FILES } from 'virtual:esclusas-og';
import type { ExportedIncident } from './export';
import { ogImageFile } from './og-key';

const files = new Set(OG_IMAGE_FILES);

/**
 * Social preview of an incident, or undefined to use the image of the site.
 * The file name carries a key of the text that the image shows, so an image
 * that no longer matches its record is never published.
 */
export function incidentOgImage(incidente: ExportedIncident): string | undefined {
  const file = ogImageFile(incidente);
  return files.has(file) ? `/og/${file}` : undefined;
}
