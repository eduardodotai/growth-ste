/* Ações sobre o estado e as explicações de cada reajuste. Funções puras: recebem estado e devolvem estado novo. */
import { addDays, dow, dweek, plural, dshort } from './dates';
import { BOOK_OFFSET, BOOK_LIST, KIND_LABEL, type Block } from './content';
import { computePlan, type Plan, type Day } from './plan';
import { addLog, logTotal, type Off, type StudyState } from './state';

const clone = (s: StudyState) => structuredClone(s);

export function markVideo(s: StudyState, id: string, today: string): StudyState {
  const n = clone(s);
  n.done[id] = today;
  return n;
}

export function unmarkVideo(s: StudyState, id: string): StudyState {
  const n = clone(s);
  delete n.done[id];
  return n;
}

/** Avança a leitura até a posição `target` (páginas ou capítulos acumulados). */
export function readTo(s: StudyState, key: 'pg' | 'ch', target: number, today: string): StudyState {
  const P = logTotal(s, key);
  return target === P ? s : addLog(s, today, key, target - P);
}

export function readMore(s: StudyState, key: 'pg' | 'ch', amount: number, today: string): StudyState {
  return addLog(s, today, key, amount);
}

export function undoDayLog(s: StudyState, iso: string, key: 'pg' | 'ch'): StudyState {
  const v = Number((s.log[iso] || {})[key]) || 0;
  return v ? addLog(s, iso, key, -v) : s;
}

/** "Li até a página N" de um livro (índice no catálogo). */
export function bookPageTarget(bookIndex: number, page: number): number {
  const B = BOOK_LIST[bookIndex];
  return BOOK_OFFSET[bookIndex] + Math.max(0, Math.min(B.pages, Math.round(page)));
}

export function setOff(s: StudyState, iso: string, off: Off | null): StudyState {
  const n = clone(s);
  if (off) n.off[iso] = off; else delete n.off[iso];
  return n;
}

export function setExtra(s: StudyState, iso: string, amount: number): StudyState {
  const n = clone(s);
  if (amount > 0) n.extra[iso] = amount; else delete n.extra[iso];
  return n;
}

/* ====================== Comparação de planos ====================== */

export interface Move { block: Block; from: string | null; to: string | null }

export interface Change {
  moved: Move[];
  /** Primeiro bloco cuja data mudou (o mais importante para explicar). */
  first: Move | null;
  newRespiro: string[];
  newDoubles: string[];
  freedDelta: number;
  unplacedBefore: number;
  unplacedAfter: number;
  pg: { avgBefore: number; avgAfter: number; endBefore: string | null; endAfter: string | null; nextBefore: number | null; nextAfter: number | null };
  ch: { avgBefore: number; avgAfter: number; endBefore: string | null; endAfter: string | null; nextBefore: number | null; nextAfter: number | null };
}

/** Meta do próximo dia de leitura depois de hoje (para dizer "amanhã serão N páginas"). */
function nextTarget(p: Plan, type: 'livro' | 'biblia'): number | null {
  for (const d of p.all) {
    if (d.iso <= p.today) continue;
    const t = d.view.find((x) => x.type === type && x.mode === 'task');
    if (t && t.type === type) return t.to - t.from;
  }
  return null;
}

export function comparePlans(before: Plan, after: Plan): Change {
  const moved: Move[] = [];
  after.blocks.forEach((bl) => {
    const a = before.placed[bl.id] || null, b = after.placed[bl.id] || null;
    if (a !== b) moved.push({ block: bl, from: a, to: b });
  });
  return {
    moved,
    first: moved[0] || null,
    newRespiro: after.vStatus.usedRespiro.filter((d) => !before.vStatus.usedRespiro.includes(d)),
    newDoubles: after.vStatus.doubles.filter((d) => !before.vStatus.doubles.includes(d)),
    freedDelta: after.vStatus.freed - before.vStatus.freed,
    unplacedBefore: before.vStatus.unplaced,
    unplacedAfter: after.vStatus.unplaced,
    pg: { avgBefore: before.pace.pg.avg, avgAfter: after.pace.pg.avg, endBefore: before.pace.pg.endIso, endAfter: after.pace.pg.endIso, nextBefore: nextTarget(before, 'livro'), nextAfter: nextTarget(after, 'livro') },
    ch: { avgBefore: before.pace.ch.avg, avgAfter: after.pace.ch.avg, endBefore: before.pace.ch.endIso, endAfter: after.pace.ch.endIso, nextBefore: nextTarget(before, 'biblia'), nextAfter: nextTarget(after, 'biblia') },
  };
}

/* ====================== "Não vou conseguir hoje" ====================== */

export interface MissOption {
  id: 'auto' | 'sabado' | 'respiro';
  title: string;
  detail: string;
  state: StudyState;
  plan: Plan;
  change: Change;
  /** Para onde vai a peça de hoje. */
  target: string | null;
  /** Até quando o plano fica um passo atrás. */
  settlesOn: string | null;
  ok: boolean;
}

/** Dia em que o atraso é absorvido: o primeiro dia novo de respiro, sábado dobrado ou vaga extra. */
function settleDay(c: Change, newExtras: string[]): string | null {
  const cands = [...c.newRespiro, ...c.newDoubles, ...newExtras].sort();
  return cands[0] || null;
}

