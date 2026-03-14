import Link from 'next/link';

type Variant = 'green' | 'blue' | 'gray' | 'blue-soft' | 'red';
type Size = 'sm' | 'md' | 'lg';

interface BtnProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  rounded?: boolean;
  disabled?: boolean;
}

// Solid variants: white text on dark bg
const SOLID_BG: Partial<Record<Variant, string>> = {
  green: '#16a34a',
  blue: '#009ee3',
};
const SOLID_BG_DISABLED: Partial<Record<Variant, string>> = {
  green: '#86efac',
  blue: '#7dd3fc',
};

// Soft variants: colored text on light bg
const SOFT: Partial<Record<Variant, { bg: string; color: string; bgDisabled: string }>> = {
  gray:       { bg: '#f1f5f9', color: '#475569', bgDisabled: '#f8fafc' },
  'blue-soft': { bg: '#dbeafe', color: '#1d4ed8', bgDisabled: '#eff6ff' },
  red:        { bg: '#fee2e2', color: '#dc2626', bgDisabled: '#fef2f2' },
};

const PADDING: Record<Size, string> = {
  sm: '4px 10px',
  md: '10px 20px',
  lg: '13px 24px',
};

const FONT_SIZE: Record<Size, string> = {
  sm: '12px',
  md: '14px',
  lg: '16px',
};

export function Btn({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'green',
  size = 'md',
  fullWidth = false,
  rounded = false,
  disabled = false,
}: BtnProps) {
  const soft = SOFT[variant];
  const style: React.CSSProperties = soft
    ? {
        display: fullWidth ? 'flex' : 'inline-flex',
        width: fullWidth ? '100%' : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: PADDING[size],
        background: disabled ? soft.bgDisabled : soft.bg,
        color: soft.color,
        borderRadius: rounded ? '9999px' : '6px',
        fontWeight: 600,
        fontSize: FONT_SIZE[size],
        textDecoration: 'none',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
      }
    : {
        display: fullWidth ? 'flex' : 'inline-flex',
        width: fullWidth ? '100%' : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: PADDING[size],
        background: disabled ? SOLID_BG_DISABLED[variant] : SOLID_BG[variant],
        color: '#fff',
        borderRadius: rounded ? '9999px' : '8px',
        fontWeight: 700,
        fontSize: FONT_SIZE[size],
        textDecoration: 'none',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
      };

  if (href && !disabled) {
    return (
      <Link href={href} onClick={onClick} className="btn-primary" style={style}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn-primary"
      style={style}
    >
      {children}
    </button>
  );
}
