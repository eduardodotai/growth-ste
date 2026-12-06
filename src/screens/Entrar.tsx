import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, MailCheck } from 'lucide-react';
import { arrivedFrom, supabase } from '@/lib/supabase';
import { useStudy } from '@/store/study';
import { BRAND } from '@/lib/brand';
import { Mana, cornerPlace, heroPlace, type Place } from '@/components/Mana';
import { Button, Wordmark } from '@/components/ui';

type Mode = 'entrar' | 'criar' | 'esqueci';

/** Traduz os erros do Supabase Auth para o que ela precisa fazer. */
export function authError(e: { message?: string; status?: number; code?: string } | null): string {
  if (!e) return '';
  const m = (e.message || '').toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou senha não conferem. Confira e tente de novo.';
  if (m.includes('not confirmed')) return 'Falta confirmar o e-mail. Abra o link que chegou na sua caixa de entrada.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Já existe conta com esse e-mail. Entre com a senha.';
  if (e.code === 'signup_disabled' || m.includes('signups not allowed')) return 'O Maná não está criando contas novas. Se você já tem conta, toque em "Já tenho conta" e entre com a senha.';
  if (m.includes('rate limit') || e.status === 429) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  if (m.includes('password should be') || m.includes('weak')) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (m.includes('invalid format') || m.includes('valid email')) return 'Esse e-mail não parece válido.';
  if (m.includes('fetch') || m.includes('network')) return 'Sem conexão com o servidor. Confira a internet.';
  return 'Não deu certo agora. Tente de novo em instantes.';
}

/* No celular o vaso fica no alto, ao lado do nome; no computador ele é o destaque do card. */
const ENTRAR_HERO = heroPlace(0.62, 0.4, 360), ENTRAR_CANTO = cornerPlace(104, 30);
const ENTRAR_JAR: Place = (w, h) => (w >= 600 ? ENTRAR_HERO(w, h) : ENTRAR_CANTO(w, h));

