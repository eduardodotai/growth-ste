import { create } from 'zustand';
import { useMemo } from 'react';
import type { User } from '@supabase/supabase-js';
import { arrivedFrom, supabase } from '@/lib/supabase';
import { currentDay } from '@/lib/today';
import { computePlan } from '@/engine/plan';
import { defaultState, mergeStates, sanitizeState, type StudyState } from '@/engine/state';
import { dshort } from '@/engine/dates';

export type Account = { kind: 'local' } | { kind: 'cloud'; id: string; email: string };
export type Phase = 'boot' | 'auth' | 'onboarding' | 'ready' | 'nova-senha';
export type SyncStatus = 'local' | 'saving' | 'saved' | 'offline' | 'error';
export type ActivityKind = 'video' | 'video_undo' | 'leitura' | 'leitura_undo' | 'folga' | 'recuperar' | 'ajuste' | 'importar' | 'zerar' | 'conta';

export interface Activity { id: string; kind: ActivityKind; summary: string; day: string; at: string; source?: 'app' | 'api' }
export interface Toast { id: number; text: string; tone?: 'ok' | 'erro' | 'info'; undo?: boolean }

interface Cache { state: StudyState; rev: number; dirty: boolean; name: string; history: Activity[]; outbox: Omit<Activity, 'id'>[] }

const cacheKey = (a: Account) => 'mana:v1:' + (a.kind === 'local' ? 'local' : a.id);
const MODE_KEY = 'mana:modo';

function readCache(a: Account): Cache | null {
  try {
    const raw = localStorage.getItem(cacheKey(a));
    if (!raw) return null;
    const o = JSON.parse(raw);
    return { state: sanitizeState(o.state), rev: Number(o.rev) || 0, dirty: !!o.dirty, name: String(o.name || ''), history: Array.isArray(o.history) ? o.history.slice(0, 80) : [], outbox: Array.isArray(o.outbox) ? o.outbox : [] };
  } catch { return null; }
}

interface Store {
  phase: Phase;
  account: Account | null;
  name: string;
  state: StudyState;
  rev: number;
  dirty: boolean;
  sync: SyncStatus;
  today: string;
  history: Activity[];
  outbox: Omit<Activity, 'id'>[];
  toast: Toast | null;
  undoStack: { state: StudyState; summary: string }[];
  bootError: string | null;

  boot: () => Promise<void>;
  enterLocal: () => void;
  signedIn: (u: User) => Promise<void>;
  signOut: () => Promise<void>;
  finishOnboarding: (patch: Partial<StudyState>, name: string) => void;
  commit: (next: StudyState, act: { kind: ActivityKind; summary: string }, opts?: { undoable?: boolean; toast?: string | false }) => void;
  undo: () => void;
  setName: (name: string) => Promise<void>;
  showToast: (text: string, tone?: Toast['tone'], undo?: boolean) => void;
  hideToast: () => void;
  refreshToday: () => void;
  pull: () => Promise<void>;
  setPhase: (p: Phase) => void;
}

let pushTimer: ReturnType<typeof setTimeout> | undefined;
let pushing = false, pushAgain = false;
let toastSeq = 0;

