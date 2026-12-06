import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CalendarClock, Check, ChevronLeft, ChevronRight, Plus, Undo2 } from 'lucide-react';
import { useStudy, usePlan } from '@/store/study';
import type { Day, Plan as PlanT } from '@/engine/plan';
import { addDays, dayOf, diffDays, dow, dshort, dfull, dur, isIso, MON, monthOf, yearOf, MONTHS } from '@/engine/dates';
import { KIND_LABEL } from '@/engine/content';
import { markVideo, unmarkVideo, setExtra } from '@/engine/actions';
import { videoNote, type VideoTask } from '@/lib/describe';
import { FlipText } from '@/components/FlipDate';
import { ReadCard } from '@/components/ReadCard';
import { NaoConsigoSheet } from '@/sheets/NaoConsigoSheet';
import { Avatar } from '@/components/Nav';

const KIND_CLASS = { aula: 'tag-aula', papo: 'tag-papo', sp: 'tag-sp' } as const;

export default function Plano() {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  const [params, setParams] = useSearchParams();
  const q = params.get('dia');
  const fallback = today >= plan.startISO && today <= plan.endISO ? today : plan.startISO;
  const sel = isIso(q) && plan.byIso[q] ? q : fallback;
  const [miss, setMiss] = useState<string | null>(null);

  const monthKey = (iso: string) => iso.slice(0, 7);
  const months = useMemo(() => plan.months.map((M) => monthKey(M.startIso)), [plan.months]);
  const mi = Math.max(0, months.indexOf(monthKey(sel)));
  const pick = (iso: string) => setParams({ dia: iso }, { replace: true });
  const goMonth = (k: number) => {
    const M = plan.months[k];
    if (!M) return;
    const inMonth = M.days.find((d) => d.iso === today);
    pick(inMonth ? today : M.days[0].iso);
  };

  const done = plan.blocks.filter((b) => state.done[b.id]).length;

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-6">
      <header className="flex items-start justify-between gap-4 px-1 pt-2">
        <div className="grid gap-2">
          <h1 className="titulo text-[34px] md:text-[46px]">Plano</h1>
          <p className="corpo text-[15.5px]" style={{ color: 'var(--tinta-2)' }}>
            {dshort(plan.startISO)} a {dshort(plan.endISO)} · <span className="num">{done}</span> de <span className="num">{plan.blocks.length}</span> peças feitas
          </p>
        </div>
        <Avatar />
      </header>

      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0" style={{ scrollbarWidth: 'none' }}>
        <div role="tablist" aria-label="Meses" className="flex w-max gap-1.5">
          {plan.months.map((M, k) => {
            const on = k === mi;
            return (
              <button key={M.startIso} role="tab" aria-selected={on} type="button" onClick={() => goMonth(k)} className="relative min-h-11 rounded-full px-4 text-[14.5px] font-semibold" style={{ color: on ? 'var(--pilula-texto)' : 'var(--tinta-2)', background: on ? 'transparent' : 'var(--papel)' }}>
                {on && <motion.span layoutId="mes-pill" className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }} />}
                <span className="relative">{MON[monthOf(M.startIso)][0].toUpperCase() + MON[monthOf(M.startIso)].slice(1)}{monthOf(M.startIso) === 0 ? ' ' + String(yearOf(M.startIso)).slice(2) : ''}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <Calendar plan={plan} monthIdx={mi} sel={sel} today={today} onPick={pick} onPrev={() => goMonth(mi - 1)} onNext={() => goMonth(mi + 1)} />
        <DayDetail plan={plan} iso={sel} onMiss={() => setMiss(sel)} onStep={(n) => { const nx = addDays(sel, n); if (plan.byIso[nx]) pick(nx); }} />
      </div>

      <NaoConsigoSheet open={!!miss} onClose={() => setMiss(null)} iso={miss || today} />
    </div>
  );
}

/* ---------------- Calendário do mês ---------------- */

function Calendar({ plan, monthIdx, sel, today, onPick, onPrev, onNext }: { plan: PlanT; monthIdx: number; sel: string; today: string; onPick: (iso: string) => void; onPrev: () => void; onNext: () => void }) {
  const M = plan.months[monthIdx];
  const first = M.startIso.slice(0, 8) + '01';
  const lead = (dow(first) + 6) % 7;
  const daysInMonth = new Date(Date.UTC(yearOf(first), monthOf(first) + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => addDays(first, i))];
  while (cells.length % 7) cells.push(null);
  // tira as semanas inteiras fora do plano (antes do começo ou depois do fim)
  for (let r = cells.length - 7; r >= 0; r -= 7) {
    if (!cells.slice(r, r + 7).some((c) => c && plan.byIso[c])) cells.splice(r, 7);
  }
  const title = MONTHS[monthOf(first)][0].toUpperCase() + MONTHS[monthOf(first)].slice(1) + ' ' + yearOf(first);

  return (
    <section className="card grid content-start gap-4 p-4 md:p-6" aria-label={'Calendário de ' + title}>
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="subtitulo text-[21px]">{title}</h2>
        <div className="flex gap-1.5">
          <button type="button" onClick={onPrev} disabled={monthIdx === 0} aria-label="Mês anterior" className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-30" style={{ background: 'var(--nevoa)' }}><ChevronLeft size={19} /></button>
          <button type="button" onClick={onNext} disabled={monthIdx === plan.months.length - 1} aria-label="Próximo mês" className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-30" style={{ background: 'var(--nevoa)' }}><ChevronRight size={19} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[12px] font-semibold" style={{ color: 'var(--tinta-3)' }} aria-hidden="true">
        {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1" role="grid">
        {cells.map((iso, i) => (iso ? <Cell key={iso} plan={plan} iso={iso} on={iso === sel} today={today} onPick={onPick} /> : <span key={'v' + i} />))}
      </div>
      <Legend />
    </section>
  );
}

function Cell({ plan, iso, on, today, onPick }: { plan: PlanT; iso: string; on: boolean; today: string; onPick: (iso: string) => void }) {
  const d = plan.byIso[iso];
  if (!d) return <span className="grid aspect-square place-items-center rounded-[16px] text-[14px]" style={{ color: 'var(--linha)' }} aria-hidden="true">{dayOf(iso)}</span>;
  const vids = d.view.filter((t): t is VideoTask => t.type === 'video');
  const kind = d.view.find((t) => t.type === 'respiro' || t.type === 'feriado' || t.type === 'folga' || t.type === 'livre' || t.type === 'domingo')?.type;
  const past = iso < today;
  const missed = past && vids.some((t) => !t.done);
  let bg = 'transparent';
  if (kind === 'respiro' || kind === 'livre') bg = 'var(--lirio-claro)';
  if (kind === 'feriado') bg = 'color-mix(in srgb, var(--manteiga) 55%, transparent)';
  if (kind === 'folga') bg = 'var(--nevoa-2)';
  const allDone = vids.length > 0 && vids.every((t) => t.done);
  return (
    <button
      type="button" role="gridcell" aria-selected={on} onClick={() => onPick(iso)}
      aria-label={dfull(iso) + (vids.length ? ', ' + vids.length + (vids.length > 1 ? ' aulas' : ' aula') + (allDone ? ' feitas' : '') : kind === 'respiro' ? ', respiro' : kind === 'feriado' ? ', feriado' : '')}
      className="relative grid aspect-square place-items-center rounded-[14px] transition-colors"
      style={{ background: on ? 'transparent' : bg, color: on ? 'var(--pilula-texto)' : d.dow === 0 ? 'var(--tinta-3)' : 'var(--tinta)' }}
    >
      {on && <motion.span layoutId="cal-sel" className="absolute inset-0 rounded-[16px]" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
      {iso === today && !on && <span className="absolute inset-[3px] rounded-[13px]" style={{ boxShadow: 'inset 0 0 0 1.5px var(--tinta)' }} />}
      <span className="num relative text-[15px] font-semibold leading-none md:text-[16px]">{dayOf(iso)}</span>
      <span className="absolute bottom-[18%] flex gap-[3px]">
        {past && d.base === 'video' && !vids.length && <span className="h-[5px] w-[9px] rounded-full" style={{ background: 'var(--alerta)', opacity: 0.55 }} title="Aula remarcada" />}
        {vids.slice(0, 3).map((t, i) => {
          const c = t.recovery ? '#E59AC6' : on ? 'var(--pilula-ponto)' : 'var(--lirio-forte)';
          return <span key={i} className="h-[5px] w-[5px] rounded-full" style={{ background: t.done ? c : 'transparent', boxShadow: t.done ? 'none' : `inset 0 0 0 1.4px ${missed ? 'var(--alerta)' : c}` }} />;
        })}
      </span>
    </button>
  );
}

function Legend() {
  const item = (el: React.ReactNode, label: string) => <span className="inline-flex items-center gap-1.5">{el}{label}</span>;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 px-1 pt-1 text-[12.5px]" style={{ color: 'var(--tinta-2)' }}>
      {item(<span className="h-2 w-2 rounded-full" style={{ background: 'var(--lirio-forte)' }} />, 'aula feita')}
      {item(<span className="h-2 w-2 rounded-full" style={{ boxShadow: 'inset 0 0 0 1.5px var(--lirio-forte)' }} />, 'a fazer')}
      {item(<span className="h-2 w-2 rounded-full" style={{ background: '#E59AC6' }} />, 'recuperação')}
      {item(<span className="h-3 w-4 rounded-[5px]" style={{ background: 'var(--lirio-claro)' }} />, 'respiro')}
      {item(<span className="h-3 w-4 rounded-[5px]" style={{ background: 'color-mix(in srgb, var(--manteiga) 55%, transparent)' }} />, 'feriado')}
      {item(<span className="h-[5px] w-[9px] rounded-full" style={{ background: 'var(--alerta)', opacity: 0.55 }} />, 'aula que passou')}
    </div>
  );
}

/* ---------------- Detalhe do dia ---------------- */

function DayDetail({ plan, iso, onMiss, onStep }: { plan: PlanT; iso: string; onMiss: () => void; onStep: (n: number) => void }) {
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  const commit = useStudy((s) => s.commit);
  const d = plan.byIso[iso];
  if (!d) return null;
  const vids = d.view.filter((t): t is VideoTask => t.type === 'video');
  const marker = d.view.find((t) => t.type !== 'video' && t.type !== 'biblia' && t.type !== 'livro');
  const future = iso >= today;
  const rel = iso === today ? 'Hoje' : diffDays(today, iso) === 1 ? 'Amanhã' : diffDays(today, iso) === -1 ? 'Ontem' : null;
  const extra = state.extra[iso] || 0;
  const behind = plan.vStatus.late > 0 || plan.vStatus.unplaced > 0;
  const canExtra = future && d.dow !== 0 && d.base !== 'feriado' && !state.off[iso] && (behind || extra > 0);
  const limit = d.dow === 6 ? state.saturdayMax : 2;

  const mark = (id: string, title: string) => commit(markVideo(state, id, today), { kind: 'video', summary: title + ' feita.' });
  const unmark = (id: string, title: string) => commit(unmarkVideo(state, id), { kind: 'video_undo', summary: title + ' desmarcada.' });
  const addExtra = () => commit(setExtra(state, iso, extra + 1), { kind: 'recuperar', summary: 'Aula a mais em ' + dshort(iso) + '.' });
  const removeExtra = () => commit(setExtra(state, iso, 0), { kind: 'recuperar', summary: 'Aula a mais retirada de ' + dshort(iso) + '.' });

  return (
    <section className="grid content-start gap-4 lg:sticky lg:top-4" aria-label={'Dia ' + dfull(iso)}>
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="grid min-w-0">
          <h2 className="subtitulo text-[23px]"><FlipText text={dfull(iso)[0].toUpperCase() + dfull(iso).slice(1)} /></h2>
          {rel && <span className="text-[14px] font-semibold" style={{ color: 'var(--lirio-forte)' }}>{rel}</span>}
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => onStep(-1)} aria-label="Dia anterior" className="grid h-11 w-11 place-items-center rounded-full" style={{ background: 'var(--papel)' }}><ChevronLeft size={19} /></button>
          <button type="button" onClick={() => onStep(1)} aria-label="Próximo dia" className="grid h-11 w-11 place-items-center rounded-full" style={{ background: 'var(--papel)' }}><ChevronRight size={19} /></button>
        </div>
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={iso} className="grid gap-3" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ type: 'spring', bounce: 0, duration: 0.32 }}>
          {vids.map((t) => {
            const title = t.block.title.replace(/^(Sessão Principal|Papo de Mesa) · /, '');
            const note = videoNote(t, d);
            return (
              <article key={t.block.id} className={`grid gap-3 rounded-[24px] p-5 ${t.done ? 'card' : 'palco'}`} style={t.done ? undefined : { color: '#F4F2F8' }}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`tag ${KIND_CLASS[t.block.kind]}`}>{KIND_LABEL[t.block.kind]}</span>
                  <span className={`tag num ${t.done ? 'tag-neutra' : 'tag-escura'}`}>{dur(t.block.secs)}</span>
                  {t.recovery && <span className="tag" style={{ background: 'var(--rosa)' }}>{t.recovery === 'respiro' ? 'No respiro' : 'Porção dobrada'}</span>}
                  {t.done && <span className="tag" style={{ background: 'var(--lirio)' }}><Check size={13} strokeWidth={3} /> Feita</span>}
                </div>
                <h3 className="subtitulo text-[20px]">{title}</h3>
                <p className="corpo text-[14px]" style={{ color: t.done ? 'var(--tinta-2)' : '#C9C4D6' }}>
                  {t.block.by ? t.block.by + ' · ' : ''}{t.block.note}
                  {note && <span style={{ color: t.done ? 'var(--lirio-forte)' : '#F5C8E3' }}> · {note}</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a href={t.block.href} target="_blank" rel="noopener noreferrer" className={`btn ${t.done ? 'btn-claro' : ''}`} style={t.done ? undefined : { background: 'rgb(255 255 255 / 0.12)', color: '#fff' }}>Abrir na BSSM <ArrowUpRight size={16} /></a>
                  {t.done ? (
                    <button type="button" className="btn btn-fantasma" onClick={() => unmark(t.block.id, title)}><Undo2 size={16} /> Desmarcar</button>
                  ) : (
                    <button type="button" className="btn" style={{ background: '#C8BCF4', color: '#17161B' }} onClick={() => mark(t.block.id, title)}><Check size={17} strokeWidth={2.6} /> {iso > today ? 'Fiz adiantado' : 'Feita'}</button>
                  )}
                </div>
              </article>
            );
          })}

          {marker && <Marker t={marker} />}

          <ReadCard plan={plan} day={d} type="biblia" />
          <ReadCard plan={plan} day={d} type="livro" />

          {(future && d.dow !== 0 && (vids.some((t) => !t.done) || state.off[iso])) || canExtra ? (
            <div className="grid gap-2">
              {future && d.dow !== 0 && (vids.some((t) => !t.done) || state.off[iso]) && (
                <button type="button" onClick={onMiss} className="flex min-h-14 items-center justify-between gap-3 rounded-[22px] px-5 text-left text-[15px] font-semibold" style={{ background: 'var(--nevoa-2)' }}>
                  <span>{state.off[iso] ? 'Voltar este dia ao plano' : 'Não vou conseguir neste dia'}</span>
                  <CalendarClock size={20} />
                </button>
              )}
              {canExtra && (
                extra > 0 ? (
                  <button type="button" onClick={removeExtra} className="flex min-h-14 items-center justify-between gap-3 rounded-[22px] px-5 text-left text-[15px] font-semibold" style={{ background: 'var(--rosa-claro)' }}>
                    <span>Tirar a aula a mais deste dia</span><Undo2 size={19} />
                  </button>
                ) : vids.length < limit ? (
                  <button type="button" onClick={addExtra} className="flex min-h-14 items-center justify-between gap-3 rounded-[22px] px-5 text-left text-[15px] font-semibold" style={{ background: 'var(--rosa-claro)' }}>
                    <span className="grid"><span>Recuperar aqui: uma aula a mais</span><span className="text-[13px] font-medium" style={{ color: 'var(--tinta-2)' }}>Puxa a próxima peça atrasada para este dia</span></span><Plus size={20} />
                  </button>
                ) : null
              )}
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function Marker({ t }: { t: Day['view'][number] }) {
  const map: Record<string, { title: string; text: string; bg: string }> = {
    respiro: { title: 'Dia de respiro', text: 'Sem aula. Serve para descansar ou recuperar uma aula atrasada.', bg: 'var(--lirio-claro)' },
    livre: { title: 'Dia livre que você ganhou', text: 'Você adiantou aulas, então este dia ficou sem aula.', bg: 'var(--lirio-claro)' },
    feriado: { title: t.type === 'feriado' ? t.name : 'Feriado', text: 'Sem aula. Fica só a leitura.', bg: 'color-mix(in srgb, var(--manteiga) 55%, var(--papel))' },
    folga: { title: 'Você avisou que não dá', text: t.type === 'folga' && t.off === 'all' ? 'Dia todo livre: a leitura foi para os próximos dias.' : 'Sem aula; a leitura continua, se der.', bg: 'var(--nevoa-2)' },
    domingo: { title: 'Domingo', text: t.type === 'domingo' && !t.free ? 'Só o livro.' : 'Dia de descanso.', bg: 'var(--papel)' },
    vazio: { title: 'Sem aula', text: 'Nada marcado para este dia.', bg: 'var(--papel)' },
  };
  const m = map[t.type];
  if (!m) return null;
  return (
    <div className="grid gap-1 rounded-[24px] p-5" style={{ background: m.bg }}>
      <p className="subtitulo text-[18px]">{m.title}</p>
      <p className="corpo text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>{m.text}</p>
    </div>
  );
}
