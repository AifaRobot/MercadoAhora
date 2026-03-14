import { ECO_CONFIG } from '../lib/ecoScore';
import type { EcoScore } from '../lib/types';

export function EcoBadge({ score, size = 'sm' }: { score: EcoScore; size?: 'sm' | 'md' | 'lg' }) {
  const config = ECO_CONFIG[score];
  if (!config) return null;

  const padding = size === 'lg' ? '6px 12px' : size === 'md' ? '4px 10px' : '2px 8px';
  const fontSize = size === 'lg' ? '14px' : size === 'md' ? '12px' : '11px';

  return (
    <span
      style={{
        backgroundColor: config.color,
        color: config.textColor,
        padding,
        fontSize,
        borderRadius: '9999px',
        fontWeight: 600,
        display: 'inline-block',
        lineHeight: 1.4,
      }}
    >
      🌱 {config.label}
    </span>
  );
}
