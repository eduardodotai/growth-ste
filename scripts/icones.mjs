// Gera os ícones do app (PWA, iPhone e favicon) a partir de um desenho em HTML, renderizado pelo Chrome.
// Uso: node scripts/icones.mjs
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/icons');
fs.mkdirSync(out, { recursive: true });
const font = fs.readFileSync(path.join(root, 'node_modules/@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2')).toString('base64');

// Marca: a letra "m" com o til de luz por cima, sobre o palco preto com a névoa iridescente.
const html = (size, pad) => `<!doctype html><html><head><style>
@font-face { font-family: HG; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; }
html,body { margin:0; width:${size}px; height:${size}px; background:#17161B; overflow:hidden; }
.palco { position:absolute; inset:0; background:
  radial-gradient(60% 55% at 70% 28%, rgba(176,132,246,.55), rgba(176,132,246,0) 70%),
  radial-gradient(45% 45% at 30% 75%, rgba(232,120,196,.35), rgba(232,120,196,0) 70%),
  radial-gradient(50% 50% at 85% 80%, rgba(104,150,244,.30), rgba(104,150,244,0) 70%), #17161B; }
.m { position:absolute; inset:${pad}px; display:grid; place-items:center; }
.m span { font-family: HG; font-weight: 700; color:#fff; font-size:${(size - pad * 2) * 0.62}px; letter-spacing:-0.05em; line-height:1; position:relative; top:${(size - pad * 2) * 0.06}px; }
.m svg { position:absolute; left:50%; top:${pad + (size - pad * 2) * 0.17}px; transform:translateX(-50%); width:${(size - pad * 2) * 0.44}px; }
</style></head><body><div class="palco"></div><div class="m"><span>m</span>
<svg viewBox="0 0 20 8"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#C8BCF4"/><stop offset=".55" stop-color="#F2A9D3"/><stop offset="1" stop-color="#9DB8F5"/></linearGradient></defs>
<path d="M2 6c3-5 6-5 8-2.5S15 6 18 1.5" fill="none" stroke="url(#g)" stroke-width="2.4" stroke-linecap="round"/></svg></div></body></html>`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome' });
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [name, size, pad] of [['icon-512.png', 512, 40], ['icon-192.png', 192, 14], ['icon-maskable-512.png', 512, 104], ['apple-touch-icon.png', 180, 22]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(html(size, pad));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, name), omitBackground: false });
  console.log('ok', name);
}
await browser.close();

fs.writeFileSync(path.join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#C8BCF4"/><stop offset=".55" stop-color="#F2A9D3"/><stop offset="1" stop-color="#9DB8F5"/></linearGradient>
<radialGradient id="r" cx=".7" cy=".3" r=".7"><stop offset="0" stop-color="#8B68EC" stop-opacity=".6"/><stop offset="1" stop-color="#17161B" stop-opacity="0"/></radialGradient></defs>
<rect width="64" height="64" rx="16" fill="#17161B"/><rect width="64" height="64" rx="16" fill="url(#r)"/>
<path d="M13 43V27.5m0 4.5c0-3.6 2.6-5.5 5.6-5.5 3.1 0 5.4 2 5.4 5.6V43m0-11.5c0-3.6 2.5-5.5 5.5-5.5 3.1 0 5.5 2 5.5 5.6V43" transform="translate(7 2)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M20 17c4-6 8-6 11-3s7 3 11-2" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round"/></svg>
`);
console.log('ok favicon.svg');
