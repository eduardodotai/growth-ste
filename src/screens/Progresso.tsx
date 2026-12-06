import { useMemo } from 'react';
import { BookOpen, CalendarX2, Check, Clapperboard, RotateCcw, Settings2, Sparkles, Undo2, Upload, UserRound } from 'lucide-react';
import { useStudy, usePlan, type Activity } from '@/store/study';
import { logTotal } from '@/engine/state';
import { TOTAL_PAGES } from '@/engine/content';
import { addDays, diffDays, dshort, dfull, hours, mondayOf, MON, monthOf } from '@/engine/dates';
import { Avatar } from '@/components/Nav';
import { Meter, Tag } from '@/components/ui';
import { Mana, cornerPlace } from '@/components/Mana';

const PROGRESSO_JAR = cornerPlace(150);

export default function Progresso() {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  const history = useStudy((s) => s.history);

  const vids = plan.blocks.filter((b) => state.done[b.id]);
  const secsDone = vids.reduce((a, b) => a + b.secs, 0);
  const secsTotal = plan.blocks.reduce((a, b) => a + b.secs, 0);
  const P = Math.min(TOTAL_PAGES, logTotal(state, 'pg'));
  const C = Math.min(plan.refs.length, logTotal(state, 'ch'));
  const daysLeft = Math.max(0, diffDays(today < plan.startISO ? plan.startISO : today, plan.endISO));

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-6">
      <header className="flex items-start justify-between gap-4 px-1 pt-2">
        <div className="grid gap-2">
          <h1 className="titulo text-[34px] md:text-[46px]">Progresso</h1>
          <p className="corpo text-[15.5px]" style={{ color: 'var(--tinta-2)' }}>
            {today > plan.endISO ? 'O período terminou em ' + dshort(plan.endISO) + '.' : daysLeft + ' dias até ' + dshort(plan.endISO) + '.'}
          </p>
        </div>
        <Avatar />
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section aria-label="Aulas e sessões" className="palco flex min-h-[300px] flex-col p-6 md:min-h-[320px] md:p-8">
          <div className="absolute inset-0 -z-10"><Mana level={plan.blocks.length ? vids.length / plan.blocks.length : 0} place={PROGRESSO_JAR} /></div>
          <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(180deg, rgb(23 22 27 / 0) 40%, rgb(23 22 27 / 0.7) 100%)' }} />
          <div className="flex flex-wrap items-center gap-2">
            <span className="tag tag-aula">Aulas e sessões</span>
            <span className="tag tag-escura num">{hours(secsDone)} de {hours(secsTotal)}</span>
          </div>
          <div className="mt-auto grid gap-3 pt-16">
            <p className="num flex items-baseline gap-1.5 text-white">
              <span className="text-[84px] font-[350] leading-[0.85] tracking-[-0.05em] md:text-[104px]">{vids.length}</span>
              <span className="text-[17px] font-semibold" style={{ color: 'rgb(255 255 255 / 0.75)' }}>/{plan.blocks.length}</span>
            </p>
            <p className="corpo text-[14.5px]" style={{ color: '#C9C4D6' }}>
              {vids.length === plan.blocks.length ? 'Todas as peças feitas.' : 'Faltam ' + (plan.blocks.length - vids.length) + ' peças, ' + Math.round((vids.length / Math.max(1, plan.blocks.length)) * 100) + '% do ano revisado.'}
            </p>
          </div>
        </section>
        <section aria-label="Leituras" className="card grid content-center p-5 md:p-6">
          <Row value={P} total={TOTAL_PAGES} label="páginas dos livros" tag="livro" sub={plan.pace.pg.avg > 0 ? plan.pace.pg.avg.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' por dia daqui em diante' : 'em dia'} />
          <div className="my-4 h-px" style={{ background: 'var(--linha)' }} />
          <Row value={C} total={plan.refs.length} label="capítulos da Bíblia" tag="biblia" sub={plan.pace.ch.avg > 0 ? plan.pace.ch.avg.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' por dia daqui em diante' : 'em dia'} />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Constancia />
        <Historico items={history} />
      </div>
    </div>
  );
}

function Row({ value, total, label, sub, tag }: { value: number; total: number; label: string; sub: string; tag: 'livro' | 'biblia' }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="grid gap-2.5" aria-label={label}>
      <div className="flex items-center justify-between gap-3">
        <Tag kind={tag} />
        <span className="num text-[13.5px] font-semibold" style={{ color: 'var(--tinta-2)' }}>{pct}%</span>
      </div>
      <p className="flex items-baseline gap-1.5">
        <span className="num titulo text-[40px]">{value.toLocaleString('pt-BR')}</span>
        <span className="num text-[15px]" style={{ color: 'var(--tinta-3)' }}>/ {total.toLocaleString('pt-BR')} {label}</span>
      </p>
      <Meter value={value} total={total} tone={tag === 'livro' ? 'manteiga' : 'pervinca'} label={label} />
      <p className="text-[13px]" style={{ color: 'var(--tinta-3)' }}>{sub}</p>
    </div>
  );
}

