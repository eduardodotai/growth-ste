import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { computePlan, buildBase } from './plan';
import { defaultState, sanitizeState, type StudyState } from './state';
import { markVideo, readMore, missOptions, comparePlans, headline, setOff, suggestEnd, bookPageTarget, readTo, nextSaturday } from './actions';
import { TOTAL_PAGES, BOOK_LIST } from './content';
import { addDays, dow } from './dates';

/* ---------- O plano original da Ste rodando num sandbox, para comparar ---------- */
type Orig = { baseDate: Record<string, string>; placed: Record<string, string>; vStatus: Record<string, number>; pg: { P: number; avg: number; endIso: string | null; todayTarget: number | null }; ch: { P: number; avg: number; endIso: string | null; todayTarget: number | null }; blocks: number };
function runOriginal(today: string, st: Partial<{ done: Record<string, string>; log: Record<string, { pg?: number; ch?: number }>; start: string; end: string; track: string; sunday: string }>): Orig {
  const src = fs.readFileSync(new URL('../../research/plano-original/app.js', import.meta.url), 'utf8');
  const a = src.indexOf('const BASE');
  const b = src.indexOf('/* ====================== RENDERIZAÇÃO');
  let code = src.slice(a, b).replace('const todayISO=isoOf(new Date());', 'const todayISO=__TODAY__;');
  code = code.replace(/function setSync[\s\S]*$/, '');
  const ctx: Record<string, unknown> = { __TODAY__: today, localStorage: { getItem: () => null, setItem: () => {} }, window: {}, document: {} };
  vm.createContext(ctx);
  vm.runInContext(code + `
    Object.assign(state, ${JSON.stringify(st)});
    PLAN = buildPlan(state.start, state.end, state.track); applyProgress(PLAN);
    const placed = {}; PLAN.all.forEach(d => d.view.forEach(t => { if (t.type==='video' && !t.done) placed[t.block.id] = d.iso; }));
    globalThis.__res = { baseDate: PLAN.baseDate, placed, vStatus: PLAN.vStatus, pg: PLAN.pace.pg, ch: PLAN.pace.ch, blocks: PLAN.blocks.length };
  `, ctx);
  return ctx.__res as Orig;
}

const parityState = (over: Partial<StudyState> = {}): StudyState => ({ ...defaultState(), saturdayMax: 99, ...over });

describe('paridade com o plano original', () => {
  it('distribui os vídeos nos mesmos dias (plano-base)', () => {
    const orig = runOriginal('2026-12-01', {});
    const base = buildBase(defaultState());
    expect(base.blocks.length).toBe(orig.blocks);
    expect(base.baseDate).toEqual(orig.baseDate);
  });

  it('remarca atrasos e recalcula leituras igual ao original', () => {
    const done = { 'v:L:113264': '2026-12-14' };
    const log = { '2026-12-14': { pg: 9, ch: 2 }, '2026-12-16': { pg: 30 } };
    const today = '2026-12-17';
    const orig = runOriginal(today, { done, log });
    const p = computePlan(parityState({ done, log }), today);
    expect(p.placed).toEqual(orig.placed);
    expect(p.vStatus.late).toBe(orig.vStatus.late);
    expect(p.vStatus.unplaced).toBe(orig.vStatus.unplaced);
    expect(p.pace.pg.P).toBe(orig.pg.P);
    expect(p.pace.pg.endIso).toBe(orig.pg.endIso);
    expect(p.pace.pg.todayTarget).toBe(orig.pg.todayTarget);
    expect(p.pace.ch.todayTarget).toBe(orig.ch.todayTarget);
    expect(p.pace.ch.avg).toBeCloseTo(orig.ch.avg, 6);
  });

  it('com a Bíblia inteira e domingo com livro também bate', () => {
    const today = '2027-02-03';
    const orig = runOriginal(today, { track: 'full', sunday: 'book' });
    const p = computePlan(parityState({ track: 'full', sunday: 'book' }), today);
    expect(p.placed).toEqual(orig.placed);
    expect(p.pace.pg.todayTarget).toBe(orig.pg.todayTarget);
    expect(p.pace.ch.todayTarget).toBe(orig.ch.todayTarget);
  });
});

describe('plano-base', () => {
  const p = computePlan(defaultState(), '2026-12-10');
  it('não põe vídeo no domingo nem no Natal', () => {
    for (const d of p.all) {
      const vids = d.view.filter((t) => t.type === 'video');
      if (d.dow === 0) expect(vids.length).toBe(0);
      if (d.iso.endsWith('12-25')) expect(vids.length).toBe(0);
    }
  });
  it('antes do início, mostra o plano começando no dia 14', () => {
    expect(p.live).toBe(false);
    expect(p.anchor).toBe('2026-12-14');
    expect(headline(p).tone).toBe('before');
  });
  it('cabe tudo até a data final, com dias de respiro sobrando', () => {
    expect(p.vStatus.unplaced).toBe(0);
    expect(p.study.filter((d) => d.base === 'respiro').length).toBeGreaterThan(0);
  });
  it('lê os 7 livros e numera as peças em sequência', () => {
    expect(TOTAL_PAGES).toBe(BOOK_LIST.reduce((a, b) => a + b.pages, 0));
    expect(p.blocks[0].seq).toBe(1);
    expect(p.blocks[p.blocks.length - 1].seq).toBe(p.blocks.length);
  });
});

