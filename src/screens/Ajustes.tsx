import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Cloud, CloudOff, Download, LogOut, Smartphone, Trash2, Upload } from 'lucide-react';
import { useStudy, usePlan } from '@/store/study';
import { supabase } from '@/lib/supabase';
import { BRAND } from '@/lib/brand';
import { getTheme, setTheme, type ThemePref } from '@/lib/theme';
import { canPromptInstall, isIOS, isStandalone, onInstallChange, promptInstall } from '@/lib/install';
import { backupText, defaultState, sanitizeState, type StudyState } from '@/engine/state';
import { OPTIONAL_RECS, KIND_LABEL } from '@/engine/content';
import { dshort, dur, isIso, plural } from '@/engine/dates';
import { Avatar } from '@/components/Nav';
import { Button } from '@/components/ui';
import { Sheet } from '@/components/Sheet';

export default function Ajustes() {
  const state = useStudy((s) => s.state);
  const commit = useStudy((s) => s.commit);
  const today = useStudy((s) => s.today);

  const set = (patch: Partial<StudyState>, summary: string) => commit({ ...state, ...patch }, { kind: 'ajuste', summary });

  return (
    <div className="mx-auto w-full max-w-[1180px]"><div className="grid w-full max-w-[880px] gap-6">
      <header className="flex items-start justify-between gap-4 px-1 pt-2">
        <div className="grid gap-2">
          <h1 className="titulo text-[34px] md:text-[46px]">Ajustes</h1>
          <p className="corpo text-[15.5px]" style={{ color: 'var(--tinta-2)' }}>Conta, datas do plano, regras de recuperação e seus dados.</p>
        </div>
        <Avatar />
      </header>

      <Conta />

      <Grupo titulo="Datas do plano">
        <Datas state={state} today={today} onSave={(start, end) => set({ start, end }, 'Datas do plano: ' + dshort(start) + ' a ' + dshort(end) + '.')} />
      </Grupo>

      <Grupo titulo="Quando uma aula atrasa">
        <Linha titulo="Recuperar primeiro" texto="Onde a aula atrasada entra antes: no próximo dia de respiro ou num sábado com porção dobrada.">
          <Seg value={state.recovery} options={[['respiro', 'Respiro'], ['sabado', 'Sábado']]} onChange={(v) => set({ recovery: v }, v === 'sabado' ? 'Recuperação: sábado primeiro.' : 'Recuperação: respiro primeiro.')} id="rec" />
        </Linha>
        <Linha titulo="Máximo de aulas no sábado" texto="Num sábado de recuperação, quantas aulas no máximo.">
          <Seg value={String(state.saturdayMax) as '1' | '2' | '3'} options={[['1', '1'], ['2', '2'], ['3', '3']]} onChange={(v) => set({ saturdayMax: Number(v) }, 'Sábado com no máximo ' + v + (v === '1' ? ' aula.' : ' aulas.'))} id="sab" />
        </Linha>
      </Grupo>

      <Grupo titulo="Leitura">
        <Linha titulo="Trilha da Bíblia" texto={state.track === 'full' ? 'A Bíblia inteira até o fim do plano.' : 'Os livros indicados no 1º ano da BSSM.'}>
          <Seg value={state.track} options={[['bssm', 'BSSM'], ['full', 'Inteira']]} onChange={(v) => set({ track: v }, v === 'full' ? 'Trilha: Bíblia inteira.' : 'Trilha: BSSM.')} id="trilha" />
        </Linha>
        <Linha titulo="Domingo" texto={state.sunday === 'book' ? 'Domingo tem leitura do livro.' : 'Domingo é dia de descanso, sem tarefas.'}>
          <Seg value={state.sunday} options={[['free', 'Livre'], ['book', 'Livro']]} onChange={(v) => set({ sunday: v }, v === 'book' ? 'Domingo com livro.' : 'Domingo livre.')} id="dom" />
        </Linha>
      </Grupo>

      <Grupo titulo="Gravações opcionais">
        <p className="corpo px-1 text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>Repetições e gravações extras. Ligadas entram no plano; desligadas ficam de fora.</p>
        <ul className="grid">
          {OPTIONAL_RECS.map((o) => {
            const on = !state.skip[String(o.id)];
            return (
              <li key={o.id} className="linha-ajuste">
                <label className="flex cursor-pointer items-start gap-3 px-1 py-4">
                  <input type="checkbox" className="peer sr-only" checked={on} onChange={() => {
                    const skip = { ...state.skip };
                    if (on) skip[String(o.id)] = 1; else delete skip[String(o.id)];
                    set({ skip }, (on ? 'Gravação tirada: ' : 'Gravação incluída: ') + KIND_LABEL[o.kind] + ' de ' + dshort(o.date) + '.');
                  }} />
                  <Toggle on={on} />
                  <span className="grid gap-0.5">
                    <span className="text-[15px] font-semibold">{KIND_LABEL[o.kind]} · {dshort(o.date)} <span className="num font-medium" style={{ color: 'var(--tinta-3)' }}>· {dur(o.secs)}</span></span>
                    <span className="corpo text-[13.5px]" style={{ color: 'var(--tinta-2)' }}>{o.why}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </Grupo>

      <Grupo titulo="Aparência">
        <Tema />
      </Grupo>

      <Dados />
      <Instalar />
      <Sobre />
    </div></div>
  );
}

/* ---------------- blocos ---------------- */

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="card grid gap-4 p-5 md:p-6" aria-label={titulo}>
      <h2 className="subtitulo px-1 text-[19px]">{titulo}</h2>
      {children}
    </section>
  );
}

function Linha({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <div className="linha-ajuste flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1 py-4">
      <span className="grid min-w-[200px] flex-1 gap-0.5">
        <span className="text-[15px] font-semibold">{titulo}</span>
        <span className="corpo text-[13.5px]" style={{ color: 'var(--tinta-2)' }}>{texto}</span>
      </span>
      {children}
    </div>
  );
}

function Seg<T extends string>({ value, options, onChange, id }: { value: T; options: [T, string][]; onChange: (v: T) => void; id: string }) {
  return (
    <div className="segmentado" role="group">
      {options.map(([v, label]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => value !== v && onChange(v)} className="min-w-[64px]">
          {value === v && <motion.span layoutId={'seg-' + id} className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  );
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className="relative mt-0.5 inline-flex h-7 w-12 shrink-0 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" style={{ background: on ? 'var(--pilula)' : 'var(--linha)', outlineColor: 'var(--lirio-forte)' }}>
      <motion.span className="absolute top-1 h-5 w-5 rounded-full" style={{ background: on ? '#C8BCF4' : '#fff' }} animate={{ left: on ? 24 : 4 }} transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }} />
    </span>
  );
}

function Conta() {
  const account = useStudy((s) => s.account);
  const name = useStudy((s) => s.name);
  const setName = useStudy((s) => s.setName);
  const sync = useStudy((s) => s.sync);
  const signOut = useStudy((s) => s.signOut);
  const setPhase = useStudy((s) => s.setPhase);
  const [draft, setDraft] = useState(name);
  const [del, setDel] = useState(false);
  useEffect(() => setDraft(name), [name]);
  const cloud = account?.kind === 'cloud';
  const syncText = { local: 'Salvo só neste aparelho', saving: 'Salvando…', saved: 'Salvo na nuvem', offline: 'Sem internet: salvo aqui e envia depois', error: 'Não deu para salvar na nuvem agora; tento de novo' }[sync];

  return (
    <section className="card grid gap-4 p-5 md:p-6" aria-label="Conta">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-full text-[22px] font-bold" style={{ background: 'linear-gradient(140deg, #D9CCFA, #F6CDE6 55%, #C9D8FA)', color: '#17161B' }} aria-hidden="true">{(name.trim()[0] || '·').toUpperCase()}</span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="subtitulo truncate text-[20px]">{name || 'Sem nome'}</p>
          <p className="flex items-center gap-1.5 truncate text-[14px]" style={{ color: 'var(--tinta-2)' }}>
            {cloud ? <Cloud size={15} /> : <CloudOff size={15} />}{cloud ? account.email : 'Neste aparelho, sem conta'} · {syncText}
          </p>
        </div>
      </div>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void setName(draft.trim().slice(0, 60)); useStudy.getState().showToast('Nome salvo.'); }}>
        <label className="campo min-w-[220px] flex-1">
          <span>Como te chamo</span>
          <input className="entrada" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={60} autoComplete="given-name" />
        </label>
        <Button type="submit" variant="claro" disabled={draft.trim() === name.trim()}>Salvar nome</Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {!cloud && supabase && <Button variant="lirio" onClick={() => setPhase('auth')}><Cloud size={18} /> Criar conta e guardar na nuvem</Button>}
        {cloud && <Button variant="claro" onClick={() => void signOut()}><LogOut size={18} /> Sair</Button>}
        {cloud && <Button variant="fantasma" onClick={() => setDel(true)}><Trash2 size={17} /> Excluir conta</Button>}
      </div>
      <ExcluirConta open={del} onClose={() => setDel(false)} />
    </section>
  );
}

