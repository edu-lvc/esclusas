/**
 * Letter that an affected person can send to the entity of an incident, to ask
 * what data it holds about them and whether the incident reached that data.
 */
import type { ExportedIncident } from './export.ts';
import { formatDate } from './labels.ts';

/** The Decreto Ejecutivo 285 de 2021, which the letter quotes, is in force since this day. */
export const LETTER_SINCE = '2021-05-28';

type LetterIncident = Pick<ExportedIncident, 'titulo' | 'estado' | 'fecha_publicacion'> & {
  entidad: Pick<ExportedIncident['entidad'], 'nombre' | 'tipo'>;
};

/**
 * False when the letter could mislead: a refuted report, an incident older than the decree, or a
 * multinational, whose data processing may be outside the law of Panama.
 */
export function hasRequestLetter({ estado, fecha_publicacion, entidad }: LetterIncident): boolean {
  return estado !== 'desmentido' && entidad.tipo !== 'multinacional' && fecha_publicacion >= LETTER_SINCE;
}

/** Plain text, one paragraph or list item per line. The person fills in the parts in square brackets. */
export function buildRequestLetter({ titulo, fecha_publicacion, entidad }: LetterIncident): string {
  return `A quien corresponda en ${entidad.nombre}:

Me llamo [nombre completo]. Les escribo por el incidente divulgado el ${formatDate(fecha_publicacion)}: "${titulo}".

Con base en la Ley 81 de 2019 y en los artículos 24 y 25 del Decreto Ejecutivo 285 de 2021, solicito:

1. Que me confirmen si tratan datos personales míos, cuáles son, con qué fines y a quién los han comunicado.
2. Una copia de esos datos.

Si el incidente comprometió mis datos, solicito además la información del artículo 37 del mismo decreto:

1. Qué ocurrió.
2. Qué datos míos quedaron comprometidos.
3. Qué medidas tomaron de inmediato.
4. Qué me recomiendan hacer para protegerme.
5. Dónde puedo obtener más información.

Si no tienen datos míos, les pido que me lo confirmen por escrito.

Para acreditar mi identidad presento: [documento].
Pueden responderme a: [correo o dirección].

[Nombre completo]
[Fecha]`;
}
