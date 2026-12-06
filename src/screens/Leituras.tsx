import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { useStudy, usePlan } from '@/store/study';
import type { Plan } from '@/engine/plan';
import { BOOK_LIST, BOOK_OFFSET, READING_ORDER, TOTAL_PAGES, bibleName, bibleProjectHref, bookReportHref, currentBook } from '@/engine/content';
import { logTotal } from '@/engine/state';
import { dshort, plural } from '@/engine/dates';
import { Avatar } from '@/components/Nav';
import { Meter } from '@/components/ui';
import { Mana, cornerPlace } from '@/components/Mana';
import { LiMaisSheet } from '@/sheets/LiMaisSheet';

/** Dia previsto em que a leitura acumulada passa de `pos` (página ou capítulo). */
/* Vaso pequeno no alto, à direita: enche conforme o livro (ou a Bíblia) avança. */
const LEITURA_JAR = cornerPlace(92, 26);
/** Lugar do vaso ao lado das etiquetas, para o título começar embaixo dele. */
const JarSpace = () => <span aria-hidden="true" className="h-[96px] w-[80px] shrink-0" />;

function forecast(plan: Plan, type: 'livro' | 'biblia', pos: number): string | null {
  for (const d of plan.all) {
    for (const t of d.view) {
      if (t.type === type && (t.mode === 'task' || t.mode === 'today-done' || t.mode === 'log') && t.to >= pos && t.from < pos) return d.iso;
    }
  }
  return null;
}

export default function Leituras() {
  const [tab, setTab] = useState<'livros' | 'biblia'>('livros');
  const [sheet, setSheet] = useState<null | 'livro' | 'biblia'>(null);
  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-6">
      <header className="flex items-start justify-between gap-4 px-1 pt-2">
        <div className="grid gap-2">
          <h1 className="titulo text-[34px] md:text-[46px]">Leituras</h1>
          <p className="corpo text-[15.5px]" style={{ color: 'var(--tinta-2)' }}>Os 7 livros do ano e a trilha da Bíblia, no ritmo que cabe até o fim.</p>
        </div>
        <Avatar />
      </header>
      <div className="segmentado w-full max-w-[360px]" role="tablist" aria-label="Tipo de leitura">
        {(['livros', 'biblia'] as const).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)} className="flex-1">
            {tab === k && <motion.span layoutId="leituras-pill" className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
            <span className="relative">{k === 'livros' ? 'Livros' : 'Bíblia'}</span>
          </button>
        ))}
      </div>
      {tab === 'livros' ? <Livros onMore={() => setSheet('livro')} /> : <Biblia onMore={() => setSheet('biblia')} />}
      <LiMaisSheet open={!!sheet} onClose={() => setSheet(null)} initial={sheet || 'livro'} />
    </div>
  );
}

