import { useEffect, useRef } from 'react';

/* O maná (Êxodo 16): flocos de luz caem do alto e enchem um vaso.
   `level` (0 a 1) é a porção já feita: o vaso enche conforme as peças são concluídas.
   `pulse` muda quando algo é concluído: uma leva de flocos cai dentro do vaso e a luz aumenta.
   `place` diz onde fica o vaso no card (centro, base e altura, em px), a partir do tamanho do card. */

export interface JarPlace { x: number; base: number; size: number }
export type Place = (w: number, h: number) => JarPlace;

interface Props {
  level?: number;
  pulse?: number;
  place?: Place;
  className?: string;
}

const defaultPlace: Place = (w, h) => {
  const size = Math.min(h * 0.6, w * 0.42, 300);
  return { x: w * 0.7, base: h * 0.5 + size / 2, size };
};

interface Flake { dx: number; y: number; r: number; sp: number; ph: number; burst?: boolean }

/** Vaso pequeno no canto de cima à direita, ao lado das etiquetas do card. */
export const cornerPlace = (max: number, top = 58): Place => (w, h) => {
  const size = Math.min(max, h * 0.42, w * 0.34);
  return { x: w - (w >= 600 ? 32 : 24) - (size * 0.82) / 2, base: top + size, size };
};

