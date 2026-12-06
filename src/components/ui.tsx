import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Kind } from '@/engine/content';

export const KIND_TAG: Record<Kind | 'biblia' | 'livro', { cls: string; label: string }> = {
  aula: { cls: 'tag-aula', label: 'Aula' },
  papo: { cls: 'tag-papo', label: 'Papo de Mesa' },
  sp: { cls: 'tag-sp', label: 'Sessão Principal' },
  biblia: { cls: 'tag-biblia', label: 'Bíblia' },
  livro: { cls: 'tag-livro', label: 'Livro' },
};

export function Tag({ kind, children, className = '' }: { kind?: keyof typeof KIND_TAG; children?: ReactNode; className?: string }) {
  const k = kind ? KIND_TAG[kind] : null;
  return <span className={`tag ${k ? k.cls : 'tag-neutra'} ${className}`}>{children ?? k?.label}</span>;
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'escuro' | 'claro' | 'lirio' | 'fantasma' | 'perigo'; loading?: boolean };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = 'escuro', loading, className = '', children, disabled, ...rest }, ref) {
  return (
    <button ref={ref} className={`btn btn-${variant} ${className}`} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
});

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="animate-spin">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Marca do app: palavra "maná" com o til como um pequeno arco de luz. */
export function Wordmark({ className = '', light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-baseline font-bold tracking-[-0.045em] ${className}`} style={{ color: light ? '#fff' : 'var(--tinta)' }} aria-label="Maná">
      man<span className="relative inline-block">a<svg aria-hidden="true" viewBox="0 0 20 8" className="absolute left-1/2 -translate-x-1/2" style={{ top: '-0.08em', width: '0.62em', height: '0.25em' }}><path d="M2 6c3-5 6-5 8-2.5S15 6 18 1.5" fill="none" stroke="url(#mana-til)" strokeWidth="2.6" strokeLinecap="round" /><defs><linearGradient id="mana-til" x1="0" x2="1"><stop offset="0" stopColor="#B7A6F5" /><stop offset="0.55" stopColor="#F2A9D3" /><stop offset="1" stopColor="#9DB8F5" /></linearGradient></defs></svg></span>
    </span>
  );
}

export function Meter({ value, total, tone = 'lirio', label }: { value: number; total: number; tone?: 'lirio' | 'rosa' | 'pervinca' | 'manteiga' | 'escuro'; label: string }) {
  const pct = total ? Math.max(0, Math.min(1, value / total)) : 0;
  const color = tone === 'escuro' ? 'var(--palco)' : `var(--${tone})`;
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value} className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--nevoa-2)' }}>
      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct * 100}%`, background: color, transitionTimingFunction: 'var(--ease-saida)' }} />
    </div>
  );
}

export function Section({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`grid gap-3 ${className}`}>
      <div className="flex items-end justify-between gap-3 px-1">
        <h2 className="subtitulo text-[19px]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
