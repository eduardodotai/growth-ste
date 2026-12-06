// Lê os dados do plano original (research/plano-original/app.js) e gera src/engine/data.generated.ts
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync(new URL('../research/plano-original/app.js', import.meta.url), 'utf8');
const start = src.indexOf("const BASE");
const end = src.indexOf('/* ====================== UTILITÁRIOS');
const dataCode = src.slice(start, end);
const names = ['BASE','BINDERS','SEM_NAME','LESSONS','PAPOS','SPS','BOOKS','BIBLE','ALREADY_READ','BSSM_WEEKS','PSALMS','BSSM_SETS','TRACK_BSSM_SEGS','EXTRAS','OPTIONAL','PAGES_PER_DAY','BOOK_ORDER'];
const ctx = {};
vm.createContext(ctx);
vm.runInContext(dataCode + '\n;globalThis.__out={' + names.join(',') + '};', ctx);
const out = ctx.__out;
const consts = src.match(/const DEFAULT_START='([^']+)', DEFAULT_END='([^']+)'/);
const hol = src.match(/const HOLIDAYS=(\{[^}]+\})/);
const blk = src.match(/const WORSHIP=(\d+), SKIP_FROM=(\d+), MIN_SPLIT=([\d*]+), PAPO_MIN=([\d*]+);/);
const lines = [
  '/* Gerado por scripts/extrair-dados.mjs a partir do plano original da Ste (dados coletados na plataforma da BSSM em dez/2026). Não editar à mão. */',
  ...names.map(n => `export const ${n} = ${JSON.stringify(out[n])} as const;`),
  `export const DEFAULT_START = ${JSON.stringify(consts[1])};`,
  `export const DEFAULT_END = ${JSON.stringify(consts[2])};`,
  `export const HOLIDAYS: Record<string,string> = ${JSON.stringify(vm.runInNewContext('(' + hol[1] + ')'))};`,
  `export const WORSHIP = ${blk[1]};`,
  `export const SKIP_FROM = ${blk[2]};`,
  `export const MIN_SPLIT = ${eval(blk[3])};`,
  `export const PAPO_MIN = ${eval(blk[4])};`,
];
fs.writeFileSync(new URL('../src/engine/data.generated.ts', import.meta.url), lines.join('\n\n') + '\n');
console.log('LESSONS', out.LESSONS.length, 'PAPOS', out.PAPOS.length, 'SPS', out.SPS.length, 'BOOKS', out.BOOKS.length, 'pages', out.BOOKS.reduce((a,b)=>a+b.pages,0));