export default function Entrar() {
  const enterLocal = useStudy((s) => s.enterLocal);
  const account = useStudy((s) => s.account);
  // chegou por um link de senha vencido ou já usado: abre direto no pedido de link novo, explicando
  const [mode, setMode] = useState<Mode>(arrivedFrom.linkError ? 'esqueci' : 'entrar');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(arrivedFrom.linkError ? 'Esse link venceu ou já foi usado. Peça um novo aqui: ele chega no seu e-mail e vale por 1 hora.' : '');
  const [sent, setSent] = useState<null | 'confirmar' | 'senha'>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErr(''); setBusy(true);
    const mail = email.trim().toLowerCase();
    try {
      if (mode === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email: mail, password: pass });
        if (error) setErr(authError(error));
      } else if (mode === 'criar') {
        if (pass.length < 8) { setErr('A senha precisa ter pelo menos 8 caracteres.'); return; }
        const { data, error } = await supabase.auth.signUp({ email: mail, password: pass, options: { data: { name: name.trim().slice(0, 60) }, emailRedirectTo: location.origin } });
        if (error) setErr(authError(error));
        else if (!data.session) setSent('confirmar');
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: location.origin });
        if (error) setErr(authError(error)); else setSent('senha');
      }
    } catch (x) {
      setErr(authError(x as Error));
    } finally { setBusy(false); }
  };

  const title = mode === 'entrar' ? 'Entrar' : mode === 'criar' ? 'Criar conta' : 'Nova senha';

  return (
    <div className="grid min-h-dvh gap-4 p-4 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:p-5">
      <section className="palco grid min-h-[300px] content-between gap-8 p-7 md:min-h-0 md:p-10">
        <div className="absolute inset-0 -z-10"><Mana level={0.55} place={ENTRAR_JAR} /></div>
        <div className="flex items-start justify-between gap-3">
          <Wordmark light className="text-[30px]" />
          {/* no celular o vaso fica aqui, ao lado do nome */}
          <span aria-hidden="true" className="h-[100px] w-[86px] shrink-0 md:hidden" />
        </div>
        <div className="grid gap-3">
          <h1 className="titulo max-w-[12ch] text-[44px] text-white md:text-[64px]">{BRAND.frase}</h1>
          <p className="corpo max-w-[40ch] text-[15.5px]" style={{ color: '#C9C4D6' }}>{BRAND.curso}. {BRAND.explica}</p>
        </div>
      </section>

      <section className="grid place-items-center py-6 md:py-10">
        <div className="grid w-full max-w-[420px] gap-6">
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div key="sent" className="card grid gap-4 p-7" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                <span className="grid h-14 w-14 place-items-center rounded-full" style={{ background: 'var(--lirio-claro)', color: 'var(--lirio-forte)' }}><MailCheck size={26} /></span>
                <h2 className="subtitulo text-[24px]">Confira seu e-mail</h2>
                <p className="corpo text-[15px]" style={{ color: 'var(--tinta-2)' }}>
                  {sent === 'confirmar' ? 'Mandamos um link de confirmação para ' : 'Mandamos um link para criar uma senha nova para '}<strong style={{ color: 'var(--tinta)' }}>{email.trim()}</strong>.
                  {' '}Abra o link neste aparelho. Se não aparecer, olhe no spam.
                </p>
                <p className="corpo text-[13.5px]" style={{ color: 'var(--tinta-3)' }}>O e-mail chega em inglês, com o assunto "Confirm your signup" ou "Reset your password".</p>
                <Button variant="claro" onClick={() => { setSent(null); setMode('entrar'); }}>Voltar para entrar</Button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} className="card grid gap-5 p-6 md:p-7" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} noValidate>
                <h2 className="subtitulo text-[26px]">{title}</h2>
                {mode !== 'esqueci' && (
                  <div className="segmentado w-full" role="group" aria-label="Entrar ou criar conta">
                    {(['entrar', 'criar'] as const).map((k) => (
                      <button key={k} type="button" aria-pressed={mode === k} onClick={() => { setMode(k); setErr(''); }} className="flex-1">
                        {mode === k && <motion.span layoutId="auth-pill" className="absolute inset-0 rounded-full" style={{ background: 'var(--pilula)' }} transition={{ type: 'spring', bounce: 0, duration: 0.3 }} />}
                        <span className="relative">{k === 'entrar' ? 'Já tenho conta' : 'Sou nova aqui'}</span>
                      </button>
                    ))}
                  </div>
                )}
                {mode === 'esqueci' && <p className="corpo -mt-2 text-[14.5px]" style={{ color: 'var(--tinta-2)' }}>Informe o e-mail da conta. Chega um link para criar uma senha nova.</p>}
                {mode === 'criar' && (
                  <label className="campo"><span>Como te chamo</span><input className="entrada" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={60} /></label>
                )}
                <label className="campo"><span>E-mail</span><input className="entrada" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
                {mode !== 'esqueci' && (
                  <label className="campo">
                    <span>Senha</span>
                    <span className="relative">
                      <input className="entrada pr-14" type={show ? 'text' : 'password'} autoComplete={mode === 'criar' ? 'new-password' : 'current-password'} required minLength={mode === 'criar' ? 8 : undefined} value={pass} onChange={(e) => setPass(e.target.value)} />
                      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Esconder senha' : 'Mostrar senha'} className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full" style={{ color: 'var(--tinta-2)' }}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                    </span>
                    {mode === 'criar' && <small className="text-[12.5px]" style={{ color: 'var(--tinta-3)' }}>Pelo menos 8 caracteres.</small>}
                  </label>
                )}
                {err && <p className="rounded-[14px] px-4 py-3 text-[14px]" style={{ background: 'var(--alerta-claro)', color: 'var(--alerta)' }} role="alert">{err}</p>}
                <Button type="submit" loading={busy} disabled={!email.trim() || (mode !== 'esqueci' && !pass)}>
                  {mode === 'entrar' ? 'Entrar' : mode === 'criar' ? 'Criar conta' : 'Mandar link'}
                </Button>
                <div className="flex flex-wrap justify-between gap-2">
                  {mode === 'entrar' && <button type="button" className="btn btn-fantasma -ml-3" onClick={() => { setMode('esqueci'); setErr(''); }}>Esqueci a senha</button>}
                  {mode === 'esqueci' && <button type="button" className="btn btn-fantasma -ml-3" onClick={() => { setMode('entrar'); setErr(''); }}>Voltar</button>}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
          <div className="grid gap-1 px-2 text-center">
            <button type="button" className="btn btn-fantasma mx-auto" onClick={enterLocal}>{account?.kind === 'local' ? 'Voltar sem conta' : 'Usar sem conta neste aparelho'}</button>
            <p className="text-[12.5px]" style={{ color: 'var(--tinta-3)' }}>Sem conta, o progresso fica só neste aparelho. Dá para criar a conta depois e levar tudo junto.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
