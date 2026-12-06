import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, Coffee, Plus, Sparkles, Sunrise, Undo2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { Day, Plan } from '@/engine/plan';
import { dshort, dweek, dur, plural } from '@/engine/dates';
import { KIND_LABEL } from '@/engine/content';
import { Mana, type Place } from './Mana';
import { bibleText, bookText, videoNote, type ReadTask, type VideoTask } from '@/lib/describe';
import { tap } from '@/lib/haptics';

/* O palco é o set list do dia: a peça de agora em letra grande no card preto, o vaso do maná
   enchendo conforme o dia fecha, e embaixo a ordem do dia (aula, Bíblia, livro). Concluir uma peça faz a próxima subir. */

/** Card estreito (celular): vaso no alto, centralizado, e o texto embaixo dele.
    Card largo (a partir de 640 px): texto à esquerda e o vaso na coluna da direita. */
const WIDE = 640;
const stagePlace: Place = (w, h) => {
  if (w >= WIDE) {
    const left = 430, avail = w - left - 32;
    const size = Math.min(232, h * 0.54, avail / 0.82);
    const mid = (96 + h - 96) / 2;
    return { x: left + avail / 2, base: mid + size / 2, size };
  }
  const size = Math.min(128, w * 0.38);
  return { x: w / 2, base: 80 + size, size };
};
/* Espaço do texto: embaixo do vaso no card estreito, ao lado dele no largo. */
const TEXT = 'mt-auto grid gap-3 pt-44 @min-[640px]:pt-24';

const KIND_CLASS = { aula: 'tag-aula', papo: 'tag-papo', sp: 'tag-sp' } as const;
const SHORT = { aula: 'Aula', papo: 'Papo', sp: 'Sessão' } as const;

export type Piece =
  | { key: string; type: 'video'; task: VideoTask; done: boolean }
  | { key: 'biblia' | 'livro'; type: 'biblia' | 'livro'; task?: ReadTask; doneT?: ReadTask; done: boolean };

/** As peças do dia, na ordem do set: vídeos, Bíblia, livro. */
export function dayPieces(day: Day | undefined): Piece[] {
  if (!day) return [];
  const out: Piece[] = [];
  day.view.forEach((t) => { if (t.type === 'video') out.push({ key: t.block.id, type: 'video', task: t, done: t.done }); });
  (['biblia', 'livro'] as const).forEach((k) => {
    const ts = day.view.filter((t): t is ReadTask => t.type === k);
    const task = ts.find((t) => t.mode === 'task');
    const doneT = ts.find((t) => t.mode === 'today-done' || t.mode === 'log');
    if (task || doneT) out.push({ key: k, type: k, task, doneT, done: !task && !!doneT });
  });
  return out;
}

/** A peça que está no palco: a escolhida, ou a primeira que falta. */
export function onStage(pieces: Piece[], focus: string | null): Piece | null {
  return pieces.find((p) => p.key === focus) ?? pieces.find((p) => !p.done) ?? null;
}

const cleanTitle = (t: string) => t.replace(/^(Sessão Principal|Papo de Mesa) · /, '');

export function pieceLabel(p: Piece): string {
  return p.type === 'video' ? SHORT[p.task.block.kind] : p.type === 'biblia' ? 'Bíblia' : 'Livro';
}

interface Props {
  plan: Plan;
  day: Day;
  level: number;
  focus: string | null;
  onFocus: (key: string | null) => void;
  onDone: (id: string) => void;
  onUndo: (id: string) => void;
  onRead: (key: 'biblia' | 'livro', to: number) => void;
  onUnread: (key: 'biblia' | 'livro') => void;
  onMore: (key: 'biblia' | 'livro') => void;
  /** Mostra as peças como prévia (antes do início do plano). */
  preview?: boolean;
}

