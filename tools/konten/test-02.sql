-- Invented users: a invites b, c is a stranger. An existing account x lends its invitation to create a and c.
-- The raise at the end rolls everything back, also the changes to x.
do $$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); x uuid; k text; r text := ''; n int; j jsonb;
begin
  begin insert into auth.users(id, email) values (a, 'a@test.invalid'); r := r || ' ohne Code:OFFEN';
  exception when others then r := r || ' ohne Code:' || sqlerrm; end;
  begin insert into auth.users(id, email, raw_user_meta_data) values (a, 'a@test.invalid', '{"einladung":"FALSCH"}'); r := r || ' | falsch:OFFEN';
  exception when others then r := r || ' | falsch:' || sqlerrm; end;
  select id into x from auth.users limit 1;
  insert into public.einladung values (x, 'TESTX', now() + interval '1 day') on conflict (user_id) do update set code = 'TESTX', bis = excluded.bis;
  insert into auth.users(id, email, raw_user_meta_data) values (a, 'a@test.invalid', '{"einladung":"TESTX"}'), (c, 'c@test.invalid', '{"einladung":"TESTX"}');
  delete from public.freundschaft where von in (a, c);
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  k := public.meine_einladung() ->> 'code';
  r := r || ' | Code bleibt:' || (k = public.meine_einladung() ->> 'code') || ' neu anders:' || (k <> public.meine_einladung(true) ->> 'code');
  k := public.meine_einladung() ->> 'code';
  insert into auth.users(id, email, raw_user_meta_data) values (b, 'b@test.invalid', json_build_object('einladung', k)::jsonb);
  insert into public.profil(user_id, name) values (a, 'A'), (b, 'B'), (c, 'C');
  insert into public.karte(user_id, daten) values (a, '{"xp":1}'), (b, '{"xp":2}'), (c, '{"xp":3}');
  set local role authenticated;
  j := public.freunde(); r := r || ' | A vor Ja:' || (j -> 0 ->> 'art') || ' Karte:' || coalesce(j -> 0 ->> 'karte', 'null');
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  j := public.freunde(); r := r || ' | B vor Ja:' || (j -> 0 ->> 'art') || ' Karte:' || coalesce(j -> 0 ->> 'karte', 'null');
  perform public.freund_bestaetigen(a);
  r := r || ' | B bestaetigt sich selbst:' || (public.freunde() -> 0 ->> 'art') || ' | nochmal:' || public.freund_anfragen(k);
  select count(*) into n from public.karte; r := r || ' | B liest Karten direkt:' || n;
  begin select count(*) into n from public.einladung; r := r || ' | Einladungen:OFFEN'; exception when others then r := r || ' | Einladungen:' || sqlstate; end;
  begin insert into public.freundschaft values (b, c, true); r := r || ' | Freundschaft schreiben:OFFEN'; exception when others then r := r || ' | Freundschaft schreiben:' || sqlstate; end;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  r := r || ' | selbst:' || public.freund_anfragen(k) || ' unsinn:' || public.freund_anfragen('XX');
  perform public.freund_bestaetigen(b); r := r || ' | A nach Ja:' || (public.freunde() -> 0 -> 'karte')::text;
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  perform public.freund_entfernen(b); r := r || ' | C sieht:' || jsonb_array_length(public.freunde());
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  r := r || ' | B nach Ja:' || (public.freunde() -> 0 -> 'karte')::text;
  perform public.freund_entfernen(a); r := r || ' | beendet:' || jsonb_array_length(public.freunde());
  reset role;
  raise exception 'ERGEBNIS%', r;
end $$;
