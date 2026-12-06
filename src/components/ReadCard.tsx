import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Check, Plus, Undo2 } from 'lucide-react';
import type { Day, Plan } from '@/engine/plan';
import { bibleText, bookText, type ReadTask } from '@/lib/describe';
import { Meter, Tag } from './ui';
import { plural } from '@/engine/dates';

/* Card branco de leitura (Bíblia ou livro) com a meta do dia. */

interface Props {
  plan: Plan;
  day: Day;
  type: 'biblia' | 'livro';
  /** Hoje pode marcar; outros dias só mostram. */
  interactive?: boolean;
  onDone?: (to: number) => void;
  onMore?: () => void;
  onUndo?: () => void;
}

export function ReadCard({ plan, day, type, interactive, onDone, onMore, onUndo }: Props) {
  const tasks = day.view.filter((t): t is ReadTask => t.type === type);
  const task = tasks.find((t) => t.mode === 'task');
  const doneT = tasks.find((t) => t.mode === 'today-done' || t.mode === 'log');
  const label = type === 'biblia' ? 'Bíblia' : 'Livro';
  const tone = type === 'biblia' ? 'pervinca' : 'manteiga';

  if (!task && !doneT) {
    return (
      <article className="card grid min-h-[176px] content-between gap-4 p-5" aria-label={label}>
        <Tag kind={type} />
        <p className="corpo text-[15px]" style={{ color: 'var(--tinta-2)' }}>{type === 'livro' && day.dow === 0 ? 'Domingo livre de leitura.' : 'Sem ' + (type === 'biblia' ? 'Bíblia' : 'livro') + ' neste dia.'}</p>
      </article>
    );
  }

  const main = task || doneT!;
  const txt = type === 'biblia' ? bibleText(plan, main) : null;
  const bk = type === 'livro' ? bookText(main) : null;
  const doneCount = doneT ? doneT.to - doneT.from : 0;
  const taskCount = task ? task.to - task.from : 0;
  const unit = type === 'biblia' ? ['capítulo', 'capítulos'] : ['página', 'páginas'];
  const complete = !task && !!doneT;

  return (
    <article className="card relative grid content-start gap-4 overflow-hidden p-5" aria-label={label}>
      <div className="flex items-center justify-between gap-3">
        <Tag kind={type} />
        <span className="num text-[13px] font-semibold" style={{ color: 'var(--tinta-3)' }}>
          {complete ? plural(doneCount, unit[0], unit[1]) + (type === 'biblia' ? (doneCount === 1 ? ' lido' : ' lidos') : (doneCount === 1 ? ' lida' : ' lidas')) : doneCount ? doneCount + ' de ' + (doneCount + taskCount) : plural(taskCount, unit[0], unit[1])}
        </span>
      </div>

      <div className="grid gap-1">
        <h3 className="subtitulo text-[21px]">{type === 'biblia' ? txt!.title : bk!.title}</h3>
        {type === 'livro' && <p className="text-[14px]" style={{ color: 'var(--tinta-2)' }}>{bk!.pages}{bk!.author ? ' · ' + bk!.author : ''}</p>}
        {type === 'biblia' && txt!.starts.length > 0 && (
          <p className="text-[14px]" style={{ color: 'var(--tinta-2)' }}>
            Começa {txt!.starts.map((s, i) => (
              <span key={s.book}>{i ? ', ' : ''}<a className="inline-flex items-center gap-0.5 underline" href={s.href} target="_blank" rel="noopener noreferrer">{s.book}<ArrowUpRight size={13} /></a></span>
            ))}: vale ver o vídeo do BibleProject antes.
          </p>
        )}
        {type === 'livro' && bk!.finishes && bk!.reportHref && (
          <p className="text-[14px]" style={{ color: 'var(--tinta-2)' }}>
            Termina {bk!.finishes}. <a className="inline-flex items-center gap-0.5 font-semibold underline" href={bk!.reportHref} target="_blank" rel="noopener noreferrer">Relatório na BSSM<ArrowUpRight size={13} /></a>
          </p>
        )}
      </div>

      {interactive && (doneCount > 0 || taskCount > 0) && <Meter value={doneCount} total={doneCount + taskCount} tone={tone} label={'Leitura de ' + label.toLowerCase() + ' hoje'} />}

      {interactive && (
        <div className="flex flex-wrap items-center gap-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {task ? (
              <motion.button key="lido" layout type="button" onClick={() => onDone?.(task.to)} className="btn btn-escuro flex-1" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
                <Check size={18} strokeWidth={2.6} /> Lido
              </motion.button>
            ) : (
              <motion.span key="ok" layout className="flex min-h-12 flex-1 items-center gap-2 rounded-full px-4 text-[15px] font-semibold" style={{ background: type === 'biblia' ? 'var(--pervinca)' : 'var(--manteiga)', color: '#17161B' }} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                <Check size={18} strokeWidth={2.6} /> Feito por hoje
              </motion.span>
            )}
          </AnimatePresence>
          <button type="button" onClick={onMore} className="btn btn-claro px-4" aria-label={'Li mais de ' + label.toLowerCase()}><Plus size={18} /> Li mais</button>
          {doneCount > 0 && onUndo && (
            <button type="button" onClick={onUndo} className="btn btn-fantasma px-3" aria-label={'Desfazer leitura de ' + label.toLowerCase() + ' de hoje'}><Undo2 size={17} /></button>
          )}
        </div>
      )}
    </article>
  );
}
