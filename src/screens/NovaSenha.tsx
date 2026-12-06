import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { useStudy } from '@/store/study';
import { Button, Wordmark } from '@/components/ui';
import { authError } from './Entrar';

export default function NovaSenha() {
  const signedIn = useStudy((s) => s.signedIn);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (a.length < 8) { setErr('A senha precisa ter pelo menos 8 caracteres.'); return; }
    if (a !== b) { setErr('As duas senhas não estão iguais.'); return; }
    setBusy(true); setErr('');
    const { data, error } = await supabase.auth.updateUser({ password: a });
    setBusy(false);
    if (error || !data.user) { setErr(authError(error) || 'O link expirou. Peça outro em "Esqueci a senha".'); return; }
    history.replaceState(null, '', '/');
    useStudy.getState().showToast('Senha nova salva.');
    await signedIn(data.user);
  };

  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={submit} className="card grid w-full max-w-[420px] gap-5 p-7" noValidate>
        <Wordmark className="text-[28px]" />
        <h1 className="subtitulo text-[26px]">Crie uma senha nova</h1>
        <label className="campo"><span>Senha nova</span><input className="entrada" type="password" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} data-autofocus /></label>
        <label className="campo"><span>Repita a senha</span><input className="entrada" type="password" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} /></label>
        {err && <p className="rounded-[14px] px-4 py-3 text-[14px]" style={{ background: 'var(--alerta-claro)', color: 'var(--alerta)' }} role="alert">{err}</p>}
        <Button type="submit" loading={busy} disabled={!a || !b}>Salvar senha</Button>
      </form>
    </div>
  );
}
