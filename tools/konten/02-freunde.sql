-- Accounts, step 2: invitations and friends. Run once in the Supabase SQL editor, after 01-stand.sql.
-- Friends never read the learning state. They get a small card that the owner's app writes,
-- and only through freunde(), after both sides agreed.

create table public.karte (
  user_id    uuid primary key default auth.uid() references auth.users on delete cascade,
  daten      jsonb not null check (octet_length(daten::text) < 10000),
  updated_at timestamptz not null default now()
);
create table public.einladung (
  user_id uuid primary key references auth.users on delete cascade,
  code    text not null unique,
  bis     timestamptz not null
);
-- von typed in the code of an; an has to confirm.
create table public.freundschaft (
  von        uuid not null references auth.users on delete cascade,
  an         uuid not null references auth.users on delete cascade,
  bestaetigt boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (von, an),
  check (von <> an)
);
create unique index freundschaft_paar on public.freundschaft (least(von, an), greatest(von, an));
create index freundschaft_an on public.freundschaft (an);

alter table public.karte        enable row level security;
alter table public.einladung    enable row level security;
alter table public.freundschaft enable row level security;
revoke all on public.karte, public.einladung, public.freundschaft from anon, authenticated;
grant select, insert, update on public.karte to authenticated;
create policy "eigene Karte" on public.karte for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger karte_zeit before update on public.karte for each row execute function public.stand_zeit();
-- einladung and freundschaft have no policy on purpose: only the functions below touch them.

-- New accounts need a valid code. The friend request to the inviter is created right away.
create function public.nur_mit_einladung() returns trigger language plpgsql security definer set search_path = '' as $$
declare wer uuid;
begin
  select user_id into wer from public.einladung
    where code = new.raw_user_meta_data ->> 'einladung' and bis > now();
  if wer is null then raise exception 'einladung_ungueltig'; end if;
  if (select count(*) from auth.users where email_confirmed_at is not null) >= 30 then raise exception 'voll'; end if;
  insert into public.freundschaft (von, an) values (new.id, wer);
  return new;
end $$;
revoke all on function public.nur_mit_einladung() from public, anon, authenticated;
create trigger nur_mit_einladung after insert on auth.users for each row execute function public.nur_mit_einladung();

-- The own code. A new one replaces the old one. 10 random hex digits, valid for 7 days.
create function public.meine_einladung(neu boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid(); e public.einladung;
begin
  if ich is null then raise exception 'nicht angemeldet'; end if;
  select * into e from public.einladung where user_id = ich and bis > now();
  if neu or e.code is null then
    insert into public.einladung values (ich, upper(left(replace(gen_random_uuid()::text, '-', ''), 10)), now() + interval '7 days')
      on conflict (user_id) do update set code = excluded.code, bis = excluded.bis returning * into e;
  end if;
  return jsonb_build_object('code', e.code, 'bis', e.bis);
end $$;

-- Answers: angefragt, freunde, schon, selbst, ungueltig.
create function public.freund_anfragen(einladungscode text) returns text language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid(); wer uuid; f public.freundschaft;
begin
  if ich is null then raise exception 'nicht angemeldet'; end if;
  select user_id into wer from public.einladung where code = einladungscode and bis > now();
  if wer is null then return 'ungueltig'; end if;
  if wer = ich then return 'selbst'; end if;
  select * into f from public.freundschaft where least(von, an) = least(ich, wer) and greatest(von, an) = greatest(ich, wer);
  if f.von is null then insert into public.freundschaft (von, an) values (ich, wer); return 'angefragt'; end if;
  if f.bestaetigt then return 'freunde'; end if;
  if f.von = ich then return 'schon'; end if;
  -- Both typed in each other's code: both agreed.
  update public.freundschaft set bestaetigt = true where von = wer and an = ich;
  return 'freunde';
end $$;

create function public.freund_bestaetigen(wer uuid) returns void language sql security definer set search_path = '' as $$
  update public.freundschaft set bestaetigt = true where von = wer and an = auth.uid();
$$;
-- Ends a friendship, declines a request or takes the own request back.
create function public.freund_entfernen(wer uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.freundschaft where (von = wer and an = auth.uid()) or (von = auth.uid() and an = wer);
$$;

create function public.freunde() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.user_id, 'name', p.name,
      'art', case when f.bestaetigt then 'freund' when f.an = auth.uid() then 'anfrage' else 'wartet' end,
      'karte', case when f.bestaetigt then k.daten end,
      'stand', case when f.bestaetigt then k.updated_at end) order by lower(p.name)), '[]'::jsonb)
  from public.freundschaft f
  join public.profil p on p.user_id = case when f.von = auth.uid() then f.an else f.von end
  left join public.karte k on k.user_id = p.user_id
  where auth.uid() in (f.von, f.an);
$$;

revoke all on function public.meine_einladung(boolean), public.freund_anfragen(text), public.freund_bestaetigen(uuid), public.freund_entfernen(uuid), public.freunde() from public, anon;
grant execute on function public.meine_einladung(boolean), public.freund_anfragen(text), public.freund_bestaetigen(uuid), public.freund_entfernen(uuid), public.freunde() to authenticated;
