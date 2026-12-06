import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CalendarClock, CloudOff, Sparkles } from 'lucide-react';
import { useStudy, usePlan, firstName } from '@/store/study';
import { Stage, dayPieces, onStage, type Piece } from '@/components/Stage';
import { WeekStrip } from '@/components/WeekStrip';
import { ReadCard } from '@/components/ReadCard';
import { Avatar } from '@/components/Nav';
import { Button } from '@/components/ui';
import { LiMaisSheet } from '@/sheets/LiMaisSheet';
import { NaoConsigoSheet } from '@/sheets/NaoConsigoSheet';
import { headline, markVideo, readTo, suggestEnd, undoDayLog, unmarkVideo } from '@/engine/actions';
import { dayProgress, greeting } from '@/lib/describe';
import { DOW_LONG, dayOf, diffDays, dow, dshort, dur, MONTHS, monthOf, plural } from '@/engine/dates';
import { KIND_LABEL } from '@/engine/content';

const TONE: Record<string, { bg: string; fg: string }> = {
  ok: { bg: 'var(--papel)', fg: 'var(--ok)' },
  ahead: { bg: 'var(--lirio-claro)', fg: 'var(--lirio-forte)' },
  late: { bg: 'var(--rosa-claro)', fg: 'var(--tinta)' },
  warn: { bg: 'var(--alerta-claro)', fg: 'var(--alerta)' },
  before: { bg: 'var(--papel)', fg: 'var(--tinta-2)' },
  over: { bg: 'var(--papel)', fg: 'var(--tinta-2)' },
};

