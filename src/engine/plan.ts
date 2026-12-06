/* Montagem do plano e reajuste a partir do progresso. Porte do plano original da Ste, com as regras novas:
   - sábado recebe no máximo `saturdayMax` vídeos para tirar atraso;
   - a Ste pode avisar que não vai conseguir num dia (só a aula ou o dia todo);
   - ela pode escolher um dia para recuperar (vaga extra);
   - a ordem de recuperação pode ser respiro primeiro ou sábado primeiro. */
import { HOLIDAYS, MIN_SPLIT } from './data.generated';
import { makeBlocks, spPlan, SP_LIST, isSkipped, TRACK_BSSM, TRACK_FULL, TOTAL_PAGES, type Block, type Ref } from './content';
import { addDays, dow, monthOf, yearOf, MONTHS } from './dates';
import { logTotal, type StudyState } from './state';

export type Base = 'video' | 'respiro' | 'feriado' | null;

export type Task =
  | { type: 'video'; block: Block; done: boolean; planned?: string; real?: string; recovery?: 'respiro' | 'sabado' | 'extra' }
  | { type: 'biblia' | 'livro'; mode: 'log' | 'today-done' | 'task'; from: number; to: number; iso: string; today?: boolean }
  | { type: 'feriado'; name: string }
  | { type: 'respiro' }
  | { type: 'livre' }
  | { type: 'vazio' }
  | { type: 'folga'; off: 'video' | 'all' }
  | { type: 'domingo'; free: boolean };

export interface Day {
  iso: string;
  dow: number;
  month: number;
  holiday: string | null;
  base: Base;
  baseBlocks: Block[];
  view: Task[];
}

export interface Month { i: number; label: string; startIso: string; days: Day[] }

export interface Pace { P: number; total: number; pre: number; todayTarget: number | null; avg: number; endIso: string | null }

export interface VStatus {
  late: number;
  ahead: number;
  usedRespiro: string[];
  doubles: string[];
  extras: string[];
  freed: number;
  unplaced: number;
}

export interface Plan {
  months: Month[];
  all: Day[];
  byIso: Record<string, Day>;
  study: Day[];
  sundays: Day[];
  startISO: string;
  endISO: string;
  blocks: Block[];
  X: number;
  baseDate: Record<string, string>;
  refs: Ref[];
  /* preenchidos por applyProgress */
  today: string;
  anchor: string;
  live: boolean;
  vStatus: VStatus;
  pace: { ch: Pace; pg: Pace };
  /** Dia em que cada bloco não concluído está previsto agora. */
  placed: Record<string, string>;
}

function largestRemainder(total: number, weights: number[]): number[] {
  const W = weights.reduce((a, b) => a + b, 0) || 1;
  const ideal = weights.map((w) => (total * w) / W);
  const q = ideal.map(Math.floor);
  const rem = total - q.reduce((a, b) => a + b, 0);
  ideal.map((v, i) => [v - Math.floor(v), i] as [number, number]).sort((a, b) => b[0] - a[0]).slice(0, rem).forEach(([, i]) => q[i]++);
  return q;
}

/* Cache: o plano-base só depende de datas, trilha e gravações tiradas. */
const baseCache = new Map<string, Omit<Plan, 'today' | 'anchor' | 'live' | 'vStatus' | 'pace' | 'placed'>>();

