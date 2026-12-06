-- O projeto não concede acesso automático às tabelas novas pela Data API: concessões explícitas, só para quem entrou.
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.study_state to authenticated;
grant select, insert, delete on public.activity to authenticated;
revoke all on public.profiles, public.study_state, public.activity from anon;