/* Grade de constância: uma coluna por semana, uma linha por dia. Mais escuro = mais coisa feita no dia. */
function Constancia() {
  const plan = usePlan();
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);

  const per = useMemo(() => {
    const p: Record<string, number> = {};
    Object.values(state.done).forEach((iso) => { if (iso !== '1') p[iso] = (p[iso] || 0) + 1; });
    Object.entries(state.log).forEach(([iso, l]) => { if ((l.pg || 0) > 0) p[iso] = (p[iso] || 0) + 1; if ((l.ch || 0) > 0) p[iso] = (p[iso] || 0) + 1; });
    return p;
  }, [state]);
  const { weeks, max } = useMemo(() => {
    const start = mondayOf(plan.startISO);
    const n = Math.ceil((diffDays(start, plan.endISO) + 1) / 7);
    const w = Array.from({ length: n }, (_, k) => Array.from({ length: 7 }, (_, j) => addDays(start, k * 7 + j)));
    return { weeks: w, max: Math.max(3, ...Object.values(per)) };
  }, [per, plan.startISO, plan.endISO]);
  const activeDays = Object.keys(per).length;

  return (
    <section className="card grid content-start gap-4 p-5 md:p-6" aria-label="Constância">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="subtitulo text-[19px]">Constância</h2>
        <span className="text-[13px]" style={{ color: 'var(--tinta-3)' }}>{activeDays} {activeDays === 1 ? 'dia' : 'dias'} com estudo</span>
      </div>
      <div
        role="img" aria-label={'Dias com estudo desde ' + dshort(plan.startISO)}
        className="grid gap-[3px] md:gap-[4px]"
        style={{ gridTemplateColumns: `auto repeat(${weeks.length}, minmax(0, 1fr))`, gridTemplateRows: 'auto repeat(7, auto)', gridAutoFlow: 'column' }}
      >
        <span aria-hidden="true" />
        {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => <span key={i} aria-hidden="true" className="pr-1.5 text-[10.5px] leading-none" style={{ color: 'var(--tinta-3)', alignSelf: 'center' }}>{i % 2 === 0 ? d : ''}</span>)}
        {weeks.map((w, k) => [
          <span key={'m' + k} aria-hidden="true" className="h-[15px] overflow-visible whitespace-nowrap text-[10.5px] font-semibold" style={{ color: 'var(--tinta-3)' }}>{k === 0 || monthOf(w[0]) !== monthOf(addDays(w[0], -7)) ? MON[monthOf(w[0])] : ''}</span>,
          ...w.map((iso) => {
            const v = per[iso] || 0;
            const inRange = iso >= plan.startISO && iso <= plan.endISO;
            const future = iso > today;
            const a = v ? 0.28 + 0.72 * Math.min(1, v / max) : 0;
            return (
              <span
                key={iso} title={dfull(iso) + (v ? ': ' + v + (v > 1 ? ' coisas feitas' : ' coisa feita') : '')}
                className="aspect-square w-full rounded-[3px] md:rounded-[4px]"
                style={{ background: !inRange ? 'transparent' : v ? `color-mix(in srgb, var(--lirio-forte) ${Math.round(a * 100)}%, var(--lirio-claro))` : future ? 'var(--nevoa)' : 'var(--nevoa-2)', boxShadow: iso === today ? '0 0 0 1.5px var(--tinta)' : 'none' }}
              />
            );
          }),
        ])}
      </div>
    </section>
  );
}

const ICON: Record<Activity['kind'], typeof Check> = {
  video: Clapperboard, video_undo: Undo2, leitura: BookOpen, leitura_undo: Undo2, folga: CalendarX2, recuperar: Sparkles, ajuste: Settings2, importar: Upload, zerar: RotateCcw, conta: UserRound,
};

function Historico({ items }: { items: Activity[] }) {
  const fmt = (at: string) => {
    const d = new Date(at);
    if (isNaN(+d)) return '';
    return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '') + ', ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };
  return (
    <section className="card grid content-start gap-3 p-5 md:p-6" aria-label="Histórico">
      <h2 className="subtitulo text-[19px]">Histórico</h2>
      {!items.length ? (
        <p className="corpo text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>Aqui aparece cada aula marcada, leitura registrada e ajuste no plano. Marque a primeira porção em Hoje.</p>
      ) : (
        <ol className="grid max-h-[520px] gap-1 overflow-y-auto pr-1">
          {items.slice(0, 60).map((a) => {
            const Icon = ICON[a.kind] || Check;
            return (
              <li key={a.id} className="flex gap-3 rounded-[16px] px-1 py-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: 'var(--nevoa)', color: 'var(--tinta-2)' }}><Icon size={16} /></span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="corpo text-[14.5px] leading-snug">{a.summary}</span>
                  <span className="text-[12.5px]" style={{ color: 'var(--tinta-3)' }}>{fmt(a.at)}{a.source === 'api' ? ' · pelo assistente' : ''}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
