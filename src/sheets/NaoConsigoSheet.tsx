import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarCheck2, Check } from 'lucide-react';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import { useStudy, usePlan } from '@/store/study';
import { missOptions, setOff, type MissOption } from '@/engine/actions';
import type { Off } from '@/engine/state';
import { dshort, dweek } from '@/engine/dates';
import { tap } from '@/lib/haptics';

/* "Não vou conseguir": ela escolhe se perde só a aula ou o dia todo e vê, lado a lado, como cada saída reorganiza o plano. */

export function NaoConsigoSheet({ open, onClose, iso }: { open: boolean; onClose: () => void; iso: string }) {
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  const commit = useStudy((s) => s.commit);
  const [scope, setScope] = useState<Off>('video');
  const [pick, setPick] = useState<MissOption['id']>('auto');
  const already = state.off[iso];
  const plan = usePlan();
  const hasVideo = !!plan.byIso[iso]?.view.some((t) => t.type === 'video' && !t.done);

  useEffect(() => { if (open) { setScope(already || (hasVideo ? 'video' : 'all')); setPick('auto'); } }, [open, already, hasVideo]);

  const options = useMemo(() => (open && !already ? missOptions(state, iso, scope, today) : []), [open, already, state, iso, scope, today]);
  const chosen = options.find((o) => o.id === pick) || options[0];
  const isToday = iso === today;

  const confirm = () => {
    if (!chosen) return;
    tap('aviso');
    const where = chosen.target ? ' Aula vai para ' + dweek(chosen.target) + '.' : '';
    commit(chosen.state, { kind: 'folga', summary: (scope === 'all' ? 'Dia todo livre em ' : 'Sem aula em ') + dshort(iso) + '.' + where });
    onClose();
  };

  const cancelOff = () => {
    const n = setOff(state, iso, null);
    commit(n, { kind: 'folga', summary: 'Aviso de ' + dshort(iso) + ' retirado.' });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} wide title={isToday ? 'Hoje não vai dar' : 'Não vou conseguir em ' + dweek(iso)} description={hasVideo ? 'Tudo bem. Escolha o que fica de fora e para onde a aula vai.' : 'Tudo bem. A leitura sai deste dia e se espalha nos próximos.'}>
      {already ? (
        <div className="grid gap-4">
          <p className="corpo text-[15px]" style={{ color: 'var(--tinta-2)' }}>
            Você já avisou que {already === 'all' ? 'o dia todo fica livre' : 'a aula fica de fora'} em {dweek(iso)}. Quer voltar ao plano normal nesse dia?
          </p>
          <Button onClick={cancelOff} data-autofocus>Retirar o aviso</Button>
        </div>
      ) : (
        <div className="grid gap-5">
          {hasVideo ? (
            <>
            <div className="segmentado w-full" role="group" aria-label="O que fica de fora">
              {(['video', 'all'] as const).map((k) => (
                <button key={k} type="button" aria-pressed={scope === k} onClick={() => setScope(k)} className="flex-1">
                  {scope === k && <motion.span layoutId="miss-pill" className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
                  <span className="relative">{k === 'video' ? 'Só a aula' : 'O dia todo'}</span>
                </button>
              ))}
            </div>
            <p className="-mt-2 text-[13.5px]" style={{ color: 'var(--tinta-3)' }}>
              {scope === 'video' ? 'A leitura de Bíblia e livro continua, se der.' : 'Aula, Bíblia e livro saem do dia; a leitura se espalha nos próximos.'}
            </p>
            </>
          ) : (
            <p className="corpo text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>
              A aula {isToday ? 'de hoje' : 'deste dia'} já está feita, então só a Bíblia e o livro saem do dia.
            </p>
          )}

          {hasVideo && <div role="radiogroup" aria-label="Como recuperar" className={`grid gap-3 ${options.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {options.map((o) => {
              const on = chosen?.id === o.id;
              return (
                <button
                  key={o.id} type="button" role="radio" aria-checked={on} onClick={() => { tap('leve'); setPick(o.id); }}
                  className="relative grid content-start gap-3 rounded-[22px] p-4 text-left transition-colors"
                  style={{ background: on ? 'var(--palco)' : 'var(--nevoa)', color: on ? '#F4F2F8' : 'var(--tinta)' }}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="subtitulo text-[16.5px]">{o.title}</span>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: on ? '#C8BCF4' : 'var(--papel)', color: '#17161B' }}>{on && <Check size={14} strokeWidth={3} />}</span>
                  </span>
                  <span className="grid grid-cols-2 gap-2">
                    <Fact on={on} label="A aula vai para" value={o.target ? dweek(o.target) : '—'} />
                    <Fact on={on} label="Atraso some em" value={o.settlesOn ? dshort(o.settlesOn) : o.change.unplacedAfter ? 'não some' : '—'} />
                  </span>
                  <span className="corpo text-[13.5px] leading-snug" style={{ color: on ? '#C9C4D6' : 'var(--tinta-2)' }}>{o.detail}</span>
                </button>
              );
            })}
          </div>}

          {chosen && !chosen.ok && (
            <p className="rounded-[16px] p-3 text-[14px]" style={{ background: 'var(--alerta-claro)', color: 'var(--alerta)' }}>
              Com essa saída, {chosen.change.unplacedAfter} {chosen.change.unplacedAfter === 1 ? 'peça não cabe' : 'peças não cabem'} até a data final. Em Ajustes dá para estender o fim do plano.
            </p>
          )}

          <Button onClick={confirm} disabled={!chosen} data-autofocus>
            <CalendarCheck2 size={18} /> {scope === 'all' ? (hasVideo ? 'Liberar o dia' : 'Liberar a leitura') : 'Remarcar a aula'}
          </Button>
        </div>
      )}
    </Sheet>
  );
}

function Fact({ label, value, on }: { label: string; value: string; on: boolean }) {
  return (
    <span className="grid gap-0.5 border-l-[1.5px] pl-3" style={{ borderColor: on ? 'rgb(255 255 255 / 0.16)' : 'var(--linha)' }}>
      <span className="text-[11.5px] font-semibold" style={{ color: on ? '#9B96AA' : 'var(--tinta-3)' }}>{label}</span>
      <span className="num text-[15px] font-semibold">{value}</span>
    </span>
  );
}
