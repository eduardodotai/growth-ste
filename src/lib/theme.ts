/* Tema claro, escuro ou o do aparelho. */
export type ThemePref = 'sistema' | 'claro' | 'escuro';
const KEY = 'mana:tema';

export function getTheme(): ThemePref {
  const v = localStorage.getItem(KEY);
  return v === 'claro' || v === 'escuro' ? v : 'sistema';
}

const mq = () => matchMedia('(prefers-color-scheme: dark)');

export function applyTheme(pref: ThemePref = getTheme()) {
  const dark = pref === 'escuro' || (pref === 'sistema' && mq().matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#0F0E12' : '#EEEDF2'));
}

export function setTheme(pref: ThemePref) {
  if (pref === 'sistema') localStorage.removeItem(KEY); else localStorage.setItem(KEY, pref);
  applyTheme(pref);
}

export function watchSystemTheme() {
  const m = mq();
  const on = () => { if (getTheme() === 'sistema') applyTheme('sistema'); };
  m.addEventListener('change', on);
  return () => m.removeEventListener('change', on);
}
