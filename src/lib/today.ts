import { isIso, localToday } from '@/engine/dates';

const KEY = 'mana:simular-dia';

/** Lê ?hoje=AAAA-MM-DD para simular um dia (demonstração e testes). */
export function readSimulatedDay(): string | null {
  const q = new URLSearchParams(location.search).get('hoje');
  if (q === 'real') { sessionStorage.removeItem(KEY); return null; }
  if (isIso(q)) { sessionStorage.setItem(KEY, q); return q; }
  const s = sessionStorage.getItem(KEY);
  return isIso(s) ? s : null;
}

export function clearSimulatedDay() { sessionStorage.removeItem(KEY); }

export function currentDay(): string { return readSimulatedDay() || localToday(); }
