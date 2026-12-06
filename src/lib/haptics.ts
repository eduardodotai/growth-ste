/* Retorno tátil discreto onde existe (Android). No iPhone o navegador não expõe vibração: fica só o visual. */
export function tap(kind: 'leve' | 'sucesso' | 'aviso' = 'leve') {
  try {
    if (!('vibrate' in navigator)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    navigator.vibrate(kind === 'sucesso' ? [12, 40, 18] : kind === 'aviso' ? [30] : 8);
  } catch { /* sem vibração */ }
}
