/* Conteúdo do plano: blocos de vídeo, Bíblia e livros. Porte fiel do plano original da Ste. */
import {
  BASE, BINDERS, LESSONS, PAPOS, SPS, BOOKS, BIBLE, ALREADY_READ, PSALMS, TRACK_BSSM_SEGS, OPTIONAL, BOOK_ORDER,
  WORSHIP, SKIP_FROM, MIN_SPLIT, PAPO_MIN,
} from './data.generated';
import { dlong, stamp } from './dates';

export type Kind = 'aula' | 'papo' | 'sp';

export interface Block {
  id: string;
  kind: Kind;
  date: string;
  sem: number;
  secs: number;
  series?: string;
  part?: number;
  title: string;
  by?: string;
  src: string;
  note: string;
  href: string;
  /** Posição do bloco no plano inteiro (1..N), preenchida pelo plano. */
  seq?: number;
}

export const KIND_LABEL: Record<Kind, string> = { aula: 'Aula', papo: 'Papo de Mesa', sp: 'Sessão Principal' };

type Lesson = (typeof LESSONS)[number] & { note?: string; dup?: number };
type Papo = (typeof PAPOS)[number] & { series?: string; part?: number; who: string };
type Sp = (typeof SPS)[number] & { custom?: ReadonlyArray<{ ids: readonly number[]; secs: number; title: string; note: string }> };

const lessons = LESSONS as unknown as Lesson[];
const papos = PAPOS as unknown as Papo[];
const sps = SPS as unknown as Sp[];

const lessonHref = (l: Lesson) => `${BASE}/${l.b}/course_registrations/${l.c}/${l.fmt === 'L' ? 'lessons' : 'homeworks'}`;
export const eventHref = (b: number, id: number) => `${BASE}/${b}/events/${id}`;
export const bookReportHref = (sem: number, c: number) => `${BASE}/${BINDERS[String(sem) as '1' | '2' | '3']}/course_registrations/${c}/homeworks`;

/* Aulas divididas em partes formam uma série vista em dias seguidos */
const PARTWORD: Record<string, number> = { Um: 1, Dois: 2, Três: 3, Quatro: 4, Cinco: 5 };
const lessonSeries = new Map<number, { series: string; part: number }>();
lessons.forEach((l) => {
  const m = l.title.match(/^(.*) · Parte (Um|Dois|Três|Quatro|Cinco)$/);
  if (m) lessonSeries.set(l.c, { series: m[1], part: PARTWORD[m[2]] });
});
const SERIES_SIZE: Record<string, number> = {};
lessons.forEach((l) => { const s = lessonSeries.get(l.c); if (s && !l.dup) SERIES_SIZE[s.series] = (SERIES_SIZE[s.series] || 0) + 1; });
papos.forEach((p) => { if (p.series) SERIES_SIZE[p.series] = (SERIES_SIZE[p.series] || 0) + 1; });

export interface SpPlan { skip: number; eff: number; parts: number }

export function spPlan(s: Sp, X: number, ov: Record<string, number>): SpPlan {
  if (s.custom) return { skip: 0, eff: s.secs, parts: s.secs <= X ? 1 : s.custom.length };
  const skip = s.secs >= SKIP_FROM ? WORSHIP : 0;
  const eff = s.secs - skip;
  return { skip, eff, parts: ov[s.id] || Math.ceil(eff / X) };
}

export type SkipMap = Record<string, 1 | true>;
export const isSkipped = (skip: SkipMap, id: number) => !!skip[String(id)];