export function Stage({ plan, day, level, focus, onFocus, onDone, onUndo, onRead, onUnread, onMore, preview }: Props) {
  const reduce = useReducedMotion();
  const [pulse, setPulse] = useState(0);
  const pieces = dayPieces(day);
  const cur = onStage(pieces, focus);
  const chip = dayChip(day);
  const total = plan.blocks.length;

  const celebrate = () => { tap('sucesso'); setPulse((p) => p + 1); onFocus(null); };
  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: 40, filter: 'blur(6px)' };
  const leave = reduce ? { opacity: 0 } : { opacity: 0, y: -48, filter: 'blur(8px)' };

  return (
    <section aria-label="Peças de hoje" className="palco @container flex min-h-[360px] flex-col md:min-h-[440px]">
      <div className="absolute inset-0 -z-10"><Mana level={Math.max(level, preview ? 0.15 : 0)} pulse={pulse} place={stagePlace} /></div>
      <div className="absolute inset-0 -z-10 @min-[640px]:hidden" style={{ background: 'linear-gradient(180deg, rgb(23 22 27 / 0) 46%, rgb(23 22 27 / 0.6) 82%)' }} />
      <div className="absolute inset-0 -z-10 hidden @min-[640px]:block" style={{ background: 'linear-gradient(90deg, rgb(23 22 27 / 0.5) 0%, rgb(23 22 27 / 0) 52%)' }} />

      <div className="relative flex flex-1 flex-col">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={cur ? cur.key : pieces.length ? 'fim' : 'vazio'}
            className="flex flex-1 flex-col p-6 md:p-8"
            initial={enter}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={leave}
            transition={{ type: 'spring', bounce: 0, duration: 0.55 }}
          >
            {cur ? (
              <PieceView plan={plan} day={day} p={cur} total={total} chip={chip} preview={preview}
                onDone={(id) => { celebrate(); onDone(id); }}
                onUndo={onUndo}
                onRead={(k, to) => { celebrate(); onRead(k, to); }}
                onUnread={onUnread} onMore={onMore} />
            ) : pieces.length ? (
              <AllDone plan={plan} day={day} pieces={pieces} onMore={onMore} />
            ) : (
              <EmptyStage day={day} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {pieces.length > 0 && (
        <ol aria-label="Ordem de hoje" className="relative mx-6 mb-3 flex gap-1.5 border-t pt-2 md:mx-8 md:mb-6 md:pt-3" style={{ borderColor: 'rgb(255 255 255 / 0.1)' }}>
          {pieces.map((p) => {
            const active = cur?.key === p.key;
            return (
              <li key={p.key} className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => { tap(); onFocus(p.key); }}
                  aria-current={active ? 'step' : undefined}
                  aria-label={pieceLabel(p) + (p.done ? ', feito' : ', falta') + (active ? ', no palco' : '')}
                  className="relative flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-2 text-[13.5px] font-semibold transition-colors"
                  style={{ color: active ? '#17161B' : p.done ? '#8E89A0' : '#E9E6F2' }}
                >
                  {active && <motion.span layoutId="set-ativo" className="absolute inset-0 -z-0 rounded-full" style={{ background: '#F4F2F8' }} transition={{ type: 'spring', bounce: 0, duration: 0.45 }} />}
                  <span className="relative flex items-center gap-1.5 truncate">
                    {p.done
                      ? <Check size={14} strokeWidth={3} style={{ color: active ? '#5B48B5' : '#C8BCF4' }} />
                      : <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1.5px ${active ? '#17161B' : '#C8BCF4'}` }} />}
                    <span className="truncate">{pieceLabel(p)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-2 flex flex-wrap items-center gap-2.5">{children}</div>;
}

const GHOST = { background: 'rgb(255 255 255 / 0.12)', color: '#fff' } as const;
const LIGHT = { background: '#C8BCF4', color: '#17161B' } as const;

interface PieceProps {
  plan: Plan; day: Day; p: Piece; total: number; chip: Chip | null; preview?: boolean;
  onDone: (id: string) => void; onUndo: (id: string) => void;
  onRead: (k: 'biblia' | 'livro', to: number) => void; onUnread: (k: 'biblia' | 'livro') => void; onMore: (k: 'biblia' | 'livro') => void;
}

function PieceView({ plan, day, p, total, chip, preview, onDone, onUndo, onRead, onUnread, onMore }: PieceProps) {
  if (p.type === 'video') {
    const b = p.task.block;
    const note = videoNote(p.task, day);
    return (
      <>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`tag ${KIND_CLASS[b.kind]}`}>{KIND_LABEL[b.kind]}</span>
          <span className="tag tag-escura num">{dur(b.secs)}</span>
          {p.task.recovery && <span className="tag" style={{ background: '#F5C8E3' }}>{p.task.recovery === 'respiro' ? 'Recuperando' : 'Porção dobrada'}</span>}
          <span className="tag tag-escura num">Vídeo {b.seq ?? plan.blocks.indexOf(b) + 1} de {total}</span>
          {chip && <ChipTag chip={chip} />}
        </div>
        <div className={TEXT}>
          <h2 className="titulo max-w-[17ch] text-[30px] text-white md:text-[40px]">{cleanTitle(b.title)}</h2>
          <p className="corpo max-w-[48ch] text-[14.5px] leading-relaxed" style={{ color: '#C9C4D6' }}>
            {b.by ? <span className="font-semibold text-white">{b.by} · </span> : null}
            {b.note}
            {note ? <span style={{ color: '#F5C8E3' }}> · {note}</span> : null}
          </p>
          <Actions>
            <a href={b.href} target="_blank" rel="noopener noreferrer" className="btn flex-1 sm:flex-none" style={GHOST}>
              Abrir na BSSM <ArrowUpRight size={17} />
            </a>
            {!preview && (p.done ? (
              <button type="button" onClick={() => onUndo(b.id)} className="btn gap-2 px-5" style={GHOST} aria-label={'Desmarcar: ' + b.title}>
                <Undo2 size={17} /> Desmarcar
              </button>
            ) : (
              <button type="button" onClick={() => onDone(b.id)} className="btn gap-2 px-6" style={LIGHT} aria-label={'Concluir: ' + b.title}>
                <Check size={19} strokeWidth={2.6} /> Feito
              </button>
            ))}
          </Actions>
        </div>
      </>
    );
  }

  const k = p.type;
  const main = (p.task || p.doneT)!;
  const doneCount = p.doneT ? p.doneT.to - p.doneT.from : 0;
  const taskCount = p.task ? p.task.to - p.task.from : 0;
  const bt = k === 'biblia' ? bibleText(plan, main) : null;
  const bk = k === 'livro' ? bookText(main) : null;
  const count = p.done
    ? plural(doneCount, k === 'biblia' ? 'capítulo lido' : 'página lida', k === 'biblia' ? 'capítulos lidos' : 'páginas lidas')
    : doneCount ? doneCount + ' de ' + (doneCount + taskCount) + (k === 'biblia' ? ' lidos' : ' lidas')
    : plural(taskCount, k === 'biblia' ? 'capítulo' : 'página', k === 'biblia' ? 'capítulos' : 'páginas');

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`tag tag-${k}`}>{k === 'biblia' ? 'Bíblia' : 'Livro'}</span>
        <span className="tag tag-escura num">{count}</span>
        {chip && <ChipTag chip={chip} />}
      </div>
      <div className={TEXT}>
        <h2 className="titulo max-w-[17ch] text-[30px] text-white md:text-[40px]">{bt ? bt.title : bk!.title}</h2>
        <p className="corpo max-w-[48ch] text-[14.5px] leading-relaxed" style={{ color: '#C9C4D6' }}>
          {bk && <>{bk.pages}{bk.author ? <span> · {bk.author}</span> : null}</>}
          {bk?.finishes && bk.reportHref && <> · termina o livro. <a className="inline-flex items-center gap-0.5 font-semibold text-white underline" href={bk.reportHref} target="_blank" rel="noopener noreferrer">Relatório na BSSM<ArrowUpRight size={13} /></a></>}
          {bt && (bt.starts.length > 0 ? (
            <>Começa {bt.starts.map((s, i) => (
              <span key={s.book}>{i ? ', ' : ''}<a className="inline-flex items-center gap-0.5 font-semibold text-white underline" href={s.href} target="_blank" rel="noopener noreferrer">{s.book}<ArrowUpRight size={13} /></a></span>
            ))}: vale ver o vídeo do BibleProject antes.</>
          ) : <>{plural(bt.count, 'capítulo', 'capítulos')} na leitura de hoje.</>)}
        </p>
        {!preview && (
          <Actions>
            {p.task ? (
              <button type="button" onClick={() => onRead(k, p.task!.to)} className="btn flex-1 gap-2 px-6 sm:flex-none" style={LIGHT} aria-label={'Marcar como lido: ' + (k === 'biblia' ? 'Bíblia' : 'livro')}>
                <Check size={19} strokeWidth={2.6} /> Lido
              </button>
            ) : null}
            <button type="button" onClick={() => onMore(k)} className="btn gap-2 px-5" style={GHOST} aria-label={'Li mais de ' + (k === 'biblia' ? 'Bíblia' : 'livro')}>
              <Plus size={17} /> Li mais
            </button>
            {doneCount > 0 && (
              <button type="button" onClick={() => onUnread(k)} className="btn px-4" style={GHOST} aria-label={'Desfazer leitura de ' + (k === 'biblia' ? 'Bíblia' : 'livro') + ' de hoje'}>
                <Undo2 size={17} />{p.done ? ' Desfazer' : ''}
              </button>
            )}
          </Actions>
        )}
      </div>
    </>
  );
}

function AllDone({ plan, day, pieces, onMore }: { plan: Plan; day: Day; pieces: Piece[]; onMore: (k: 'biblia' | 'livro') => void }) {
  const vids = pieces.filter((p) => p.type === 'video').length;
  const next = nextVideo(plan, day.iso);
  const reads = pieces.filter((p) => p.type !== 'video') as Extract<Piece, { type: 'biblia' | 'livro' }>[];
  return (
    <>
      <div className="flex items-center gap-2"><span className="tag tag-escura">{dweek(day.iso)}</span></div>
      <div className={TEXT}>
        <h2 className="titulo text-[30px] text-white md:text-[40px]">{vids > 1 ? 'Porção dobrada, feita.' : 'Feito por hoje.'}</h2>
        <p className="corpo max-w-[48ch] text-[14.5px] leading-relaxed" style={{ color: '#C9C4D6' }}>
          {next ? <>Próxima peça: <span className="font-semibold text-white">{nextName(next.kind, next.title)}</span>, {dweek(next.iso)}.</> : 'Tudo o que tinha para hoje está feito.'}
        </p>
        {reads.length > 0 && (
          <Actions>
            <button type="button" onClick={() => onMore(reads[reads.length - 1].key)} className="btn gap-2 px-5" style={GHOST}><Plus size={17} /> Li mais</button>
          </Actions>
        )}
      </div>
    </>
  );
}

/** "Aula · Título", sem repetir quando o título já é o nome do tipo (ex.: "Sessão Principal"). */
function nextName(kind: keyof typeof KIND_LABEL, title: string) {
  const t = cleanTitle(title);
  return t === KIND_LABEL[kind] ? t : KIND_LABEL[kind] + ' · ' + t;
}

function nextVideo(plan: Plan, iso: string) {
  for (const d of plan.all) {
    if (d.iso <= iso) continue;
    const v = d.view.find((t): t is VideoTask => t.type === 'video' && !t.done);
    if (v) return { kind: v.block.kind, title: v.block.title, iso: d.iso };
  }
  return null;
}

interface Chip { icon: ReactNode; label: string }

function dayChip(day: Day): Chip | null {
  for (const t of day.view) {
    if (t.type === 'domingo') return { icon: <Sunrise size={14} />, label: 'Domingo' };
    if (t.type === 'feriado') return { icon: <Sparkles size={14} />, label: t.name };
    if (t.type === 'folga') return { icon: <Coffee size={14} />, label: t.off === 'all' ? 'Folga' : 'Aula remarcada' };
    if (t.type === 'livre') return { icon: <Sparkles size={14} />, label: 'Dia ganho' };
    if (t.type === 'respiro') return { icon: <Coffee size={14} />, label: 'Respiro' };
  }
  return null;
}

function ChipTag({ chip }: { chip: Chip }) {
  return <span className="tag tag-escura">{chip.icon} {chip.label}</span>;
}

function EmptyStage({ day }: { day: Day }) {
  const t = day.view[0];
  let icon = <Coffee size={14} />, chip = 'Respiro', title = 'Dia de respiro.', text = 'Sem aula hoje. Se estiver tudo em dia, descanse ou veja um extra.';
  if (t?.type === 'domingo') { icon = <Sunrise size={14} />; chip = 'Domingo'; title = 'Domingo livre.'; text = t.free ? 'Dia de descanso, sem tarefas.' : 'Hoje é só o livro.'; }
  if (t?.type === 'feriado') { icon = <Sparkles size={14} />; chip = t.name; title = t.name + '.'; text = 'Sem aula hoje.'; }
  if (t?.type === 'livre') { icon = <Sparkles size={14} />; chip = 'Dia ganho'; title = 'Dia livre que você ganhou.'; text = 'Você adiantou peças, então hoje ficou sem aula.'; }
  const off = day.view.find((x) => x.type === 'folga');
  if (off) { icon = <Coffee size={14} />; chip = 'Folga'; title = 'Hoje você avisou que não dá.'; text = 'Sem aula e sem leitura. O plano já redistribuiu tudo.'; }
  return (
    <>
      <div className="flex items-center gap-2"><span className="tag tag-escura">{icon} {chip}</span></div>
      <div className={TEXT}>
        <h2 className="titulo text-[30px] text-white md:text-[40px]">{title}</h2>
        <p className="corpo max-w-[46ch] text-[14.5px]" style={{ color: '#C9C4D6' }}>{text}</p>
      </div>
    </>
  );
}

export function StageBefore({ plan }: { plan: Plan }) {
  return <p className="text-[13px]" style={{ color: '#9B96AA' }}>Começa {dweek(plan.startISO)} · termina {dshort(plan.endISO)}</p>;
}