describe('perdeu uma aula', () => {
  const today = '2026-12-16'; // quarta
  const s0 = sanitizeState({ v: 4, done: { 'v:L:113264': '2026-12-14', 'v:L:113260': '2026-12-15' } });

  it('o atraso vai para o próximo respiro e nada passa da data final', () => {
    const before = computePlan(s0, today);
    const todayVid = before.byIso[today].view.find((t) => t.type === 'video');
    expect(todayVid).toBeTruthy();
    const after = computePlan(setOff(s0, today, 'video'), today);
    expect(after.byIso[today].view.some((t) => t.type === 'video' && !t.done)).toBe(false);
    expect(after.vStatus.unplaced).toBe(0);
    expect(after.vStatus.usedRespiro.length).toBe(1);
  });

  it('oferece recuperar no sábado com porção dobrada (no máximo 2)', () => {
    const opts = missOptions(s0, today, 'video', today);
    const sat = opts.find((o) => o.id === 'sabado');
    expect(sat).toBeTruthy();
    const satIso = nextSaturday(today);
    expect(dow(satIso)).toBe(6);
    const vids = sat!.plan.byIso[satIso].view.filter((t) => t.type === 'video');
    expect(vids.length).toBe(2);
    expect(sat!.target).toBe('2026-12-17');
    expect(sat!.settlesOn).toBe(satIso);
    expect(opts[0].detail.length).toBeGreaterThan(10);
  });

  it('sábado nunca passa do limite, mesmo com muito atraso', () => {
    // começou e não marcou nada por 5 semanas, sem dias de respiro: recuperação só no sábado
    let s = { ...defaultState(), recovery: 'sabado' as const };
    const today2 = '2027-01-20';
    const p = computePlan(s, today2);
    for (const d of p.all) {
      if (d.dow === 6 && d.iso >= today2) expect(d.view.filter((t) => t.type === 'video').length).toBeLessThanOrEqual(2);
    }
    s = { ...s, saturdayMax: 1 };
    const p1 = computePlan(s, today2);
    for (const d of p1.all) if (d.dow === 6 && d.iso >= today2) expect(d.view.filter((t) => t.type === 'video').length).toBeLessThanOrEqual(1);
    expect(p1.vStatus.unplaced).toBeGreaterThanOrEqual(p.vStatus.unplaced);
  });

  it('quando não cabe, sugere uma data final que resolve', () => {
    const s = { ...defaultState(), saturdayMax: 1 };
    const today2 = '2027-03-01';
    const p = computePlan(s, today2);
    if (p.vStatus.unplaced) {
      const end = suggestEnd(s, today2);
      expect(end).not.toBeNull();
      expect(computePlan({ ...s, end: end! }, today2).vStatus.unplaced).toBe(0);
    }
  });
});

describe('leu mais num dia inspirado', () => {
  const today = '2026-12-15';
  const s0 = sanitizeState({ v: 4, log: { '2026-12-14': { pg: 9 } } });
  it('as metas dos próximos dias ficam mais leves', () => {
    const before = computePlan(s0, today);
    const s1 = readMore(s0, 'pg', 40, today);
    const after = computePlan(s1, today);
    const c = comparePlans(before, after);
    expect(after.pace.pg.P).toBe(49);
    expect(c.pg.avgAfter).toBeLessThan(c.pg.avgBefore);
    expect(c.pg.nextAfter!).toBeLessThanOrEqual(c.pg.nextBefore!);
    // a meta de hoje não aumenta por ela ter lido mais hoje
    expect(after.pace.pg.todayTarget).toBe(0);
  });
  it('"li até a página" do livro atual vira o total certo', () => {
    const t = bookPageTarget(6, 40); // Fortalecido no Senhor é o 1º da ordem
    expect(t).toBe(40);
    const s1 = readTo(s0, 'pg', t, today);
    expect(computePlan(s1, today).pace.pg.P).toBe(40);
  });
});

describe('estado e backup', () => {
  it('importa o backup do plano antigo (v3)', () => {
    const s = sanitizeState({ app: 'revisao-bssm-1ano', v: 3, done: { 'v:L:113264': '2026-12-14', 'x': 1 }, log: { '2026-12-14': { pg: '9', ch: 2 } }, start: '2026-12-14', end: '2027-07-14', track: 'full', skip: { 7857: 1, 999: 1 }, sunday: 'book' });
    expect(s.done).toEqual({ 'v:L:113264': '2026-12-14' });
    expect(s.log['2026-12-14']).toEqual({ pg: 9, ch: 2 });
    expect(s.track).toBe('full');
    expect(s.skip).toEqual({ '7857': 1 });
    expect(s.sunday).toBe('book');
    expect(s.saturdayMax).toBe(2);
  });
  it('nunca quebra com lixo', () => {
    expect(() => sanitizeState('oi')).not.toThrow();
    expect(sanitizeState({ v: 4, saturdayMax: 9, recovery: 'x', off: { a: 'all' } }).saturdayMax).toBe(2);
  });
  it('marcar e desmarcar vídeo', () => {
    const s = markVideo(defaultState(), 'v:L:113264', '2026-12-14');
    const p = computePlan(s, '2026-12-14');
    expect(p.byIso['2026-12-14'].view.some((t) => t.type === 'video' && t.done)).toBe(true);
  });
  it('dia de folga inteiro tira a leitura do dia e redistribui', () => {
    const today = '2026-12-15';
    const s = setOff(defaultState(), addDays(today, 1), 'all');
    const p = computePlan(s, today);
    expect(p.byIso[addDays(today, 1)].view.some((t) => t.type === 'livro' || t.type === 'biblia')).toBe(false);
  });
});
