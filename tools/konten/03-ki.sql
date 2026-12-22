-- Accounts, step 3: who may use the AI check. Run in the Supabase SQL editor.
-- The mark sits in raw_app_meta_data: users cannot change it themselves, and it is part of the sign-in token
-- (claim app_metadata.ki), so app and server function can both read it. It arrives with the next token, within an hour.
-- Only the first account (Kelvin): Google's free tier may not be offered to other users in the EU.
update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"ki": true}'::jsonb
where id = (select id from auth.users order by created_at limit 1);

select p.name, u.created_at::date as seit, coalesce(u.raw_app_meta_data->>'ki', 'nein') as ki
from auth.users u left join public.profil p on p.user_id = u.id order by u.created_at;
