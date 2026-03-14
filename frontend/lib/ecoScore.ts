import type { EcoScore } from './types';

export const ECO_CONFIG: Record<EcoScore, { label: string; color: string; textColor: string; order: number }> = {
  AGROECOLOGICAL: { label: 'Agroecológico', color: '#86efac', textColor: '#14532d', order: 1 },
  ORGANIC: { label: 'Orgánico / Natural', color: '#22c55e', textColor: '#14532d', order: 2 },
  ARTISANAL: { label: 'Artesanal nacional', color: '#facc15', textColor: '#713f12', order: 3 },
  INDUSTRIAL_LOCAL: { label: 'Industrial nacional', color: '#f97316', textColor: '#431407', order: 4 },
  HIGH_IMPACT: { label: 'Alto impacto', color: '#ef4444', textColor: '#450a0a', order: 5 },
};
