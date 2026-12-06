-- Maná · revisão do 1º ano da BSSM
-- Perfil, estado do estudo (um documento por pessoa, com revisão para não sobrescrever outro aparelho) e histórico.

-- ---------- Perfis ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "perfil: ler o próprio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "perfil: criar o próprio" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "perfil: editar o próprio" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- ---------- Estado do estudo ----------
create table if not exists public.study_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint study_state_tamanho check (pg_column_size(state) < 512000)
);

alter table public.study_state enable row level security;

create policy "estado: ler o próprio" on public.study_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "estado: criar o próprio" on public.study_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "estado: editar o próprio" on public.study_state
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "estado: apagar o próprio" on public.study_state
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Salva o estado só se ninguém salvou outra versão no meio do caminho (rev igual à base).
-- Em conflito, devolve a versão do banco para o aparelho juntar e tentar de novo.
create or replace function public.save_study_state(p_state jsonb, p_base_rev bigint)
returns table (rev bigint, state jsonb, conflict boolean)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  cur_rev bigint;
  cur_state jsonb;
begin
  if uid is null then
    raise exception 'não autenticado' using errcode = '28000';
  end if;
  select s.rev, s.state into cur_rev, cur_state from public.study_state s where s.user_id = uid for update;
  if not found then
    insert into public.study_state (user_id, state, rev) values (uid, p_state, 1);
    return query select 1::bigint, p_state, false;
  elsif cur_rev = p_base_rev then
    update public.study_state s set state = p_state, rev = cur_rev + 1, updated_at = now() where s.user_id = uid;
    return query select cur_rev + 1, p_state, false;
  else
    return query select cur_rev, cur_state, true;
  end if;
end;
$$;

revoke all on function public.save_study_state(jsonb, bigint) from public, anon;
grant execute on function public.save_study_state(jsonb, bigint) to authenticated;

-- ---------- Histórico ----------
create table if not exists public.activity (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('video', 'video_undo', 'leitura', 'leitura_undo', 'folga', 'recuperar', 'ajuste', 'importar', 'zerar', 'conta')),
  summary text not null check (char_length(summary) <= 280),
  payload jsonb not null default '{}'::jsonb,
  day date not null default current_date,
  source text not null default 'app' check (source in ('app', 'api')),
  created_at timestamptz not null default now()
);

create index if not exists activity_user_created_idx on public.activity (user_id, created_at desc);

alter table public.activity enable row level security;

create policy "histórico: ler o próprio" on public.activity
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "histórico: registrar o próprio" on public.activity
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "histórico: apagar o próprio" on public.activity
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------- Novo cadastro cria o perfil ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(trim(coalesce(new.raw_user_meta_data ->> 'name', '')), 60), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- updated_at do perfil ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------- Excluir a própria conta ----------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'não autenticado' using errcode = '28000';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
