import type { Plan, Task, Day } from '@/engine/plan';
import { bookSegments, fmtRefs, newBibleBooks, bibleProjectHref, bookReportHref, KIND_LABEL, type Block } from '@/engine/content';
import { dshort, dur, plural } from '@/engine/dates';

export type ReadTask = Extract<Task, { type: 'biblia' | 'livro' }>;
export type VideoTask = Extract<Task, { type: 'video' }>;

export function bibleText(p: Plan, t: ReadTask) {
  const refs = p.refs.slice(t.from, t.to);
  return { title: fmtRefs(refs), count: refs.length, unit: plural(refs.length, 'capítulo', 'capítulos'), starts: newBibleBooks(p.refs, t.from, t.to).map((b) => ({ book: b, href: bibleProjectHref(b) })) };
}

export function bookText(t: ReadTask) {
  const segs = bookSegments(t.from, t.to);
  const title = segs.map((s) => s.B.t).join(' → ');
  const pages = segs.map((s) => (segs.length > 1 ? s.B.t + ': ' : '') + 'págs. ' + s.p1 + '–' + s.p2).join(' · ');
  const last = segs.find((s) => s.last);
  const first = segs.find((s) => s.first);
  return {
    title, pages, count: t.to - t.from, unit: plural(t.to - t.from, 'página', 'páginas'), author: segs[0]?.B.a || '',
    finishes: last ? last.B.t : null, starts: first ? first.B.t : null,
    reportHref: last ? bookReportHref(last.B.sem, last.B.c) : null,
  };
}

export function videoNote(t: VideoTask, d?: Day): string {
  let extra = '';
  if (!t.done && t.planned && d && t.planned !== d.iso) extra = 'remarcada · era ' + dshort(t.planned);
  if (t.done && t.planned && t.real && t.real < t.planned) extra = 'feita adiantada · era ' + dshort(t.planned);
  if (t.done && t.planned && t.real && t.real > t.planned) extra = 'feita depois · era ' + dshort(t.planned);
  return extra;
}

export const kindName = (b: Block) => KIND_LABEL[b.kind];
export const blockDur = (b: Block) => dur(b.secs);

/** Quanto do dia já foi feito (0 a 1), contando vídeo, Bíblia e livro. */
export function dayProgress(d: Day | undefined): { done: number; total: number; level: number } {
  if (!d) return { done: 0, total: 0, level: 0 };
  let done = 0, total = 0;
  d.view.forEach((t) => {
    if (t.type === 'video') { total++; if (t.done) done++; }
    if (t.type === 'biblia' || t.type === 'livro') {
      if (t.mode === 'task') total++;
      if (t.mode === 'today-done' || t.mode === 'log') { done++; total++; }
    }
  });
  // leitura feita em parte conta pela metade: há um "lido hoje" e ainda uma tarefa
  (['biblia', 'livro'] as const).forEach((k) => {
    const hasDone = d.view.some((t) => t.type === k && (t.mode === 'today-done' || t.mode === 'log'));
    const hasTask = d.view.some((t) => t.type === k && t.mode === 'task');
    if (hasDone && hasTask) { total--; done -= 0.5; }
  });
  return { done, total, level: total ? Math.max(0, Math.min(1, done / total)) : 0 };
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