/** Vaso grande, de destaque (telas de entrada). */
export const heroPlace = (cx: number, cy: number, max = 340): Place => (w, h) => {
  const size = Math.min(max, h * 0.4, w * 0.5);
  return { x: w * cx, base: h * cy + size / 2, size };
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Um floco pronto (núcleo claro + brilho), desenhado uma vez e carimbado: bem mais leve que um gradiente por floco. */
function flakeSprite() {
  const s = document.createElement('canvas');
  s.width = s.height = 64;
  const c = s.getContext('2d')!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 253, 246, 1)');
  g.addColorStop(0.14, 'rgba(255, 251, 238, 0.95)');
  g.addColorStop(0.3, 'rgba(255, 244, 222, 0.32)');
  g.addColorStop(1, 'rgba(255, 244, 222, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return s;
}

export function Mana({ level = 0, pulse = 0, place = defaultPlace, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ level, target: level, pulseSeen: pulse, pulseAt: -99, bursts: 0, place });

  useEffect(() => { live.current.place = place; });
  useEffect(() => { live.current.target = level; }, [level]);
  useEffect(() => {
    const L = live.current;
    if (pulse !== L.pulseSeen) { L.pulseSeen = pulse; L.pulseAt = performance.now() / 1000; L.bursts += 1; }
  }, [pulse]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sprite = flakeSprite();
    let raf = 0, visible = true, w = 0, h = 0, dpr = 1, last = performance.now(), seenBursts = live.current.bursts;
    const t0 = last;
    let flakes: Flake[] = [];
    const grains = Array.from({ length: 70 }, () => ({ x: rand(-0.5, 0.5), y: rand(0, 1), r: rand(0.8, 1.8) }));

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };

    const newFlake = (base: number, k: number, fill = false): Flake => ({
      dx: Math.random() + Math.random() - 1, // mais flocos perto do vaso do que nas pontas
      y: fill ? rand(0, base) : rand(-8, 4),
      r: rand(0.9, 2) * k,
      sp: rand(12, 30) * clamp(base / 260, 0.7, 2.2),
      ph: rand(0, 6.28),
    });

    const draw = (now: number) => {
      const L = live.current;
      const dt = reduce ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = reduce ? 6 : (now - t0) / 1000;
      L.level = reduce ? L.target : L.level + (L.target - L.level) * (1 - Math.exp(-dt * 2.6));
      const since = now / 1000 - L.pulseAt;
      const pz = reduce ? 0 : since >= 0 && since < 2 ? (1 - since / 2) ** 2 : 0;
      const lv = L.level;

      const { x: X, base, size } = L.place(w, h);
      const Hj = size, Wj = size * 0.82, y0 = base - Hj, rw = Wj * 0.44;
      const k = clamp(size / 140, 0.75, 1.5);
      const spread = Wj * 1.35;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // céu: a luz vem de cima
      const skyR = Math.max(h * 0.6, size * 1.8);
      const sky = ctx.createRadialGradient(X, -h * 0.05, 0, X, -h * 0.05, skyR);
      sky.addColorStop(0, `rgba(232, 224, 255, ${0.18 + 0.14 * lv + 0.2 * pz})`);
      sky.addColorStop(1, 'rgba(232, 224, 255, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // halo quente atrás do vaso
      const hy = y0 + Hj * 0.55, hr = size * (0.95 + 0.3 * lv);
      const halo = ctx.createRadialGradient(X, hy, 0, X, hy, hr);
      const ha = 0.1 + 0.2 * lv + 0.25 * pz;
      halo.addColorStop(0, `rgba(243, 229, 179, ${ha})`);
      halo.addColorStop(0.5, `rgba(243, 229, 179, ${ha * 0.35})`);
      halo.addColorStop(1, 'rgba(243, 229, 179, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(X - hr, hy - hr, hr * 2, hr * 2);

      // quantos flocos cabem no céu deste card
      const want = Math.round(clamp((2 * spread * base) / 900, 24, 110));
      const steady = flakes.filter((f) => !f.burst).length;
      if (steady < want) for (let i = steady; i < want; i++) flakes.push(newFlake(base, k, true));
      else if (steady > want) { let drop = steady - want; flakes = flakes.filter((f) => f.burst || drop-- <= 0); }

      // uma leva de flocos cai na boca do vaso quando algo é concluído
      if (L.bursts !== seenBursts) {
        seenBursts = L.bursts;
        if (!reduce) for (let i = 0; i < 16; i++) {
          flakes.push({ dx: (rand(-0.36, 0.36) * rw) / spread, y: y0 - rand(10, size * 0.9), r: rand(1, 2.1) * k, sp: rand(70, 130) * clamp(size / 140, 0.8, 1.8), ph: rand(0, 6.28), burst: true });
        }
      }

      // os flocos caindo
      ctx.globalCompositeOperation = 'lighter';
      const speed = 1 + 2.5 * pz;
      const out: Flake[] = [];
      for (const f of flakes) {
        f.y += f.sp * speed * dt;
        const px = X + f.dx * spread + Math.sin(t * 0.8 + f.ph) * 4 * k, py = f.y;
        const off = Math.abs(px - X);
        // a boca recebe, o ombro do vaso segura, o resto cai até a base
        const stopY = off < rw * 0.45 ? y0 : off < Wj * 0.5 ? y0 + Hj * 0.2 : base;
        if (py >= stopY || px < -10 || px > w + 10) {
          if (!f.burst) out.push(newFlake(base, k));
          continue;
        }
        out.push(f);
        const a = clamp((py + 8) / 34) * clamp((stopY - py) / 16) * (0.6 + 0.3 * lv) * (0.75 + 0.25 * Math.sin(t * 3 + f.ph));
        if (a <= 0.01) continue;
        const d = f.r * 7;
        ctx.globalAlpha = a;
        ctx.drawImage(sprite, px - d / 2, py - d / 2, d, d);
      }
      flakes = out;
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      const jar = () => {
        ctx.beginPath();
        ctx.moveTo(X - rw / 2, y0);
        ctx.lineTo(X + rw / 2, y0);
        ctx.quadraticCurveTo(X + rw * 0.64, y0 + Hj * 0.05, X + rw * 0.38, y0 + Hj * 0.16);
        ctx.bezierCurveTo(X + rw * 0.36, y0 + Hj * 0.26, X + Wj / 2, y0 + Hj * 0.28, X + Wj / 2, y0 + Hj * 0.58);
        ctx.bezierCurveTo(X + Wj / 2, y0 + Hj * 0.86, X + Wj * 0.34, base, X + Wj * 0.24, base);
        ctx.lineTo(X - Wj * 0.24, base);
        ctx.bezierCurveTo(X - Wj * 0.34, base, X - Wj / 2, y0 + Hj * 0.86, X - Wj / 2, y0 + Hj * 0.58);
        ctx.bezierCurveTo(X - Wj / 2, y0 + Hj * 0.28, X - rw * 0.36, y0 + Hj * 0.26, X - rw * 0.38, y0 + Hj * 0.16);
        ctx.quadraticCurveTo(X - rw * 0.64, y0 + Hj * 0.05, X - rw / 2, y0);
        ctx.closePath();
      };

      // vidro
      jar();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fill();

      // a porção dentro do vaso
      ctx.save();
      jar();
      ctx.clip();
      const fillTop = base - Hj * (0.1 + 0.78 * lv);
      const g = ctx.createLinearGradient(0, fillTop, 0, base);
      g.addColorStop(0, 'rgba(255, 246, 222, 0.98)');
      g.addColorStop(1, 'rgba(243, 214, 150, 0.86)');
      ctx.fillStyle = g;
      ctx.fillRect(X - Wj, fillTop, Wj * 2, base - fillTop);
      ctx.beginPath();
      for (const q of grains) {
        const gx = X + q.x * Wj, gy = fillTop + q.y * (base - fillTop), gr = q.r * k;
        ctx.moveTo(gx + gr, gy);
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      }
      ctx.fillStyle = 'rgba(214, 180, 110, 0.32)';
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.7 + 0.3 * pz})`;
      ctx.beginPath();
      ctx.ellipse(X, fillTop, Wj * 0.5, Math.max(2, size * 0.022), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // reflexo do vidro no bojo
      ctx.beginPath();
      ctx.moveTo(X - Wj * 0.36, y0 + Hj * 0.4);
      ctx.quadraticCurveTo(X - Wj * 0.43, y0 + Hj * 0.6, X - Wj * 0.33, y0 + Hj * 0.8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = Math.max(1.5, size / 55);
      ctx.lineCap = 'round';
      ctx.stroke();

      // contorno com brilho
      ctx.save();
      ctx.shadowColor = 'rgba(243, 229, 179, 0.9)';
      ctx.shadowBlur = (14 + 20 * lv + 30 * pz) * clamp(size / 140, 0.7, 1.6);
      jar();
      ctx.strokeStyle = `rgba(255, 244, 214, ${0.75 + 0.25 * lv})`;
      ctx.lineWidth = Math.max(1.5, size / 70);
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    };

    const loop = (now: number) => {
      draw(now);
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const restart = () => { cancelAnimationFrame(raf); last = performance.now(); if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); });
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    resize();
    io.observe(canvas);
    ro.observe(canvas);
    document.addEventListener('visibilitychange', restart);
    raf = requestAnimationFrame(loop);
    // com movimento reduzido, redesenha quando o nível muda
    const settle = reduce ? setInterval(() => draw(performance.now()), 400) : undefined;
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', restart); if (settle) clearInterval(settle); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} style={{ width: '100%', height: '100%', display: 'block' }} />;
}
