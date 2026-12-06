do $$
declare
  a uuid := '00000000-0000-4000-8000-0000000000aa';
  b uuid := '00000000-0000-4000-8000-0000000000bb';
  r record; out text := ''; n int;
begin
  -- usuários fictícios só dentro desta transação (ela é desfeita no fim pelo raise)
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'teste-a@exemplo.invalid', '{"name":"Teste A"}', now(), now()),
         (b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'teste-b@exemplo.invalid', '{}', now(), now());
  select display_name into r from public.profiles where id = a; out := out || 'perfil_trigger=' || coalesce(r.display_name,'NULL') || '; ';
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  select * into r from public.save_study_state('{"v":4,"n":1}'::jsonb, 0); out := out || 'save1 rev=' || r.rev || ' conflict=' || r.conflict || '; ';
  select * into r from public.save_study_state('{"v":4,"n":2}'::jsonb, 1); out := out || 'save2 rev=' || r.rev || ' conflict=' || r.conflict || '; ';
  select * into r from public.save_study_state('{"v":4,"n":3}'::jsonb, 1); out := out || 'save_stale rev=' || r.rev || ' conflict=' || r.conflict || ' server_n=' || (r.state->>'n') || '; ';
  insert into public.activity (kind, summary) values ('video', 'teste'); 
  select count(*) into n from public.activity; out := out || 'A_ve_hist=' || n || '; ';
  update public.profiles set display_name = 'Ste' where id = a; select display_name into r from public.profiles where id = a; out := out || 'A_edita_perfil=' || r.display_name || '; ';
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  select count(*) into n from public.study_state; out := out || 'B_ve_estado_de_A=' || n || '; ';
  select count(*) into n from public.activity; out := out || 'B_ve_hist_de_A=' || n || '; ';
  update public.study_state set state = '{}' where user_id = a; get diagnostics n = row_count; out := out || 'B_altera_A=' || n || '; ';
  begin
    insert into public.activity (user_id, kind, summary) values (a, 'video', 'invasão'); out := out || 'B_insere_em_A=SIM; ';
  exception when others then out := out || 'B_insere_em_A=bloqueado; ';
  end;
  execute 'set local role anon';
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin select count(*) into n from public.profiles; out := out || 'anon_ve_perfis=' || n || '; '; exception when others then out := out || 'anon_ve_perfis=bloqueado; '; end;
  begin
    perform public.save_study_state('{}'::jsonb, 0); out := out || 'anon_salva=SIM; ';
  exception when others then out := out || 'anon_salva=bloqueado; ';
  end;
  begin
    perform public.delete_my_account(); out := out || 'anon_exclui=SIM; ';
  exception when others then out := out || 'anon_exclui=bloqueado; ';
  end;
  raise exception 'RESULTADO: %', out;
end $$;