export function nextSaturday(iso: string): string {
  const d = dow(iso);
  return addDays(iso, d === 6 ? 7 : 6 - d);
}

/**
 * Opções para quando ela avisa que não vai conseguir num dia.
 * `scope`: só a aula ou o dia todo (leitura também).
 */
export function missOptions(s: StudyState, iso: string, scope: Off, today: string): MissOption[] {
  const before = computePlan(s, today);
  const todayVideos = (before.byIso[iso]?.view || []).filter((t) => t.type === 'video' && !t.done);
  const firstId = todayVideos[0] && todayVideos[0].type === 'video' ? todayVideos[0].block.id : null;
  const base = setOff(s, iso, scope);
  const opts: MissOption[] = [];

  const build = (id: MissOption['id'], st: StudyState, title: string): MissOption => {
    const plan = computePlan(st, today);
    const change = comparePlans(before, plan);
    const target = firstId ? plan.placed[firstId] || null : null;
    const newExtras = Object.keys(st.extra).filter((d) => (st.extra[d] || 0) > (s.extra[d] || 0));
    const settlesOn = settleDay(change, newExtras);
    return { id, title, detail: '', state: st, plan, change, target, settlesOn, ok: plan.vStatus.unplaced <= before.vStatus.unplaced };
  };

  // 1. Regra do plano (respiro primeiro, depois sábado com no máximo N)
  const auto = build('auto', base, s.recovery === 'sabado' ? 'Recuperar no sábado (regra do plano)' : 'Usar o próximo dia de respiro');
  opts.push(auto);

  // 2. Recuperar no próximo sábado, se couber
  const sat = nextSaturday(iso);
  const satDay = before.byIso[sat];
  if (firstId && satDay && sat <= before.endISO && satDay.base !== 'feriado' && !s.off[sat]) {
    const used = (before.byIso[sat].view || []).filter((t) => t.type === 'video').length;
    if (used < s.saturdayMax) {
      const st = setExtra(base, sat, (s.extra[sat] || 0) + 1);
      const o = build('sabado', st, 'Porção dobrada no ' + dweek(sat));
      if (o.plan.vStatus.unplaced <= auto.plan.vStatus.unplaced && o.settlesOn !== auto.settlesOn) opts.push(o);
    }
  }
  opts.forEach((o) => { o.detail = describeMiss(o, iso); });
  return opts;
}

function describeMiss(o: MissOption, iso: string): string {
  const c = o.change;
  if (!c.moved.length && !c.unplacedAfter) return 'Nada muda: hoje não tinha aula pendente.';
  const parts: string[] = [];
  if (o.target) parts.push('A peça de hoje vai para ' + dweek(o.target) + '.');
  const shifted = c.moved.filter((m) => m.from && m.to && m.to > m.from && m.from > iso).length;
  if (o.settlesOn && shifted > 0) parts.push('Até ' + dshort(o.settlesOn) + ', ' + plural(shifted, 'peça anda', 'peças andam') + ' um dia; ali o atraso some.');
  else if (o.settlesOn) parts.push('O atraso some em ' + dshort(o.settlesOn) + '.');
  if (c.unplacedAfter > c.unplacedBefore) parts.push(plural(c.unplacedAfter, 'peça não coube', 'peças não couberam') + ' até a data final.');
  return parts.join(' ');
}

/* ====================== Resumo de status ====================== */

export interface Headline { tone: 'ok' | 'late' | 'ahead' | 'warn' | 'before' | 'over'; text: string }

export function headline(p: Plan): Headline {
  if (p.today > p.endISO) return { tone: 'over', text: 'O período do plano terminou em ' + dshort(p.endISO) + '.' };
  if (!p.live) return { tone: 'before', text: 'O plano começa ' + dweek(p.startISO) + '.' };
  const v = p.vStatus;
  if (v.unplaced) return { tone: 'warn', text: plural(v.unplaced, 'peça não cabe', 'peças não cabem') + ' até ' + dshort(p.endISO) + '.' };
  if (v.late) {
    const dobr = new Set([...v.doubles, ...v.extras]).size;
    const where = [v.usedRespiro.length ? plural(v.usedRespiro.length, 'respiro', 'respiros') : '', dobr ? plural(dobr, 'porção dobrada', 'porções dobradas') : ''].filter(Boolean).join(' e ');
    return { tone: 'late', text: plural(v.late, 'peça remarcada', 'peças remarcadas') + (where ? ', recuperando em ' + where : '') + '.' };
  }
  if (v.ahead) return { tone: 'ahead', text: plural(v.ahead, 'peça adiantada', 'peças adiantadas') + (v.freed ? ' · ' + plural(v.freed, 'dia livre ganho', 'dias livres ganhos') : '') + '.' };
  return { tone: 'ok', text: 'Tudo em dia.' };
}

/** Próximo fim de prazo que resolve peças sem lugar: estende a data final de semana em semana. */
export function suggestEnd(s: StudyState, today: string): string | null {
  let end = s.end;
  for (let i = 0; i < 26; i++) {
    end = addDays(end, 7);
    const p = computePlan({ ...s, end }, today);
    if (!p.vStatus.unplaced) return end;
  }
  return null;
}

export const kindLabel = (b: Block) => KIND_LABEL[b.kind];
export type { Day };
