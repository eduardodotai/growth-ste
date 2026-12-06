/* Datas como texto ISO (AAAA-MM-DD), calculadas em UTC para não sofrer com fuso nem horário de verão. */

export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DOW_LONG = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

const DAY = 864e5;

export const isIso = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

export function toMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function fromMs(ms: number): string {
  const d = new Date(ms);
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

export const addDays = (iso: string, n: number) => fromMs(toMs(iso) + n * DAY);
export const dow = (iso: string) => new Date(toMs(iso)).getUTCDay();
export const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1;
export const yearOf = (iso: string) => Number(iso.slice(0, 4));
export const dayOf = (iso: string) => Number(iso.slice(8, 10));
export const diffDays = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY);

/** Data local do aparelho, como ISO. */
export function localToday(now: Date = new Date()): string {
  return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}

/** Segunda-feira da semana da data. */
export const mondayOf = (iso: string) => addDays(iso, -((dow(iso) + 6) % 7));

export const dshort = (iso: string) => dayOf(iso) + ' ' + MON[monthOf(iso)];
export const dlong = (iso: string) => dayOf(iso) + ' ' + MON[monthOf(iso)] + ' ' + yearOf(iso);
export const dweek = (iso: string) => DOW[dow(iso)].toLowerCase() + ', ' + dshort(iso);
export const dfull = (iso: string) => DOW_LONG[dow(iso)] + ', ' + dayOf(iso) + ' de ' + MONTHS[monthOf(iso)];

export function dur(secs: number): string {
  const m = Math.round(secs / 60);
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60), r = m % 60;
  return h + 'h' + (r ? String(r).padStart(2, '0') : '');
}

export function stamp(secs: number): string {
  const m = Math.round(secs / 60);
  const h = Math.floor(m / 60), r = m % 60;
  return h + ':' + String(r).padStart(2, '0');
}

export const hours = (secs: number) => (secs / 3600).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' h';

export const plural = (n: number, s: string, pl: string) => n.toLocaleString('pt-BR') + ' ' + (n === 1 ? s : pl);
