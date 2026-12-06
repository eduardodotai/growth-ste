import { motion } from 'motion/react';
import type { Plan } from '@/engine/plan';
import { addDays, dayOf, DOW, dow, mondayOf, dfull } from '@/engine/dates';

/* Faixa da semana, seg a dom, em pílulas. Hoje (ou o dia escolhido) é a pílula preta.
   Os pontinhos são as aulas do dia: cheio = feita, vazado = a fazer, rosa = recuperação. */

export function WeekStrip({ plan, selected, today, onPick, layoutId = 'semana-pill' }: { plan: Plan; selected: string; today: string; onPick: (iso: string) => void; layoutId?: string }) {
  const mon = mondayOf(selected);
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  return (
    <div role="group" aria-label="Semana" className="grid grid-cols-7 gap-1.5">
      {days.map((iso) => {
        const d = plan.byIso[iso];
        const on = iso === selected;
        const vids = d ? d.view.filter((t) => t.type === 'video') : [];
        const off = d?.view.some((t) => t.type === 'folga');
        return (
          <button
            key={iso} type="button" onClick={() => onPick(iso)}
            aria-pressed={on} aria-label={dfull(iso) + (iso === today ? ' (hoje)' : '') + (vids.length ? ', ' + vids.length + (vids.length > 1 ? ' aulas' : ' aula') : '')}
            className="relative flex min-h-[66px] flex-col md:min-h-[74px] items-center justify-center gap-1 rounded-full py-2 transition-colors"
            style={{ color: on ? 'var(--pilula-texto)' : d ? 'var(--tinta)' : 'var(--tinta-3)', background: on ? 'transparent' : 'var(--papel)' }}
          >
            {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }} />}
            <span className="relative text-[12px] font-semibold" style={{ color: on ? 'var(--pilula-texto-2)' : 'var(--tinta-3)' }}>{DOW[dow(iso)]}</span>
            <span className="num relative text-[18px] font-semibold leading-none">{dayOf(iso)}</span>
            <span className="relative flex h-1.5 items-center gap-[3px]">
              {off ? <span className="h-1.5 w-3 rounded-full" style={{ background: on ? 'var(--pilula-texto-2)' : 'var(--linha)' }} /> : null}
              {vids.slice(0, 3).map((t, i) => {
                const done = t.type === 'video' && t.done;
                const rec = t.type === 'video' && !!t.recovery;
                const color = rec ? '#E59AC6' : on ? 'var(--pilula-ponto)' : 'var(--lirio-forte)';
                return <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: done ? color : 'transparent', boxShadow: done ? 'none' : `inset 0 0 0 1.5px ${color}` }} />;
              })}
              {iso === today && !on ? <span className="absolute -bottom-2.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full" style={{ background: 'var(--tinta)' }} /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