export default function Hoje() {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  const name = useStudy((s) => s.name);
  const sync = useStudy((s) => s.sync);
  const commit = useStudy((s) => s.commit);
  const nav = useNavigate();
  const [liMais, setLiMais] = useState<null | 'livro' | 'biblia'>(null);
  const [miss, setMiss] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const before = today < plan.startISO;
  const over = today > plan.endISO;
  const dayIso = before ? plan.startISO : today;
  const day = plan.byIso[dayIso];
  const prog = dayProgress(day);
  const head = headline(plan);
  const tone = TONE[head.tone];
  const ext = head.tone === 'warn' ? suggestEnd(state, today) : null;
  const pieces = dayPieces(day);
  const stage = onStage(pieces, focus);
  const nextUp = pieces.filter((p) => !p.done && p.key !== stage?.key);
  const pendingVideo = pieces.some((p) => p.type === 'video' && !p.done);
  const pendingRead = pieces.some((p) => p.type !== 'video' && !p.done);

  const done = (id: string) => {
    const b = plan.blocks.find((x) => x.id === id);
    commit(markVideo(state, id, today), { kind: 'video', summary: (b ? KIND_LABEL[b.kind] + ': ' + b.title : 'Aula') + ' feita.' }, { toast: false });
  };
  const undo = (id: string) => {
    const b = plan.blocks.find((x) => x.id === id);
    commit(unmarkVideo(state, id), { kind: 'video_undo', summary: (b ? b.title : 'Aula') + ' desmarcada.' }, { toast: false });
  };
  // o palco já mostra o que mudou e oferece desfazer: sem aviso extra aqui
  const read = (k: 'biblia' | 'livro', to: number) => {
    const key = k === 'livro' ? 'pg' : 'ch';
    commit(readTo(state, key, to, today), { kind: 'leitura', summary: key === 'pg' ? 'Livro do dia lido.' : 'Bíblia do dia lida.' }, { toast: false });
  };
  const unread = (k: 'biblia' | 'livro') => {
    const key = k === 'livro' ? 'pg' : 'ch';
    commit(undoDayLog(state, today, key), { kind: 'leitura_undo', summary: 'Leitura de hoje desfeita (' + (key === 'pg' ? 'livro' : 'Bíblia') + ').' }, { toast: false });
  };
  const startToday = () => commit({ ...state, start: today }, { kind: 'ajuste', summary: 'Plano começou hoje, ' + dshort(today) + '.' });
  const extend = () => ext && commit({ ...state, end: ext }, { kind: 'ajuste', summary: 'Fim do plano estendido para ' + dshort(ext) + '.' });

  const dateTitle = (DOW_LONG[dow(today)][0].toUpperCase() + DOW_LONG[dow(today)].slice(1)) + ', ' + dayOf(today) + ' de ' + MONTHS[monthOf(today)];
  const showMiss = !before && !over && (pendingVideo || pendingRead || !!state.off[today]);
  const missBtn = (cls: string) => showMiss && (
    <motion.button
      type="button" onClick={() => setMiss(true)} whileTap={{ scale: 0.98 }}
      className={`min-h-14 items-center justify-between gap-3 rounded-[22px] px-5 py-3 text-left text-[15px] font-semibold ${cls}`}
      style={{ background: 'var(--papel)', color: 'var(--tinta)' }}
    >
      <span className="grid gap-0.5">
        <span>{state.off[today] ? 'Você avisou que hoje não dá' : 'Hoje não vai dar?'}</span>
        <span className="text-[13px] font-medium" style={{ color: 'var(--tinta-2)' }}>
          {state.off[today] ? 'Toque para voltar ao plano' : pendingVideo ? 'Remarque a aula sem bagunçar o resto' : 'Libere a leitura de hoje e o plano se ajusta'}
        </span>
      </span>
      <CalendarClock size={20} className="shrink-0" />
    </motion.button>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 md:gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-x-8 lg:gap-y-6">
      <header className="flex items-center justify-between gap-4 px-1 pt-1 lg:col-start-1 lg:row-start-1">
        <div className="grid min-w-0 gap-1">
          <p className="text-[14.5px] font-medium" style={{ color: 'var(--tinta-2)' }}>
            {greeting()}{name ? ', ' + firstName(name) : ''}.
            {sync === 'offline' && <span className="ml-2 inline-flex items-center gap-1 text-[13px]" style={{ color: 'var(--tinta-3)' }}><CloudOff size={14} /> sem internet, salvo aqui</span>}
          </p>
          <h1 className="titulo text-[clamp(22px,7vw,30px)] [text-wrap:nowrap]! md:text-[40px]">{dateTitle}</h1>
        </div>
        <Avatar />
      </header>

      {/* semana e situação: embaixo do título no celular, coluna da direita no computador */}
      <section aria-label="Esta semana" className="grid gap-3 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-4 lg:row-start-1">
        <div className="hidden items-end justify-between px-1 lg:flex">
          <h2 className="subtitulo text-[19px]">{MONTHS[monthOf(dayIso)][0].toUpperCase() + MONTHS[monthOf(dayIso)].slice(1)}</h2>
          <Link to="/plano" className="inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold" style={{ color: 'var(--tinta-2)' }}>Ver plano <ArrowUpRight size={15} /></Link>
        </div>
        {!over && <WeekStrip plan={plan} selected={dayIso} today={today} onPick={(iso) => nav('/plano?dia=' + iso)} />}
        <p className="flex px-1">
          <span className="inline-flex items-center gap-1.5 rounded-[12px] px-3 py-1.5 text-[13.5px] font-semibold leading-snug" style={{ background: tone.bg, color: tone.fg }}>{head.text}</span>
        </p>
        {ext && (
          <div className="grid gap-3 rounded-[22px] p-4" style={{ background: 'var(--alerta-claro)' }}>
            <p className="corpo text-[14.5px]" style={{ color: 'var(--alerta)' }}>Estendendo o fim para {dshort(ext)} tudo volta a caber.</p>
            <Button variant="escuro" onClick={extend} className="w-fit">Estender até {dshort(ext)}</Button>
          </div>
        )}
        {missBtn('hidden lg:flex')}
      </section>

      {over ? (
        <div className="lg:col-start-1"><Fim /></div>
      ) : day ? (
        <div className="lg:col-start-1">
          <Stage
            plan={plan} day={day} level={prog.level} preview={before}
            focus={focus} onFocus={setFocus}
            onDone={done} onUndo={undo} onRead={read} onUnread={unread} onMore={(k) => setLiMais(k)}
          />
        </div>
      ) : null}

      {before && (
        <div className="card flex flex-wrap items-center gap-4 p-5 lg:col-start-1">
          <div className="grid flex-1 gap-1">
            <p className="subtitulo text-[18px]">Começa em {plural(Math.max(1, diffDays(today, plan.startISO)), 'dia', 'dias')}.</p>
            <p className="text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>Essa é a primeira porção, de {dshort(plan.startISO)}. Se quiser, o plano começa hoje.</p>
          </div>
          <Button variant="lirio" onClick={startToday}><Sparkles size={18} /> Começar hoje</Button>
        </div>
      )}

      {!over && day && !before && nextUp.length > 0 && (
        <section aria-label="A seguir" className="grid gap-3 lg:col-start-1">
          <h2 className="subtitulo px-1 text-[19px]">A seguir</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {nextUp.map((p) => (
                <motion.div key={p.key} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }}>
                  {p.type === 'video'
                    ? <NextVideo p={p} onPick={() => { setFocus(p.key); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
                    : <ReadCard plan={plan} day={day} type={p.type} interactive onDone={(to) => read(p.type, to)} onMore={() => setLiMais(p.type)} onUndo={() => unread(p.type)} />}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      )}

      {missBtn('flex lg:hidden')}

      <LiMaisSheet open={!!liMais} onClose={() => setLiMais(null)} initial={liMais || 'livro'} />
      <NaoConsigoSheet open={miss} onClose={() => setMiss(false)} iso={today} />
    </div>
  );
}

function NextVideo({ p, onPick }: { p: Extract<Piece, { type: 'video' }>; onPick: () => void }) {
  const b = p.task.block;
  return (
    <button type="button" onClick={onPick} className="card grid w-full gap-3 p-5 text-left" aria-label={'Pôr no palco: ' + b.title}>
      <span className="flex items-center justify-between gap-3">
        <span className={`tag tag-${b.kind}`}>{KIND_LABEL[b.kind]}</span>
        <span className="num text-[13px] font-semibold" style={{ color: 'var(--tinta-3)' }}>{dur(b.secs)}</span>
      </span>
      <span className="subtitulo text-[21px]">{b.title.replace(/^(Sessão Principal|Papo de Mesa) · /, '')}</span>
      <span className="text-[14px]" style={{ color: 'var(--tinta-2)' }}>{p.task.recovery ? (p.task.recovery === 'respiro' ? 'Recuperando no respiro' : 'Porção dobrada') : 'Depois da peça de agora'}</span>
    </button>
  );
}

function Fim() {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const nav = useNavigate();
  const done = plan.blocks.filter((b) => state.done[b.id]).length;
  return (
    <section className="palco grid min-h-[340px] content-end gap-4 p-7">
      <span className="tag tag-escura w-fit">Revisão encerrada</span>
      <h2 className="titulo text-[36px] text-white">{done === plan.blocks.length ? 'Ano revisado, porção por porção.' : 'O período do plano acabou.'}</h2>
      <p className="corpo text-[15px]" style={{ color: '#C9C4D6' }}>{done} de {plan.blocks.length} peças feitas até {dshort(plan.endISO)}.</p>
      <div className="flex gap-3">
        <button type="button" className="btn" style={{ background: '#C8BCF4', color: '#17161B' }} onClick={() => nav('/progresso')}>Ver progresso</button>
        <button type="button" className="btn" style={{ background: 'rgb(255 255 255 / 0.12)', color: '#fff' }} onClick={() => nav('/ajustes')}>Ajustar datas</button>
      </div>
    </section>
  );
}