/** Plano-base: distribui as gravações pelos dias de segunda a sábado entre as duas datas. */
export function buildBase(s: Pick<StudyState, 'start' | 'end' | 'track' | 'skip'>) {
  const key = [s.start, s.end, s.track, Object.keys(s.skip).sort().join(',')].join('|');
  const hit = baseCache.get(key);
  if (hit) return hit;
  const startISO = s.start;
  let endISO = s.end;
  if (!(endISO > startISO)) endISO = addDays(startISO, 210);

  const months: Month[] = [];
  const all: Day[] = [];
  for (let iso = startISO; iso <= endISO; iso = addDays(iso, 1)) {
    const mIdx = yearOf(iso) * 12 + monthOf(iso);
    let M = months[months.length - 1];
    if (!M || (yearOf(M.startIso) * 12 + monthOf(M.startIso)) !== mIdx) {
      M = { i: months.length, label: MONTHS[monthOf(iso)] + ' ' + yearOf(iso), startIso: iso, days: [] };
      months.push(M);
    }
    const d = dow(iso);
    const hol = d !== 0 ? HOLIDAYS[iso.slice(5)] || null : null;
    const day: Day = { iso, dow: d, month: M.i, holiday: hol, base: null, baseBlocks: [], view: [] };
    M.days.push(day);
    all.push(day);
  }
  const byIso: Record<string, Day> = {};
  all.forEach((d) => { byIso[d.iso] = d; });
  const study = all.filter((d) => d.dow !== 0);
  const videoDays = study.filter((d) => !d.holiday);
  const sundays = all.filter((d) => d.dow === 0);

  // um vídeo por dia: o menor tamanho de parte que cabe, deixando ~1 dia de respiro a cada 6 semanas
  const want = videoDays.length - Math.round(videoDays.length / 35);
  let X = 0;
  let blocks: Block[] | null = null;
  for (let x = MIN_SPLIT; x <= 6 * 3600; x += 300) {
    const b = makeBlocks(x, {}, s.skip);
    if (b.length <= want) { X = x; blocks = b; break; }
  }
  if (!blocks) { X = 6 * 3600; blocks = makeBlocks(X, {}, s.skip); }
  const ov: Record<string, number> = {};
  let extra = want - blocks.length;
  while (extra > 0) {
    let best: (typeof SP_LIST)[number] | null = null, bestLen = 0;
    SP_LIST.forEach((sp) => {
      if (sp.custom || isSkipped(s.skip, sp.id)) return;
      const p = spPlan(sp, X, ov);
      const len = p.eff / p.parts;
      if (len > bestLen) { bestLen = len; best = sp; }
    });
    if (!best || bestLen <= 50 * 60) break;
    const b = best as (typeof SP_LIST)[number];
    ov[b.id] = spPlan(b, X, ov).parts + 1;
    extra--;
  }
  blocks = makeBlocks(X, ov, s.skip);
  blocks.forEach((b, i) => { b.seq = i + 1; });

  const perMonth = months.map((M) => M.days.filter((d) => d.dow !== 0 && !d.holiday).length);
  const quota = largestRemainder(blocks.length, perMonth);
  let bi = 0, cum = 0;
  const chain = (b?: Block) => (b ? b.series || (b.kind !== 'aula' ? b.id.split(':').slice(0, 3).join(':') : null) : null);
  months.forEach((M, mi) => {
    M.days.forEach((d) => { if (d.holiday) d.base = 'feriado'; });
    const sd = M.days.filter((d) => d.dow !== 0 && !d.holiday);
    cum += quota[mi];
    let q = mi === months.length - 1 ? blocks!.length - bi : Math.max(0, cum - bi);
    while (q > 0 && q < sd.length && bi + q < blocks!.length && chain(blocks![bi + q - 1]) && chain(blocks![bi + q - 1]) === chain(blocks![bi + q])) q++;
    if (q <= sd.length) {
      sd.forEach((d, k) => { if (k < q) { d.base = 'video'; d.baseBlocks.push(blocks![bi++]); } else d.base = 'respiro'; });
    } else {
      const cnt = sd.map(() => 1);
      let ex = q - sd.length;
      sd.forEach((d, k) => { if (ex > 0 && d.dow === 6) { cnt[k]++; ex--; } });
      let k = 0;
      while (ex > 0) { cnt[k % sd.length]++; ex--; k++; }
      sd.forEach((d, k2) => { d.base = 'video'; for (let c = 0; c < cnt[k2]; c++) if (blocks![bi]) d.baseBlocks.push(blocks![bi++]); });
    }
  });
  const baseDate: Record<string, string> = {};
  all.forEach((d) => d.baseBlocks.forEach((b) => { if (b) baseDate[b.id] = d.iso; }));
  const refs = s.track === 'full' ? TRACK_FULL : TRACK_BSSM;
  const base = { months, all, byIso, study, sundays, startISO, endISO, blocks: blocks.filter(Boolean), X, baseDate, refs };
  if (baseCache.size > 24) baseCache.clear();
  baseCache.set(key, base);
  return base;
}

