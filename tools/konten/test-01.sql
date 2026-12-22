-- Checks the access rules with two invented users. The raise at the end rolls everything back.
do $$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); n int; r text := '';
begin
  insert into auth.users(id, email) values (a, 'a@test.invalid'), (b, 'b@test.invalid');
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  insert into public.stand(state) values ('{"x":1}'); insert into public.profil(name) values ('A');
  select count(*) into n from public.stand; r := r || ' A sieht eigene:' || n;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  select count(*) into n from public.stand; r := r || ' | B sieht Stand:' || n;
  select count(*) into n from public.profil; r := r || ' | B sieht Profil:' || n;
  update public.stand set rev = 99; get diagnostics n = row_count; r := r || ' | B aendert:' || n;
  begin insert into public.stand(user_id, state) values (a, '{}'); r := r || ' | B schreibt als A: OFFEN';
  exception when others then r := r || ' | B schreibt als A: gesperrt'; end;
  perform public.konto_loeschen();
  reset role;
  select count(*) into n from auth.users where id in (a, b); r := r || ' | nach Loeschen von B uebrig:' || n;
  select count(*) into n from public.stand where user_id = a; r := r || ' | Stand A noch da:' || n;
  raise exception 'ERGEBNIS%', r;
end $$;