function ExcluirConta({ open, onClose }: { open: boolean; onClose: () => void }) {
  const account = useStudy((s) => s.account);
  const signOut = useStudy((s) => s.signOut);
  const [txt, setTxt] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (open) { setTxt(''); setErr(''); } }, [open]);
  const go = async () => {
    if (!supabase || account?.kind !== 'cloud') return;
    setBusy(true); setErr('');
    const { error } = await supabase.rpc('delete_my_account');
    if (error) { setBusy(false); setErr('Não deu para excluir agora. Confira a internet e tente de novo.'); return; }
    localStorage.removeItem('mana:v1:' + account.id);
    await signOut();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Excluir conta" description="Apaga a conta, o plano e o histórico da nuvem. Não tem volta. Se quiser guardar, baixe o backup antes.">
      <div className="grid gap-4">
        <label className="campo">
          <span>Digite EXCLUIR para confirmar</span>
          <input className="entrada" value={txt} onChange={(e) => setTxt(e.target.value)} autoCapitalize="characters" data-autofocus />
        </label>
        {err && <p className="text-[14px]" style={{ color: 'var(--alerta)' }}>{err}</p>}
        <Button variant="perigo" disabled={txt.trim().toUpperCase() !== 'EXCLUIR'} loading={busy} onClick={() => void go()}><Trash2 size={17} /> Excluir para sempre</Button>
      </div>
    </Sheet>
  );
}

