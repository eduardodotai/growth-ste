import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from 'motion/react';
import { X } from 'lucide-react';

/* Folha que sobe de baixo. Arrasta para fechar com a velocidade do dedo; Esc e o fundo também fecham. */
interface Props { open: boolean; onClose: () => void; title: string; children: ReactNode; description?: string; wide?: boolean }

export function Sheet({ open, onClose, title, description, children, wide }: Props) {
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus() ?? panel.current?.focus(), 60);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      (lastFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    // projeta o movimento como a rolagem do iPhone e decide pela direção e pela velocidade
    const projected = info.offset.y + (info.velocity.y / 1000) * 0.998 / (1 - 0.998);
    if (info.velocity.y > 500 || projected > 220) onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center" role="presentation">
          <motion.div
            className="absolute inset-0"
            style={{ background: 'rgb(23 22 27 / 0.42)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
            className={`relative w-full ${wide ? 'md:max-w-[620px]' : 'md:max-w-[480px]'} max-h-[92dvh] overflow-hidden rounded-t-[30px] md:rounded-[30px] flex flex-col`}
            style={{ background: 'var(--papel)', boxShadow: 'var(--sombra-flutua)', paddingBottom: 'env(safe-area-inset-bottom)' }}
            initial={reduce ? { opacity: 0 } : { y: '100%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: '100%' }}
            transition={{ type: 'spring', bounce: 0.12, duration: 0.42 }}
            drag={reduce ? false : 'y'} dragListener={false} dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 0.9 }}
            onDragEnd={onDragEnd}
          >
            <div className="cursor-grab touch-none px-6 pt-3 pb-2 active:cursor-grabbing" onPointerDown={(e) => drag.start(e)}>
              <div className="mx-auto h-1.5 w-11 rounded-full md:hidden" style={{ background: 'var(--linha)' }} />
              <div className="mt-3 flex items-start justify-between gap-4">
                <div className="grid gap-1">
                  <h2 id={titleId} className="subtitulo text-[22px]">{title}</h2>
                  {description && <p className="corpo text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>{description}</p>}
                </div>
                <button type="button" onClick={onClose} aria-label="Fechar" className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-[var(--nevoa-2)]" style={{ background: 'var(--nevoa)' }}>
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto overscroll-contain px-6 pb-6 pt-2">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
