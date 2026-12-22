-- Accounts, step 1: the learning state and the name of each user. Run once in the Supabase SQL editor.
-- Row level security decides who sees what; the key in the app is public on purpose.

create table public.stand (
  user_id    uuid primary key default auth.uid() references auth.users on delete cascade,
  state      jsonb not null check (octet_length(state::text) < 3000000),
  rev        integer not null default 1,
  updated_at timestamptz not null default now()
);

create table public.profil (
  user_id    uuid primary key default auth.uid() references auth.users on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 30),
  created_at timestamptz not null default now()
);

alter table public.stand  enable row level security;
alter table public.profil enable row level security;

revoke all on public.stand, public.profil from anon, authenticated;
grant select, insert, update on public.stand, public.profil to authenticated;

create policy "eigener Stand" on public.stand for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "eigenes Profil" on public.profil for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.stand_zeit() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger stand_zeit before update on public.stand for each row execute function public.stand_zeit();

-- Deletes the caller's own account; state and profile go with it (on delete cascade).
create function public.konto_loeschen() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.konto_loeschen() from public, anon;
grant execute on function public.konto_loeschen() to authenticated;
