/* Estado do estudo: o que a Ste marcou e como ela configurou o plano. Compatível com o backup do plano original (v2 e v3). */
import { DEFAULT_START, DEFAULT_END, OPTIONAL } from './data.generated';
import { DEFAULT_SKIP, type SkipMap } from './content';
import { isIso } from './dates';

export type Track = 'bssm' | 'full';
export type SundayMode = 'free' | 'book';
/** Onde o atraso de aula entra primeiro: no próximo dia de respiro ou no próximo sábado (porção dobrada). */
export type Recovery = 'respiro' | 'sabado';
export type Off = 'video' | 'all';

export interface DayLog { pg?: number; ch?: number }

export interface StudyState {
  v: 4;
  start: string;
  end: string;
  track: Track;
  sunday: SundayMode;
  /** Gravações opcionais tiradas do plano (por id). */
  skip: SkipMap;
  /** Bloco de vídeo concluído → data em que foi feito. */
  done: Record<string, string>;
  /** Páginas (pg) e capítulos (ch) lidos em cada dia. */
  log: Record<string, DayLog>;
  /** Dias em que ela avisou que não vai conseguir: só a aula ou o dia todo. */
  off: Record<string, Off>;
  /** Vagas extras de aula que ela escolheu num dia (ex.: recuperar no sábado). */
  extra: Record<string, number>;
  /** Máximo de aulas num sábado de recuperação. */
  saturdayMax: number;
  recovery: Recovery;
}

export const SATURDAY_MAX_LIMITS = [1, 2, 3] as const;

export function defaultState(): StudyState {
  return {
    v: 4, start: DEFAULT_START, end: DEFAULT_END, track: 'bssm', sunday: 'free', skip: { ...DEFAULT_SKIP },
    done: {}, log: {}, off: {}, extra: {}, saturdayMax: 2, recovery: 'respiro',
  };
}

const optionalIds = new Set((OPTIONAL as unknown as { id: number }[]).map((o) => String(o.id)));
const isObj = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o);

/** Lê um estado vindo de fora (backup, banco, versão antiga) e devolve um estado válido. Nunca lança. */
export function sanitizeState(raw: unknown, base: StudyState = defaultState()): StudyState {
  const s: StudyState = structuredClone(base);
  if (!isObj(raw)) return s;
  const v = Number(raw.v);
  if (isObj(raw.done)) {
    s.done = {};
    Object.entries(raw.done).forEach(([k, val]) => {
      if (!/^v:/.test(k)) return;
      if (isIso(val)) s.done[k] = val;
      else if (val === 1 || val === true) s.done[k] = '1';
    });
  }
  if (v >= 2) {
    if (isIso(raw.start)) s.start = raw.start;
    if (isIso(raw.end)) s.end = raw.end;
    if (isObj(raw.skip)) {
      s.skip = {};
      Object.keys(raw.skip).forEach((id) => { if (optionalIds.has(String(id)) && (raw.skip as Record<string, unknown>)[id]) s.skip[String(id)] = 1; });
    }
    if (raw.sunday === 'free' || raw.sunday === 'book') s.sunday = raw.sunday;
  }
  if (v >= 3 && isObj(raw.log)) {
    s.log = {};
    Object.entries(raw.log).forEach(([iso, l]) => {
      if (!isIso(iso) || !isObj(l)) return;
      const e: DayLog = {};
      (['pg', 'ch'] as const).forEach((k) => { const n = Math.round(Number(l[k])); if (n && Number.isFinite(n)) e[k] = n; });
      if (Object.keys(e).length) s.log[iso] = e;
    });
  }
  if (raw.track === 'bssm' || raw.track === 'full') s.track = raw.track;
  if (v >= 4) {
    if (isObj(raw.off)) {
      s.off = {};
      Object.entries(raw.off).forEach(([iso, o]) => { if (isIso(iso) && (o === 'video' || o === 'all')) s.off[iso] = o; });
    }
    if (isObj(raw.extra)) {
      s.extra = {};
      Object.entries(raw.extra).forEach(([iso, n]) => { const x = Math.round(Number(n)); if (isIso(iso) && x > 0 && x <= 3) s.extra[iso] = x; });
    }
    const sm = Math.round(Number(raw.saturdayMax));
    if (sm >= 1 && sm <= 3) s.saturdayMax = sm;
    if (raw.recovery === 'respiro' || raw.recovery === 'sabado') s.recovery = raw.recovery;
  }
  if (s.end <= s.start) s.end = base.end > s.start ? base.end : s.start;
  return s;
}

/** Junta dois estados (aparelho e banco). Marcações se somam; configuração vem do mais novo. */
export function mergeStates(newer: StudyState, older: StudyState): StudyState {
  const m = structuredClone(newer);
  for (const [k, v] of Object.entries(older.done)) if (!(k in m.done)) m.done[k] = v;
  return m;
}

export function backupText(s: StudyState, savedAt: string): string {
  return JSON.stringify({ app: 'mana-revisao-bssm', salvoEm: savedAt, ...s }, null, 2);
}

/** Total registrado (páginas ou capítulos), opcionalmente até uma data. */
export function logTotal(s: StudyState, key: 'pg' | 'ch', upto?: string): number {
  let t = 0;
  for (const [iso, l] of Object.entries(s.log)) {
    if (upto && iso > upto) continue;
    t += Number(l[key]) || 0;
  }
  return t;
}

export function addLog(s: StudyState, iso: string, key: 'pg' | 'ch', delta: number): StudyState {
  if (!delta) return s;
  const n = structuredClone(s);
  const l = n.log[iso] || (n.log[iso] = {});
  l[key] = (Number(l[key]) || 0) + delta;
  if (!l[key]) delete l[key];
  if (!Object.keys(l).length) delete n.log[iso];
  return n;
}