/** X = duração máxima de cada parte de uma gravação longa. */
export function makeBlocks(X: number, ov: Record<string, number>, skip: SkipMap): Block[] {
  const out: Block[] = [];
  lessons.forEach((l) => {
    if (l.dup) return;
    const ser = lessonSeries.get(l.c);
    const serNote = ser ? 'Série em sequência: parte ' + ser.part + ' de ' + SERIES_SIZE[ser.series] + ' · ' : '';
    out.push({
      id: 'v:L:' + l.c, kind: 'aula', date: l.start, sem: l.sem, secs: l.secs, series: ser?.series, part: ser?.part,
      title: l.title, by: l.by || undefined, src: 'S' + l.sem + ' · semana ' + l.wk,
      note: serNote + (l.note || (l.fmt === 'L' ? 'Vídeo na aba Lições do módulo' : 'Vídeo dentro da atividade, na aba Dever de Casa')),
      href: lessonHref(l),
    });
  });
  const papoMax = Math.max(X, PAPO_MIN);
  papos.forEach((p) => {
    if (isSkipped(skip, p.id)) return;
    const n = Math.ceil(p.secs / papoMax), len = p.secs / n;
    for (let i = 0; i < n; i++) {
      out.push({
        id: 'v:PM:' + p.id + ':' + (i + 1), kind: 'papo', date: p.date, sem: p.sem, secs: len, series: p.series, part: p.part,
        title: 'Papo de Mesa' + (p.who ? ' · ' + p.who : ''), src: 'S' + p.sem + ' · ' + dlong(p.date),
        note: (p.series ? 'Em sequência: parte ' + p.part + ' de ' + SERIES_SIZE[p.series] + ' · ' : '') +
          (n > 1 ? 'Parte ' + (i + 1) + ' de ' + n + ' · de ' + stamp(i * len) + ' até ' + (i === n - 1 ? 'o fim' : stamp((i + 1) * len)) : 'Replay na Agenda'),
        href: eventHref(p.b, p.id),
      });
    }
  });
  sps.forEach((s) => {
    if (isSkipped(skip, s.id)) return;
    const { skip: sk, eff, parts } = spPlan(s, X, ov);
    if (s.custom) {
      if (parts === 1) {
        out.push({ id: 'v:SP:' + s.id + ':1', kind: 'sp', date: s.date, sem: s.sem, secs: s.secs, title: 'Sessão Principal · ' + s.note, src: 'S' + s.sem + ' · ' + dlong(s.date), note: 'Três vídeos na Agenda do dia (partes 1/3, 2/3 e 3/3)', href: eventHref(s.b, s.id) });
      } else {
        s.custom.forEach((c, i) => out.push({ id: 'v:SP:' + s.id + ':' + (i + 1), kind: 'sp', date: s.date, sem: s.sem, secs: c.secs, title: 'Sessão Principal · ' + c.title, src: 'S' + s.sem + ' · ' + dlong(s.date), note: c.note, href: eventHref(s.b, c.ids[0]) }));
      }
      return;
    }
    const len = eff / parts;
    for (let i = 0; i < parts; i++) {
      const from = sk + i * len, to = sk + (i + 1) * len;
      out.push({
        id: 'v:SP:' + s.id + ':' + (i + 1), kind: 'sp', date: s.date, sem: s.sem, secs: len,
        title: 'Sessão Principal' + (s.note ? ' · ' + s.note : ''), src: 'S' + s.sem + ' · ' + dlong(s.date),
        note: (parts > 1 ? 'Parte ' + (i + 1) + ' de ' + parts + ' · ' : 'Sessão inteira · ') + 'assista de ' + stamp(from) + ' até ' +
          (i === parts - 1 ? 'o fim (' + stamp(s.secs) + ')' : stamp(to)) + (sk && i === 0 ? ' · pule a 1ª hora de louvor' : ''),
        href: eventHref(s.b, s.id),
      });
    }
  });
  const ord: Record<Kind, number> = { aula: 0, papo: 1, sp: 2 };
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : ord[a.kind] - ord[b.kind]));
  // todas as partes de uma série logo depois da primeira
  const groups: Record<string, Block[]> = {};
  out.forEach((b) => { if (b.series) (groups[b.series] = groups[b.series] || []).push(b); });
  Object.values(groups).forEach((g) => g.sort((a, b) => (a.part || 0) - (b.part || 0)));
  const placed = new Set<string>(), res: Block[] = [];
  out.forEach((b) => {
    if (!b.series) { res.push(b); return; }
    if (placed.has(b.series)) return;
    placed.add(b.series);
    res.push(...groups[b.series]);
  });
  return res;
}

export const SP_LIST = sps;
export const PAPO_LIST = papos;
export const LESSON_LIST = lessons;

/* ====================== Gravações opcionais ====================== */
export interface OptionalRec { kind: 'papo' | 'sp'; id: number; why: string; date: string; secs: number }
export const OPTIONAL_RECS: OptionalRec[] = (OPTIONAL as unknown as { kind: 'papo' | 'sp'; id: number; why: string }[]).map((o) => {
  const src = o.kind === 'papo' ? papos.find((p) => p.id === o.id)! : sps.find((s) => s.id === o.id)!;
  const secs = o.kind === 'sp' ? spPlan(src as Sp, MIN_SPLIT, {}).eff : src.secs;
  return { ...o, date: src.date, secs };
});
export const DEFAULT_SKIP: SkipMap = { '7857': 1, '16083': 1, '22232': 1 };

