import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Upload } from 'lucide-react';
import { useStudy } from '@/store/study';
import { computePlan } from '@/engine/plan';
import { defaultState, sanitizeState, type StudyState } from '@/engine/state';
import { TOTAL_PAGES } from '@/engine/content';
import { dshort, isIso, localToday, plural } from '@/engine/dates';
import { Mana, heroPlace } from '@/components/Mana';
import { Button, Wordmark } from '@/components/ui';

/* Primeiro acesso em três passos: nome, datas e (se tiver) o progresso do plano antigo. */

const BOAS_VINDAS_JAR = heroPlace(0.56, 0.44, 340);

export default function BoasVindas() {
  const finish = useStudy((s) => s.finishOnboarding);
  const initialName = useStudy((s) => s.name);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialName);
  const d = defaultState();
  const [start, setStart] = useState(d.start);
  const [end, setEnd] = useState(d.end);
  const [track, setTrack] = useState<StudyState['track']>('bssm');
  const [sunday, setSunday] = useState<StudyState['sunday']>('free');
  const [imported, setImported] = useState<StudyState | null>(null);
  const [err, setErr] = useState('');
  const file = useRef<HTMLInputElement>(null);

  const valid = isIso(start) && isIso(end) && end > start;
  const preview = useMemo(() => (valid ? computePlan({ ...defaultState(), start, end, track, sunday }, localToday()) : null), [valid, start, end, track, sunday]);

  const read = (f: File) => {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(String(rd.result));
        if (!o || typeof o !== 'object' || !(o.done || o.log)) throw new Error();
        setImported(sanitizeState(o)); setErr('');
      } catch { setErr('Esse arquivo não é um backup do plano. Use o .json baixado no plano original.'); }
    };
    rd.readAsText(f);
  };

  const done = () => {
    const patch = imported ? { ...imported } : { start, end, track, sunday };
    finish(patch, name.trim().slice(0, 60));
  };

  const steps = [
    {
      title: 'Como te chamo?',
      body: (
        <label className="campo"><span>Seu nome</span><input className="entrada" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={60} data-autofocus onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) setStep(1); }} /></label>
      ),
      next: !!name.trim(),
    },
    {
      title: 'Quando começa e termina?',
      body: (
        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="campo"><span>Começo</span><input type="date" className="entrada" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="campo"><span>Fim</span><input type="date" className="entrada" value={end} min={start} onChange={(e) => setEnd(e.target.value)} aria-invalid={!valid || undefined} /></label>
          </div>
          <div className="grid gap-2">
            <span className="text-[13.5px] font-semibold" style={{ color: 'var(--tinta-2)' }}>Bíblia</span>
            <Pick value={track} set={setTrack} options={[['bssm', 'Trilha BSSM'], ['full', 'Bíblia inteira']]} id="ob-trilha" />
          </div>
          <div className="grid gap-2">
            <span className="text-[13.5px] font-semibold" style={{ color: 'var(--tinta-2)' }}>Domingo</span>
            <Pick value={sunday} set={setSunday} options={[['free', 'Livre'], ['book', 'Com livro']]} id="ob-dom" />
          </div>
          {preview ? (
            <p className="corpo rounded-[18px] p-4 text-[14.5px]" style={{ background: 'var(--lirio-claro)' }}>
              {plural(preview.blocks.length, 'peça', 'peças')} em {plural(preview.study.length, 'dia de estudo', 'dias de estudo')}, uma por dia de segunda a sábado.
              {' '}Cerca de {(TOTAL_PAGES / Math.max(1, (sunday === 'book' ? preview.all : preview.study).length)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} páginas e {(preview.refs.length / Math.max(1, preview.study.length)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} capítulos por dia.
            </p>
          ) : <p className="text-[14px]" style={{ color: 'var(--alerta)' }}>O fim precisa ser depois do começo.</p>}
        </div>
      ),
      next: valid,
    },
    {
      title: 'Já marcou algo no plano antigo?',
      body: (
        <div className="grid gap-4">
          <p className="corpo text-[15px]" style={{ color: 'var(--tinta-2)' }}>Se você baixou o backup no plano original, traga ele aqui e nada se perde. Se não, começa do zero.</p>
          <input ref={file} type="file" accept=".json,application/json,.txt" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) read(f); e.target.value = ''; }} />
          {imported ? (
            <div className="grid gap-1 rounded-[18px] p-4" style={{ background: 'var(--lirio-claro)' }}>
              <p className="subtitulo text-[17px]">Backup pronto para entrar</p>
              <p className="text-[14px]" style={{ color: 'var(--tinta-2)' }}>{plural(Object.keys(imported.done).length, 'aula marcada', 'aulas marcadas')} · {dshort(imported.start)} a {dshort(imported.end)}</p>
            </div>
          ) : (
            <Button variant="claro" onClick={() => file.current?.click()}><Upload size={18} /> Escolher arquivo de backup</Button>
          )}
          {err && <p className="text-[14px]" style={{ color: 'var(--alerta)' }} role="alert">{err}</p>}
        </div>
      ),
      next: true,
    },
  ];
  const S = steps[step];

  return (
    <div className="grid min-h-dvh gap-4 p-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:p-5">
      <section className="palco hidden content-between gap-8 p-10 md:grid">
        <div className="absolute inset-0 -z-10"><Mana level={(step + 1) / 3} place={BOAS_VINDAS_JAR} /></div>
        <Wordmark light className="text-[30px]" />
        <p className="titulo max-w-[14ch] text-[48px] text-white">Seu plano, do seu jeito.</p>
      </section>
      <section className="grid place-items-center py-6">
        <div className="grid w-full max-w-[480px] gap-6">
          <div className="flex items-center gap-3 md:hidden"><Wordmark className="text-[26px]" /></div>
          <ol className="grid grid-cols-3 gap-2" aria-label={'Passo ' + (step + 1) + ' de 3'}>
            {steps.map((_, i) => (
              <li key={i} className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--nevoa-2)' }}>
                <motion.span className="block h-full rounded-full" style={{ background: 'var(--pilula)' }} initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ type: 'spring', bounce: 0, duration: 0.5 }} />
              </li>
            ))}
          </ol>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} className="card grid gap-5 p-6 md:p-7" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: 'spring', bounce: 0, duration: 0.35 }}>
              <h1 className="subtitulo text-[28px]">{S.title}</h1>
              {S.body}
              <div className="flex items-center justify-between gap-3 pt-1">
                {step > 0 ? <button type="button" className="btn btn-fantasma -ml-3" onClick={() => setStep(step - 1)}><ArrowLeft size={17} /> Voltar</button> : <span />}
                {step < 2 ? (
                  <Button disabled={!S.next} onClick={() => setStep(step + 1)}>Continuar</Button>
                ) : (
                  <Button variant="lirio" onClick={done}>{imported ? 'Trazer e começar' : 'Começar do zero'}</Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}

function Pick<T extends string>({ value, set, options, id }: { value: T; set: (v: T) => void; options: [T, string][]; id: string }) {
  return (
    <div className="segmentado w-full" role="group">
      {options.map(([v, label]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => set(v)} className="flex-1">
          {value === v && <motion.span layoutId={id} className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  );
}