/** Plano completo para um dia "hoje": reorganiza vídeos, Bíblia e livros a partir do que foi marcado. */
export function computePlan(s: StudyState, today: string): Plan {
  const b = buildBase(s);
  // cópia rasa dos dias para não sujar o cache
  const all: Day[] = b.all.map((d) => ({ ...d, view: [] }));
  const byIso: Record<string, Day> = {};
  all.forEach((d) => { byIso[d.iso] = d; });
  const months: Month[] = b.months.map((M) => ({ ...M, days: M.days.map((d) => byIso[d.iso]) }));
  const study = all.filter((d) => d.dow !== 0);
  const sundays = all.filter((d) => d.dow === 0);

  const anchor = today < b.startISO ? b.startISO : today;
  const live = today >= b.startISO && today <= b.endISO;

  // ---------- gravações: nunca passam da data final ----------
  const doneDate = (id: string): string | null => {
    const v = s.done[id];
    if (!v) return null;
    return v !== '1' ? v : b.baseDate[id] || anchor;
  };
  const clampIso = (iso: string) => (iso < b.startISO ? b.startISO : iso > b.endISO ? b.endISO : iso);
  const done = b.blocks.filter((bl) => s.done[bl.id]);
  done.forEach((bl) => {
    const real = doneDate(bl.id)!;
    const day = byIso[clampIso(real)];
    if (day) day.view.push({ type: 'video', block: bl, done: true, planned: b.baseDate[bl.id], real });
  });
  const Q = b.blocks.filter((bl) => !s.done[bl.id]);

  type Slot = { d: Day; cap: number; base: Base; off: boolean; why?: 'respiro' | 'sabado' | 'extra' };
  const slots: Slot[] = study
    .filter((d) => d.iso >= anchor && d.base !== 'feriado')
    .map((d) => ({ d, cap: d.base === 'video' ? d.baseBlocks.length : 0, base: d.base, off: !!s.off[d.iso] }));
  if (live && slots.length && slots[0].d.iso === today) {
    const n = done.filter((bl) => doneDate(bl.id) === today).length;
    slots[0].cap = Math.max(0, slots[0].cap - n);
  }
  slots.forEach((sl) => { if (sl.off) sl.cap = 0; });
  // vagas extras escolhidas por ela
  const extras: string[] = [];
  slots.forEach((sl) => {
    const x = s.extra[sl.d.iso];
    if (x && !sl.off) {
      const limit = sl.d.dow === 6 ? s.saturdayMax : 2;
      const add = Math.max(0, Math.min(x, limit - sl.cap));
      if (add > 0) { sl.cap += add; sl.why = 'extra'; extras.push(sl.d.iso); }
    }
  });

  let need = Q.length - slots.reduce((a, sl) => a + sl.cap, 0);
  const freed = new Set<string>();
  const usedRespiro: string[] = [], doubles: string[] = [];
  const useRespiro = () => {
    for (const sl of slots) {
      if (need <= 0) break;
      if (sl.cap === 0 && sl.base === 'respiro' && !sl.off) { sl.cap = 1; sl.why = 'respiro'; usedRespiro.push(sl.d.iso); need--; }
    }
  };
  const useSaturdays = () => {
    const sats = slots.filter((sl) => sl.d.dow === 6 && !sl.off);
    let progressed = true;
    while (need > 0 && progressed) {
      progressed = false;
      for (const sl of sats) {
        if (need <= 0) break;
        if (sl.cap >= 1 && sl.cap < s.saturdayMax) { sl.cap++; sl.why = sl.why || 'sabado'; doubles.push(sl.d.iso); need--; progressed = true; }
      }
    }
  };
  if (need > 0) {
    if (s.recovery === 'sabado') { useSaturdays(); useRespiro(); } else { useRespiro(); useSaturdays(); }
  } else if (need < 0) {
    const vids = slots.filter((sl) => sl.cap > 0 && sl.why !== 'extra');
    const k = Math.min(-need, vids.length);
    for (let i = 0; i < k; i++) {
      const sl = vids[Math.min(vids.length - 1, Math.floor(((i + 0.5) * vids.length) / k))];
      sl.cap--;
      freed.add(sl.d.iso);
    }
  }
  let qi = 0;
  const placed: Record<string, string> = {};
  slots.forEach((sl) => {
    for (let c = 0; c < sl.cap && qi < Q.length; c++) {
      const bl = Q[qi++];
      placed[bl.id] = sl.d.iso;
      const extraSlot = c >= (sl.d.base === 'video' ? sl.d.baseBlocks.length : 0);
      sl.d.view.push({ type: 'video', block: bl, done: false, planned: b.baseDate[bl.id], recovery: extraSlot ? sl.why : undefined });
    }
  });
  const vStatus: VStatus = {
    late: Q.filter((bl) => b.baseDate[bl.id] < anchor).length,
    ahead: done.filter((bl) => b.baseDate[bl.id] > anchor).length,
    usedRespiro, doubles: [...new Set(doubles)], extras, freed: freed.size, unplaced: Q.length - qi,
  };
  study.forEach((d) => {
    const hasVid = d.view.some((t) => t.type === 'video');
    if (d.base === 'feriado') d.view.unshift({ type: 'feriado', name: d.holiday || 'Feriado' });
    else if (!hasVid) {
      if (s.off[d.iso] && d.iso >= anchor) d.view.push({ type: 'folga', off: s.off[d.iso] });
      else if (d.base === 'respiro') d.view.push({ type: 'respiro' });
      else if (freed.has(d.iso)) d.view.push({ type: 'livre' });
      else if (d.iso < anchor) d.view.push({ type: 'vazio' });
      else d.view.push({ type: 'respiro' });
    }
  });

  const plan: Plan = {
    ...b, months, all, byIso, study, sundays, today, anchor, live, vStatus, placed,
    pace: { ch: null as unknown as Pace, pg: null as unknown as Pace },
  };
  // ---------- Bíblia e livros: ritmo recalculado até a data final ----------
  const readable = (d: Day) => s.off[d.iso] !== 'all';
  plan.pace.ch = paceTrack(plan, s, 'ch', b.refs.length, study.filter(readable), 'biblia');
  plan.pace.pg = paceTrack(plan, s, 'pg', TOTAL_PAGES, (s.sunday === 'book' ? all : study).filter(readable), 'livro');
  sundays.forEach((d) => { if (!d.view.length) d.view.push({ type: 'domingo', free: s.sunday !== 'book' }); });
  return plan;
}

