import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import { useStudy, usePlan } from '@/store/study';
import { computePlan } from '@/engine/plan';
import { comparePlans, readTo, bookPageTarget } from '@/engine/actions';
import { logTotal } from '@/engine/state';
import { BOOK_LIST, BOOK_OFFSET, READING_ORDER, currentBook, fmtRefs } from '@/engine/content';
import { dshort, plural } from '@/engine/dates';
import { tap } from '@/lib/haptics';

/* "Li mais": ela conta até onde chegou e vê na hora como ficam os próximos dias. */

type Kind = 'livro' | 'biblia';

export function LiMaisSheet({ open, onClose, initial = 'livro' }: { open: boolean; onClose: () => void; initial?: Kind }) {
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  const commit = useStudy((s) => s.commit);
  const plan = usePlan();
  const [kind, setKind] = useState<Kind>(initial);

  const P = logTotal(state, 'pg');
  const C = logTotal(state, 'ch');
  const [book, setBook] = useState(() => currentBook(P));
  const [page, setPage] = useState(0);
  const [chapters, setChapters] = useState(1);

  useEffect(() => {
    if (!open) return;
    setKind(initial);
    const bk = currentBook(P);
    setBook(bk);
    setPage(Math.min(BOOK_LIST[bk].pages, P - BOOK_OFFSET[bk] + (plan.pace.pg.todayTarget || 10)));
    setChapters(Math.max(1, plan.pace.ch.todayTarget || 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const B = BOOK_LIST[book];
  const pageTarget = bookPageTarget(book, page);
  const chTarget = Math.min(plan.refs.length, C + chapters);
  const target = kind === 'livro' ? pageTarget : chTarget;
  const key = kind === 'livro' ? 'pg' : 'ch';
  const current = kind === 'livro' ? P : C;

  const preview = useMemo(() => {
    if (target === current) return null;
    const next = readTo(state, key, target, today);
    const after = computePlan(next, today);
    return { next, change: comparePlans(plan, after) };
  }, [state, key, target, current, today, plan]);

  const delta = target - current;
  const c = preview?.change[key];
  const unit = kind === 'livro' ? ['página', 'páginas'] : ['capítulo', 'capítulos'];

  const save = () => {
    if (!preview) return;
    tap('sucesso');
    const what = kind === 'livro'
      ? (delta > 0 ? 'Livro: ' + B.t + ' até a página ' + page : 'Livro corrigido para ' + B.t + ', página ' + page)
      : (delta > 0 ? 'Bíblia: ' + fmtRefs(plan.refs.slice(C, chTarget)) : 'Bíblia corrigida');
    commit(preview.next, { kind: 'leitura', summary: what });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Li mais hoje" description="Conte até onde chegou. O plano redistribui o resto até o fim.">
      <div className="grid gap-5">
        <div className="segmentado w-full" role="group" aria-label="O que você leu">
          {(['livro', 'biblia'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="flex-1">
              {kind === k && <motion.span layoutId="li-mais-pill" className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
              <span className="relative">{k === 'livro' ? 'Livro' : 'Bíblia'}</span>
            </button>
          ))}
        </div>

        {kind === 'livro' ? (
          <div className="grid gap-4">
            <label className="campo">
              <span>Livro</span>
              <select className="entrada" value={book} onChange={(e) => { const bk = Number(e.target.value); setBook(bk); setPage(Math.min(BOOK_LIST[bk].pages, Math.max(0, P - BOOK_OFFSET[bk]))); }}>
                {READING_ORDER.map((bk) => <option key={bk} value={bk}>{BOOK_LIST[bk].t}</option>)}
              </select>
            </label>
            <label className="campo">
              <span>Li até a página</span>
              <div className="flex items-center gap-3">
                <Stepper value={page} min={0} max={B.pages} onChange={setPage} label="página" />
                <span className="num text-[14px]" style={{ color: 'var(--tinta-3)' }}>de {B.pages}</span>
              </div>
            </label>
          </div>
        ) : (
          <div className="grid gap-3">
            <span className="text-[13.5px] font-semibold" style={{ color: 'var(--tinta-2)' }}>Quantos capítulos a mais</span>
            <Stepper value={chapters} min={1} max={Math.max(1, plan.refs.length - C)} onChange={setChapters} label="capítulos" />
            <p className="corpo text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>{fmtRefs(plan.refs.slice(C, chTarget)) || 'Você já leu toda a trilha.'}</p>
          </div>
        )}

        <div className="rounded-[22px] p-4" style={{ background: 'var(--lirio-claro)' }} aria-live="polite">
          {!preview ? (
            <p className="text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>É exatamente onde o plano já está.</p>
          ) : (
            <div className="grid gap-3">
              <p className="subtitulo text-[17px]">
                {delta > 0 ? '+' + plural(delta, unit[0], unit[1]) + ' registradas hoje' : plural(-delta, unit[0], unit[1]) + ' a menos (correção)'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Compare label="Próximo dia" before={c?.nextBefore} after={c?.nextAfter} unit={unit} />
                <Compare label="Média por dia" before={c?.avgBefore} after={c?.avgAfter} unit={unit} decimals />
              </div>
              {c?.endAfter && c.endAfter !== c.endBefore && <p className="text-[13.5px]" style={{ color: 'var(--tinta-2)' }}>Última leitura passa de {c.endBefore ? dshort(c.endBefore) : '—'} para {dshort(c.endAfter)}.</p>}
            </div>
          )}
        </div>

        <Button onClick={save} disabled={!preview} className="w-full" data-autofocus>Salvar leitura</Button>
      </div>
    </Sheet>
  );
}

function Compare({ label, before, after, unit, decimals }: { label: string; before?: number | null; after?: number | null; unit: string[]; decimals?: boolean }) {
  const f = (n?: number | null) => (n == null ? '—' : decimals ? n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : String(n));
  return (
    <div className="rounded-[16px] p-3" style={{ background: 'var(--papel)' }}>
      <p className="text-[12.5px] font-semibold" style={{ color: 'var(--tinta-3)' }}>{label}</p>
      <p className="num mt-1 flex items-baseline gap-1.5">
        <span className="text-[14px] line-through" style={{ color: 'var(--tinta-3)' }}>{f(before)}</span>
        <span className="text-[22px] font-semibold tracking-tight">{f(after)}</span>
        <span className="text-[12.5px]" style={{ color: 'var(--tinta-2)' }}>{after === 1 ? unit[0] : unit[1]}</span>
      </p>
    </div>
  );
}

export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  const set = (n: number) => onChange(Math.max(min, Math.min(max, Math.round(n || 0))));
  return (
    <div className="flex items-center gap-2 rounded-full p-1.5" style={{ background: 'var(--nevoa)' }}>
      <button type="button" aria-label={'Menos ' + label} onClick={() => { tap('leve'); set(value - 1); }} disabled={value <= min} className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-40" style={{ background: 'var(--papel)' }}><Minus size={18} /></button>
      <input type="number" inputMode="numeric" aria-label={label} className="num w-16 bg-transparent text-center text-[22px] font-semibold outline-none" value={value} min={min} max={max} onChange={(e) => set(Number(e.target.value))} onFocus={(e) => e.target.select()} />
      <button type="button" aria-label={'Mais ' + label} onClick={() => { tap('leve'); set(value + 1); }} disabled={value >= max} className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-40" style={{ background: 'var(--papel)' }}><Plus size={18} /></button>
    </div>
  );
}