/* ====================== Bíblia ====================== */
export type Ref = [book: number, chapter: number];
const BIDX: Record<string, number> = {};
BIBLE.forEach((b, i) => { BIDX[b[0]] = i; });
export const bibleName = (i: number) => BIBLE[i][0];
export const bibleChapters = (i: number) => BIBLE[i][1];
export const TOTAL_CH = BIBLE.reduce((a, b) => a + b[1], 0);

function expand(segs: ReadonlyArray<readonly [string, number | readonly number[], number?]>): Ref[] {
  const out: Ref[] = [];
  segs.forEach(([name, a, b]) => {
    const i = BIDX[name];
    if (Array.isArray(a)) (a as number[]).forEach((c) => out.push([i, c]));
    else for (let c = a as number; c <= (b as number); c++) out.push([i, c]);
  });
  return out;
}

export const TRACK_BSSM: Ref[] = expand(TRACK_BSSM_SEGS as unknown as [string, number | number[], number?][]);
export const TRACK_FULL: Ref[] = (() => {
  const out = expand([['Lucas', 13, 24]]);
  const already = ALREADY_READ as unknown as Record<string, [number, number]>;
  BIBLE.forEach(([name, n], i) => {
    if (name === 'Lucas') return;
    const r = already[name];
    for (let c = 1; c <= n; c++) {
      if (r && c >= r[0] && c <= r[1]) continue;
      out.push([i, c]);
    }
  });
  return out;
})();
export const PSALM_SET = PSALMS as unknown as number[];

export function fmtRefs(refs: Ref[]): string {
  const groups: { b: number; c: number[] }[] = [];
  refs.forEach(([b, c]) => {
    const g = groups[groups.length - 1];
    if (g && g.b === b) g.c.push(c); else groups.push({ b, c: [c] });
  });
  return groups.map((g) => {
    const runs: [number, number][] = [];
    g.c.forEach((c) => { const r = runs[runs.length - 1]; if (r && c === r[1] + 1) r[1] = c; else runs.push([c, c]); });
    return bibleName(g.b) + ' ' + runs.map((r) => (r[0] === r[1] ? r[0] : r[0] + '–' + r[1])).join(', ');
  }).join(' · ');
}

/** Livros bíblicos que começam dentro do intervalo [from, to) da trilha. */
export function newBibleBooks(refs: Ref[], from: number, to: number): string[] {
  const nb: string[] = [];
  for (let i = from; i < to; i++) if (i === 0 || refs[i][0] !== refs[i - 1][0]) nb.push(bibleName(refs[i][0]));
  return nb;
}

export const bibleProjectHref = (book: string) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent('BibleProject Português ' + book);

/* ====================== Livros ====================== */
export interface Book { t: string; a: string; ed: string; pages: number; sem: number; c: number; tocLang: 'pt' | 'en'; ch: string[]; intro?: boolean; tail?: string }
export const BOOK_LIST = BOOKS as unknown as Book[];
export const READING_ORDER = BOOK_ORDER as unknown as number[];
export const TOTAL_PAGES = BOOK_LIST.reduce((a, b) => a + b.pages, 0);
export const BOOK_OFFSET: Record<number, number> = {};
(() => { let off = 0; READING_ORDER.forEach((bk) => { BOOK_OFFSET[bk] = off; off += BOOK_LIST[bk].pages; }); })();

export interface BookSeg { B: Book; bk: number; p1: number; p2: number; first: boolean; last: boolean }
export function bookSegments(from: number, to: number): BookSeg[] {
  const segs: BookSeg[] = [];
  READING_ORDER.forEach((bk) => {
    const B = BOOK_LIST[bk], off = BOOK_OFFSET[bk];
    const a = Math.max(from, off), b = Math.min(to, off + B.pages);
    if (b > a) segs.push({ B, bk, p1: a - off + 1, p2: b - off, first: a === off, last: b === off + B.pages });
  });
  return segs;
}

export function currentBook(P: number): number {
  for (const bk of READING_ORDER) if (P < BOOK_OFFSET[bk] + BOOK_LIST[bk].pages) return bk;
  return READING_ORDER[READING_ORDER.length - 1];
}