function Datas({ state, today, onSave }: { state: StudyState; today: string; onSave: (start: string, end: string) => void }) {
  const [start, setStart] = useState(state.start);
  const [end, setEnd] = useState(state.end);
  useEffect(() => { setStart(state.start); setEnd(state.end); }, [state.start, state.end]);
  const invalid = !isIso(start) || !isIso(end) || end <= start;
  const changed = start !== state.start || end !== state.end;
  const plan = usePlan();
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="campo"><span>Começo</span><input type="date" className="entrada" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label className="campo"><span>Fim</span><input type="date" className="entrada" value={end} min={start} onChange={(e) => setEnd(e.target.value)} aria-invalid={invalid || undefined} /></label>
      </div>
      <p className="corpo px-1 text-[13.5px]" style={{ color: invalid ? 'var(--alerta)' : 'var(--tinta-2)' }}>
        {invalid ? 'O fim precisa ser depois do começo.' : plural(plan.blocks.length, 'peça', 'peças') + ' em ' + plural(plan.study.length, 'dia de estudo', 'dias de estudo') + '. Mudar as datas redistribui o que falta; o que você já marcou continua marcado.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button disabled={invalid || !changed} onClick={() => onSave(start, end)}>Salvar datas</Button>
        {state.start > today && <Button variant="claro" onClick={() => onSave(today, end > today ? end : state.end)}>Começar hoje</Button>}
      </div>
    </div>
  );
}

function Tema() {
  const [t, setT] = useState<ThemePref>(getTheme());
  return (
    <Linha titulo="Tema" texto="Claro, escuro ou igual ao do aparelho.">
      <Seg value={t} options={[['sistema', 'Aparelho'], ['claro', 'Claro'], ['escuro', 'Escuro']]} onChange={(v) => { setT(v); setTheme(v); }} id="tema" />
    </Linha>
  );
}

