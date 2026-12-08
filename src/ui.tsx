import type { CSSProperties, ReactNode } from 'react';

/* Lucide icons, stroke 2.75 as in the design. */
const P: Record<string, ReactNode> = {
  gear: <><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>,
  plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  scan: <><path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M8 7v10" /><path d="M12 7v10" /><path d="M17 7v10" /></>,
  back: <path d="m15 18-6-6 6-6" />,
  check: <path d="M20 6 9 17l-5-5" />,
  home: <><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  cart: <><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></>,
  truck: <><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></>,
  wallet: <><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>,
  banknote: <><rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></>,
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 22, color = 'currentColor' }: { name: IconName; size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round">{P[name]}</svg>;
}

/** Back arrow + title row used on sub-screens. */
export function BackHeader({ onBack, children, pad = '6px 12px 6px' }: { onBack: () => void; children: ReactNode; pad?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: pad, flex: 'none' }}>
      <button className="icon-btn" onClick={onBack} aria-label="Back"><Icon name="back" /></button>
      {children}
    </div>
  );
}
export const Title = ({ children, size = 22 }: { children: ReactNode; size?: number }) =>
  <span className="heading" style={{ fontSize: size, lineHeight: 1.1 }}>{children}</span>;

export function Sheet({ onClose, children, gap = 16 }: { onClose: () => void; children: ReactNode; gap?: number }) {
  return (
    <div className="sheet-backdrop">
      <div style={{ flex: 1 }} onClick={onClose} />
      <div className="sheet" style={{ gap }} role="dialog">
        <div className="sheet-grip" />
        {children}
      </div>
    </div>
  );
}

/** Footer area that holds the main action of a screen. */
export const Footer = ({ children, style }: { children: ReactNode; style?: CSSProperties }) =>
  <div style={{ padding: '8px 16px 12px', flex: 'none', display: 'flex', flexDirection: 'column', gap: 8, ...style }}>{children}</div>;

/* Selection styles reused by chips and segmented controls. */
export const sel = {
  dark: (on: boolean) => ({ background: on ? 'var(--color-text)' : 'var(--color-surface)', color: on ? 'var(--color-bg)' : 'var(--color-text)' }),
  accent: (on: boolean) => ({ background: on ? 'var(--color-accent)' : 'transparent', color: on ? 'var(--color-bg)' : 'var(--color-text)' }),
  sage: (on: boolean) => ({ background: on ? 'var(--color-accent-2-600)' : 'var(--color-surface)', color: on ? 'var(--color-bg)' : 'var(--color-text)' }),
  outline: (on: boolean) => ({ background: on ? 'var(--color-accent-200)' : 'transparent', color: on ? 'var(--color-accent-900)' : 'var(--color-text)', border: '1px solid ' + (on ? 'var(--color-accent)' : 'var(--color-divider)') }),
};

export function Chip({ on, onClick, style, styleFn = sel.sage, children }: { on: boolean; onClick: () => void; style?: CSSProperties; styleFn?: (on: boolean) => CSSProperties; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} style={{ cursor: 'pointer', height: 36, padding: '0 14px', borderRadius: 999, border: 'none', display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, flex: 'none', ...styleFn(on), ...style }}>
      {children}
    </button>
  );
}

/** Pill row of rows: label left, amount right, divider below. */
export function Row({ label, sub, value, fg, onClick, pad = '12px 0' }: { label: ReactNode; sub?: ReactNode; value: ReactNode; fg?: string; onClick?: () => void; pad?: string }) {
  return (
    <div onClick={onClick} className={onClick ? 'tap' : undefined} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: pad, borderBottom: '1px solid var(--color-divider)', fontSize: 14 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span style={{ fontWeight: 600 }}>{label}</span>
        {sub && <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{sub}</span>}
      </div>
      <span style={{ fontWeight: 700, color: fg ?? 'var(--color-text)', textAlign: 'right' }}>{value}</span>
    </div>
  );
}

export const Avatar = ({ tone, children, size = 40, font = 13 }: { tone: string; children: ReactNode; size?: number; font?: number }) =>
  <div className="heading" style={{ width: size, height: size, borderRadius: '50%', background: tone, display: 'grid', placeItems: 'center', fontSize: font, color: 'var(--color-neutral-800)', flex: 'none' }}>{children}</div>;
