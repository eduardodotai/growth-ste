import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/* Texto que vira letra por letra quando muda, como a placa de partidas de uma estação.
   As letras ficam agrupadas por palavra, então a linha quebra entre palavras em tela estreita. */
export function FlipText({ text, className = '' }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  let i = 0;
  const words = text.split(' ');
  return (
    <span className={`inline ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true">
          <span className="inline-flex whitespace-nowrap">
            {w.split('').map((ch) => {
              const n = i++;
              return (
                <span key={n} className="relative inline-block overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={ch + ':' + n}
                      className="inline-block"
                      initial={reduce ? { opacity: 0 } : { y: '-90%', rotateX: 80, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { y: 0, rotateX: 0, opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { y: '90%', rotateX: -80, opacity: 0 }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.32, delay: reduce ? 0 : n * 0.035 }}
                    >
                      {ch}
                    </motion.span>
                  </AnimatePresence>
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? (i++, ' ') : null}
        </span>
      ))}
    </span>
  );
}