function Dados() {
  const state = useStudy((s) => s.state);
  const commit = useStudy((s) => s.commit);
  const today = useStudy((s) => s.today);
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const [pending, setPending] = useState<StudyState | null>(null);
  const [zerar, setZerar] = useState(false);

  const download = () => {
    const blob = new Blob([backupText(state, new Date().toISOString())], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'mana-backup-' + today + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMsg('Backup baixado.');
  };
  const read = (f: File) => {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(String(rd.result));
        if (!o || typeof o !== 'object' || !(o.done || o.log)) throw new Error('formato');
        setPending(sanitizeState(o));
      } catch { setMsg('Esse arquivo não é um backup do plano. Use o .json baixado aqui ou no plano original.'); }
    };
    rd.onerror = () => setMsg('Não deu para ler o arquivo. Tente de novo.');
    rd.readAsText(f);
  };
  const count = (s: StudyState) => Object.keys(s.done).length;

  return (
    <Grupo titulo="Seus dados">
      <p className="corpo px-1 text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>O backup leva tudo: aulas marcadas, leituras, avisos e datas. Também aceita o backup do plano original.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="claro" onClick={download}><Download size={18} /> Baixar backup</Button>
        <Button variant="claro" onClick={() => file.current?.click()}><Upload size={18} /> Restaurar backup</Button>
        <Button variant="fantasma" onClick={() => setZerar(true)}>Zerar progresso</Button>
        <input ref={file} type="file" accept=".json,application/json,.txt" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) read(f); e.target.value = ''; }} />
      </div>
      {msg && <p className="px-1 text-[14px]" style={{ color: 'var(--tinta-2)' }} role="status">{msg}</p>}

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Restaurar este backup?" description="O progresso atual é trocado pelo do arquivo. Dá para desfazer logo depois.">
        {pending && (
          <div className="grid gap-4">
            <p className="rounded-[18px] p-4 text-[14.5px]" style={{ background: 'var(--nevoa)' }}>
              {plural(count(pending), 'aula marcada', 'aulas marcadas')} · plano de {dshort(pending.start)} a {dshort(pending.end)}
            </p>
            <Button data-autofocus onClick={() => { commit(pending, { kind: 'importar', summary: 'Backup restaurado (' + plural(count(pending), 'aula', 'aulas') + ').' }); setPending(null); setMsg(''); }}>Restaurar</Button>
          </div>
        )}
      </Sheet>

      <Sheet open={zerar} onClose={() => setZerar(false)} title="Zerar o progresso?" description="Desmarca todas as aulas e leituras e tira os avisos. Datas e preferências ficam. Dá para desfazer logo depois.">
        <Button variant="perigo" data-autofocus onClick={() => {
          const d = defaultState();
          commit({ ...state, done: d.done, log: d.log, off: d.off, extra: d.extra }, { kind: 'zerar', summary: 'Progresso zerado.' });
          setZerar(false);
        }}>Zerar progresso</Button>
      </Sheet>
    </Grupo>
  );
}

function Instalar() {
  const [, force] = useState(0);
  useEffect(() => onInstallChange(() => force((n) => n + 1)), []);
  if (isStandalone()) return null;
  return (
    <Grupo titulo="Ter o Maná na tela inicial">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[16px]" style={{ background: 'var(--palco)', color: '#C8BCF4' }}><Smartphone size={22} /></span>
        <p className="corpo min-w-[220px] flex-1 text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>
          {isIOS() ? 'No iPhone ou iPad: toque em Compartilhar no Safari e depois em "Adicionar à Tela de Início". Abre em tela cheia, como app.' : canPromptInstall() ? 'Instala como app: abre em tela cheia e funciona sem internet.' : 'No menu do navegador, escolha "Instalar app" ou "Adicionar à tela inicial".'}
        </p>
        {canPromptInstall() && <Button variant="lirio" onClick={() => void promptInstall()}>Instalar</Button>}
      </div>
    </Grupo>
  );
}

function Sobre() {
  return (
    <section className="grid gap-2 px-1 pb-4 text-[13.5px]" style={{ color: 'var(--tinta-3)' }}>
      <p>{BRAND.nomeTitulo} {BRAND.versao} · {BRAND.curso}. {BRAND.frase}</p>
      <p>
        Baseado no <a href={BRAND.planoOriginal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline">plano original da revisão<ArrowUpRight size={12} /></a>.
      </p>
    </section>
  );
}