export const useStudy = create<Store>((set, get) => {
  const persist = () => {
    const { account, state, rev, dirty, name, history, outbox } = get();
    if (!account) return;
    try { localStorage.setItem(cacheKey(account), JSON.stringify({ state, rev, dirty, name, history: history.slice(0, 80), outbox })); } catch { /* armazenamento cheio */ }
  };

  const schedulePush = () => {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { void push(); }, 700);
  };

  async function push(): Promise<void> {
    const { account } = get();
    if (!supabase || !account || account.kind !== 'cloud') return;
    if (pushing) { pushAgain = true; return; }
    if (!navigator.onLine) { set({ sync: 'offline' }); return; }
    pushing = true;
    set({ sync: 'saving' });
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const { state, rev } = get();
        const { data, error } = await supabase.rpc('save_study_state', { p_state: state, p_base_rev: rev });
        if (error) throw error;
        const row = Array.isArray(data) ? data[0] : data;
        if (!row) throw new Error('sem resposta');
        if (!row.conflict) {
          // se mudou de novo enquanto salvava, fica sujo para o próximo envio
          const changed = get().state !== state;
          set({ rev: Number(row.rev), dirty: changed, sync: 'saved' });
          persist();
          if (changed) pushAgain = true;
          break;
        }
        const server = sanitizeState(row.state);
        set({ state: mergeStates(get().state, server), rev: Number(row.rev) });
      }
      await flushOutbox();
    } catch {
      set({ sync: navigator.onLine ? 'error' : 'offline' });
    } finally {
      pushing = false;
      if (pushAgain) { pushAgain = false; schedulePush(); }
    }
  }

  async function flushOutbox() {
    const { account, outbox } = get();
    if (!supabase || !account || account.kind !== 'cloud' || !outbox.length) return;
    const rows = outbox.map((o) => ({ kind: o.kind, summary: o.summary.slice(0, 280), day: o.day, source: 'app' }));
    const { error } = await supabase.from('activity').insert(rows);
    if (!error) { set({ outbox: [] }); persist(); }
  }

  async function loadHistory() {
    if (!supabase) return;
    const { data } = await supabase.from('activity').select('id, kind, summary, day, created_at, source').order('created_at', { ascending: false }).limit(80);
    if (data) set({ history: data.map((r) => ({ id: String(r.id), kind: r.kind, summary: r.summary, day: r.day, at: r.created_at, source: r.source })) });
  }

  return {
    phase: 'boot',
    account: null,
    name: '',
    state: defaultState(),
    rev: 0,
    dirty: false,
    sync: 'local',
    today: currentDay(),
    history: [],
    outbox: [],
    toast: null,
    undoStack: [],
    bootError: null,

    setPhase: (p) => set({ phase: p }),

    boot: async () => {
      set({ today: currentDay() });
      if (!supabase) { get().enterLocal(); return; }
      // veio do link de troca de senha: fica nessa tela até salvar (o aviso da biblioteca chega depois da sessão)
      if (arrivedFrom.recovery) set({ phase: 'nova-senha' });
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') { set({ phase: 'nova-senha' }); return; }
        if (get().phase === 'nova-senha') return;
        if (event === 'SIGNED_IN' && session?.user) {
          const a = get().account;
          if (!a || a.kind !== 'cloud' || a.id !== session.user.id) void get().signedIn(session.user);
        }
        if (event === 'SIGNED_OUT') {
          if (get().account?.kind === 'cloud') set({ account: null, phase: 'auth', history: [], undoStack: [] });
        }
      });
      try {
        const { data } = await supabase.auth.getSession();
        if (get().phase === 'nova-senha') {
          // o link não abriu sessão (vencido ou já usado): volta para entrar, com o aviso
          if (!data.session) { arrivedFrom.linkError = arrivedFrom.linkError || 'sem_sessao'; set({ phase: 'auth' }); }
          return;
        }
        if (data.session?.user) { await get().signedIn(data.session.user); return; }
      } catch { /* sem rede: cai no local se já usava */ }
      if (localStorage.getItem(MODE_KEY) === 'local') { get().enterLocal(); return; }
      if (get().phase === 'boot') set({ phase: 'auth' });
    },

    enterLocal: () => {
      const account: Account = { kind: 'local' };
      localStorage.setItem(MODE_KEY, 'local');
      const c = readCache(account);
      if (c) set({ account, state: c.state, rev: 0, dirty: false, name: c.name, history: c.history, sync: 'local', phase: 'ready' });
      else set({ account, state: defaultState(), rev: 0, dirty: false, name: '', history: [], sync: 'local', phase: 'onboarding' });
    },

    signedIn: async (u) => {
      const account: Account = { kind: 'cloud', id: u.id, email: u.email || '' };
      const cache = readCache(account);
      const guest = readCache({ kind: 'local' });
      const metaName = String((u.user_metadata as Record<string, unknown>)?.name || '');
      set({ account, sync: 'saving', bootError: null });
      if (cache) set({ state: cache.state, rev: cache.rev, dirty: cache.dirty, name: cache.name || metaName, history: cache.history, outbox: cache.outbox, phase: 'ready' });
      try {
        const [{ data: row, error: e1 }, { data: prof }] = await Promise.all([
          supabase!.from('study_state').select('state, rev').eq('user_id', u.id).maybeSingle(),
          supabase!.from('profiles').select('display_name').eq('id', u.id).maybeSingle(),
        ]);
        if (e1) throw e1;
        const name = prof?.display_name || cache?.name || metaName || guest?.name || '';
        set({ name });
        if (row) {
          const server = sanitizeState(row.state);
          if (cache?.dirty && cache.rev === Number(row.rev)) {
            set({ state: cache.state, rev: Number(row.rev), dirty: true, phase: 'ready' });
            schedulePush();
          } else if (cache?.dirty) {
            set({ state: mergeStates(cache.state, server), rev: Number(row.rev), dirty: true, phase: 'ready' });
            schedulePush();
          } else {
            set({ state: server, rev: Number(row.rev), dirty: false, sync: 'saved', phase: 'ready' });
          }
        } else if (guest && localStorage.getItem(MODE_KEY) === 'local') {
          // trouxe o progresso do modo sem conta para a conta nova
          set({ state: guest.state, rev: 0, dirty: true, name: name || guest.name, phase: 'ready' });
          localStorage.removeItem(MODE_KEY);
          get().showToast('Seu progresso deste aparelho foi para a sua conta.', 'ok');
          schedulePush();
        } else if (cache) {
          set({ rev: 0, dirty: true, phase: 'ready' });
          schedulePush();
        } else {
          set({ state: defaultState(), rev: 0, dirty: false, sync: 'saved', phase: 'onboarding' });
        }
        if (prof && !prof.display_name && name) void supabase!.from('profiles').update({ display_name: name }).eq('id', u.id);
        persist();
        void loadHistory().then(persist);
        void flushOutbox();
      } catch {
        if (cache) set({ sync: navigator.onLine ? 'error' : 'offline', phase: 'ready' });
        else set({ phase: 'onboarding', sync: navigator.onLine ? 'error' : 'offline' });
      }
    },

    signOut: async () => {
      const { account } = get();
      clearTimeout(pushTimer);
      if (account?.kind === 'cloud' && get().dirty) await push();
      if (account?.kind === 'local') localStorage.removeItem(MODE_KEY);
      if (supabase && account?.kind === 'cloud') await supabase.auth.signOut();
      set({ account: null, phase: 'auth', history: [], undoStack: [], state: defaultState(), rev: 0, name: '' });
    },

    finishOnboarding: (patch, name) => {
      const state = sanitizeState({ ...defaultState(), ...patch, v: 4 });
      set({ state, name, phase: 'ready', dirty: true });
      get().commit(state, { kind: 'ajuste', summary: 'Plano montado: ' + dshort(state.start) + ' a ' + dshort(state.end) + '.' }, { undoable: false, toast: false });
      const { account } = get();
      if (supabase && account?.kind === 'cloud' && name) void supabase.from('profiles').update({ display_name: name.slice(0, 60) }).eq('id', account.id);
    },

    commit: (next, act, opts = {}) => {
      const prev = get().state;
      const entry: Omit<Activity, 'id'> = { kind: act.kind, summary: act.summary, day: get().today, at: new Date().toISOString(), source: 'app' };
      const undoStack = opts.undoable === false ? get().undoStack : [{ state: prev, summary: act.summary }, ...get().undoStack].slice(0, 20);
      set({
        state: next, dirty: true, undoStack,
        history: [{ ...entry, id: 'l' + Date.now() }, ...get().history].slice(0, 80),
        outbox: get().account?.kind === 'cloud' ? [...get().outbox, entry] : get().outbox,
      });
      persist();
      if (opts.toast !== false) get().showToast(opts.toast || act.summary, 'ok', opts.undoable !== false);
      if (get().account?.kind === 'cloud') schedulePush(); else set({ dirty: false });
    },

    undo: () => {
      const [top, ...rest] = get().undoStack;
      if (!top) return;
      set({ undoStack: rest });
      const entry = { kind: 'ajuste' as ActivityKind, summary: 'Desfeito: ' + top.summary };
      set({ state: top.state });
      get().commit(top.state, entry, { undoable: false, toast: 'Desfeito.' });
    },

    setName: async (name) => {
      set({ name });
      persist();
      const { account } = get();
      if (supabase && account?.kind === 'cloud') await supabase.from('profiles').update({ display_name: name.slice(0, 60) }).eq('id', account.id);
    },

    showToast: (text, tone = 'ok', undo = false) => set({ toast: { id: ++toastSeq, text, tone, undo } }),
    hideToast: () => set({ toast: null }),
    refreshToday: () => { const t = currentDay(); if (t !== get().today) set({ today: t }); },

    pull: async () => {
      const { account, dirty } = get();
      if (!supabase || !account || account.kind !== 'cloud') return;
      if (dirty) { await push(); return; }
      const { data } = await supabase.from('study_state').select('state, rev').eq('user_id', account.id).maybeSingle();
      if (data && Number(data.rev) !== get().rev) { set({ state: sanitizeState(data.state), rev: Number(data.rev), sync: 'saved' }); persist(); }
    },
  };
});

/** Plano calculado para o estado e o dia atuais. */
export function usePlan() {
  const state = useStudy((s) => s.state);
  const today = useStudy((s) => s.today);
  return useMemo(() => computePlan(state, today), [state, today]);
}

export function firstName(name: string): string {
  return (name || '').trim().split(/\s+/)[0] || '';
}
