/** What the charts share: every one of them splits its counts by risk level. */
import { countLabel, formatList, formatNumber, RIESGO_LABELS } from './labels.ts';
import type { Incidente } from './schemas.ts';
import type { Count } from './stats.ts';

export interface RiskGroup {
  count: number;
  risks: Count<Incidente['riesgo']>[];
}

export interface RiskBar extends RiskGroup {
  label: string;
  href?: string;
}

/** Sizes are SVG attributes because the CSP forbids inline styles. */
export const percent = (part: number, whole: number): string => `${(part / whole) * 100}%`;

/** Start and size of each risk level inside its mark, highest risk first, as in the legend. */
export function segmentsOf({ count: whole, risks }: RiskGroup) {
  let start = 0;
  return risks.map(({ value, count }) => {
    const segment = { value, start: percent(start, whole), size: percent(count, whole) };
    start += count;
    return segment;
  });
}

/** "10 incidentes. 1 de riesgo crítico y 9 de riesgo medio." */
export const spokenFigure = ({ count, risks }: RiskGroup): string =>
  `${countLabel(count, 'incidente', 'incidentes')}. ${formatList(risks.map((risk) => `${formatNumber(risk.count)} de riesgo ${RIESGO_LABELS[risk.value]}`))}.`;