function Livros({ onMore }: { onMore: () => void }) {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const P = logTotal(state, 'pg');
  const cur = currentBook(P);
  const B = BOOK_LIST[cur];
  const inBook = Math.max(0, P - BOOK_OFFSET[cur]);
  const allDone = P >= TOTAL_PAGES;
  const pace = plan.pace.pg;

  const rows = useMemo(() => READING_ORDER.map((bk, i) => {
    const b = BOOK_LIST[bk], off = BOOK_OFFSET[bk];
    const read = Math.max(0, Math.min(b.pages, P - off));
    return { bk, i, b, read, done: read >= b.pages, end: read >= b.pages ? null : forecast(plan, 'livro', off + b.pages), start: read > 0 ? null : forecast(plan, 'livro', off + 1) };
  }), [plan, P]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="palco grid min-h-[300px] content-between gap-6 p-6 md:p-8" aria-label="Livro atual">
        <div className="absolute inset-0 -z-10"><Mana level={Math.min(1, inBook / B.pages)} place={LEITURA_JAR} /></div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag tag-livro">{allDone ? 'Todos lidos' : 'Lendo agora'}</span>
            <span className="tag tag-escura num">{READING_ORDER.indexOf(cur) + 1} de {READING_ORDER.length}</span>
          </div>
          <JarSpace />
        </div>
        <div className="grid gap-3">
          <h2 className="titulo max-w-[18ch] text-[30px] text-white md:text-[38px]">{B.t}</h2>
          <p className="text-[15px]" style={{ color: '#C9C4D6' }}>{B.a}</p>
          <div className="flex items-baseline gap-2">
            <span className="num titulo text-[44px] text-white">{inBook}</span>
            <span className="num text-[15px]" style={{ color: '#9B96AA' }}>de {B.pages} páginas</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full" style={{ background: 'rgb(255 255 255 / 0.12)' }} role="meter" aria-label="Páginas do livro atual" aria-valuemin={0} aria-valuemax={B.pages} aria-valuenow={inBook}>
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: (inBook / B.pages) * 100 + '%', background: 'linear-gradient(90deg, #F3E5B3, #F5C8E3)' }} />
          </div>
          <p className="text-[14px]" style={{ color: '#C9C4D6' }}>
            {pace.avg > 0 ? 'Ritmo de ' + pace.avg.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' páginas por dia' : 'Sem páginas pendentes'}{pace.endIso ? ' · fecha os 7 livros em ' + dshort(pace.endIso) : ''}.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={onMore} className="btn" style={{ background: '#F3E5B3', color: '#17161B' }}><Plus size={18} /> Li até a página…</button>
            <a href={bookReportHref(B.sem, B.c)} target="_blank" rel="noopener noreferrer" className="btn" style={{ background: 'rgb(255 255 255 / 0.12)', color: '#fff' }}>Relatório na BSSM <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </section>

      <section className="card grid content-start gap-1 p-3 md:p-4" aria-label="Ordem de leitura">
        <h2 className="subtitulo px-3 pb-2 pt-2 text-[19px]">Ordem de leitura</h2>
        <ol className="grid">
          {rows.map((r) => (
            <li key={r.bk} className="flex items-center gap-4 rounded-[20px] px-3 py-3" style={{ background: r.bk === cur && !allDone ? 'var(--nevoa)' : 'transparent' }}>
              <span className="num grid h-10 w-10 shrink-0 place-items-center rounded-full text-[14px] font-semibold" style={{ background: r.done ? 'var(--manteiga)' : 'var(--nevoa-2)', color: r.done ? '#17161B' : 'var(--tinta-2)' }} aria-hidden="true">
                {r.done ? <Check size={17} strokeWidth={2.8} /> : r.i + 1}
              </span>
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="truncate text-[15.5px] font-semibold">{r.b.t}</span>
                <span className="truncate text-[13px]" style={{ color: 'var(--tinta-2)' }}>
                  {r.b.a} · {r.b.pages} págs. · {r.done ? 'lido' : r.read > 0 ? 'termina ' + (r.end ? dshort(r.end) : '—') : 'começa ' + (r.start ? dshort(r.start) : '—')}
                </span>
                {!r.done && r.read > 0 && <Meter value={r.read} total={r.b.pages} tone="manteiga" label={'Progresso em ' + r.b.t} />}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Biblia({ onMore }: { onMore: () => void }) {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const C = Math.min(plan.refs.length, logTotal(state, 'ch'));
  const pace = plan.pace.ch;
  const next = plan.refs[C];

  const books = useMemo(() => {
    const m = new Map<number, { b: number; total: number; read: number; first: number }>();
    plan.refs.forEach(([b], i) => {
      const e = m.get(b) || { b, total: 0, read: 0, first: i };
      e.total++;
      if (i < C) e.read++;
      m.set(b, e);
    });
    return [...m.values()].sort((a, z) => a.first - z.first);
  }, [plan.refs, C]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="palco grid min-h-[300px] content-between gap-6 p-6 md:p-8" aria-label="Posição na Bíblia">
        <div className="absolute inset-0 -z-10"><Mana level={C / plan.refs.length} place={LEITURA_JAR} /></div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag tag-biblia">{state.track === 'full' ? 'Bíblia inteira' : 'Trilha BSSM'}</span>
            <span className="tag tag-escura num">{Math.round((C / plan.refs.length) * 100)}%</span>
          </div>
          <JarSpace />
        </div>
        <div className="grid gap-3">
          <h2 className="titulo text-[34px] text-white md:text-[42px]">{next ? bibleName(next[0]) + ' ' + next[1] : 'Tudo lido.'}</h2>
          <p className="-mt-1 text-[15px]" style={{ color: '#C9C4D6' }}>{next ? 'é o próximo capítulo.' : 'Trilha completa.'}</p>
          <div className="flex items-baseline gap-2">
            <span className="num titulo text-[44px] text-white">{C}</span>
            <span className="num text-[15px]" style={{ color: '#9B96AA' }}>de {plan.refs.length} capítulos</span>
          </div>
          <p className="text-[14px]" style={{ color: '#C9C4D6' }}>
            {pace.avg > 0 ? 'Ritmo de ' + pace.avg.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' capítulos por dia' : 'Sem capítulos pendentes'}{pace.endIso ? ' · termina em ' + dshort(pace.endIso) : ''}.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={onMore} className="btn" style={{ background: '#BFD0F6', color: '#17161B' }}><Plus size={18} /> Li mais capítulos</button>
            {next && <a href={bibleProjectHref(bibleName(next[0]))} target="_blank" rel="noopener noreferrer" className="btn" style={{ background: 'rgb(255 255 255 / 0.12)', color: '#fff' }}>BibleProject <ArrowUpRight size={16} /></a>}
          </div>
        </div>
      </section>

      <section className="card grid content-start gap-3 p-5 md:p-6" aria-label="Livros da trilha">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="subtitulo text-[19px]">Livros da trilha</h2>
          <span className="text-[13px]" style={{ color: 'var(--tinta-3)' }}>{plural(books.filter((b) => b.read >= b.total).length, 'completo', 'completos')} de {books.length}</span>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {books.map((b) => {
            const pct = b.read / b.total;
            return (
              <li key={b.b} className="relative overflow-hidden rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: 'var(--nevoa)', color: pct >= 1 ? '#17161B' : 'var(--tinta-2)' }} title={bibleName(b.b) + ': ' + b.read + ' de ' + b.total}>
                <span className="absolute inset-y-0 left-0" style={{ width: pct * 100 + '%', background: 'var(--pervinca)' }} aria-hidden="true" />
                <span className="relative">{bibleName(b.b)} <span className="num font-medium opacity-70">{b.read}/{b.total}</span></span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