function paceTrack(p: Plan, s: StudyState, key: 'pg' | 'ch', total: number, days: Day[], type: 'biblia' | 'livro'): Pace {
  const { anchor, today } = p;
  const P = Math.min(total, Math.max(0, logTotal(s, key)));
  const todayRead = p.live ? Number((s.log[today] || {})[key]) || 0 : 0;
  const P0 = Math.max(0, P - todayRead);
  const pre = Math.max(0, logTotal(s, key, addDays(p.startISO, -1)));
  // passado: o que foi registrado em cada dia
  let cumv = pre;
  p.all.forEach((d) => {
    if (d.iso >= anchor || d.iso < p.startISO) return;
    const v = Number((s.log[d.iso] || {})[key]) || 0;
    if (v > 0) d.view.push({ type, mode: 'log', from: Math.max(0, cumv), to: Math.min(total, cumv + v), iso: d.iso });
    cumv += v;
  });
  const fut = days.filter((d) => d.iso >= anchor);
  let ptr = P;
  let rest = fut;
  let todayTarget: number | null = null;
  if (p.live && fut.length && fut[0].iso === today) {
    const T0 = Math.min(total, P0 + Math.round((total - P0) / fut.length));
    todayTarget = P < T0 ? T0 - P : 0;
    if (todayRead > 0) fut[0].view.push({ type, mode: 'today-done', from: P0, to: P, iso: today });
    if (P < T0) fut[0].view.push({ type, mode: 'task', from: P, to: T0, iso: today, today: true });
    ptr = Math.max(P, T0);
    rest = fut.slice(1);
  } else if (p.live && todayRead > 0) {
    const td = p.byIso[today];
    if (td) td.view.push({ type, mode: 'today-done', from: P0, to: P, iso: today });
  }
  const remaining = total - ptr;
  rest.forEach((d, k) => {
    const a = ptr + Math.round((remaining * k) / rest.length), b2 = ptr + Math.round((remaining * (k + 1)) / rest.length);
    if (b2 > a) d.view.push({ type, mode: 'task', from: a, to: b2, iso: d.iso });
  });
  let endIso: string | null = null;
  for (let i = p.all.length - 1; i >= 0; i--) {
    if (p.all[i].view.some((t) => t.type === type && t.mode === 'task')) { endIso = p.all[i].iso; break; }
  }
  return { P, total, pre, todayTarget, avg: rest.length ? remaining / rest.length : 0, endIso };
}

/** Ordem em que as tarefas de um dia aparecem. */
const ORDER: Record<Task['type'], number> = { video: 0, feriado: 0, folga: 0, respiro: 1, livre: 1, vazio: 1, biblia: 2, livro: 3, domingo: 4 };
export const sortTasks = (view: Task[]) => [...view].sort((a, b) => (ORDER[a.type] ?? 5) - (ORDER[b.type] ?? 5));
