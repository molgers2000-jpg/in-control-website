-- 1. Activation emails: two short nudges to start Module 1 (day 2 and day 6 after sign up).
-- 2. Founding count: how many of the 100 founding places are left, counted from real purchases only.
-- Run once in the Supabase SQL Editor, after 01_schema.sql and 03_schedule.sql (it reuses the vault secrets from 03).
-- Then deploy the function supabase/functions/send-activation (same way as send-reminders).

create table if not exists public.activation_log (
  user_id uuid references auth.users(id) on delete cascade,
  kind text not null check (kind in ('day2','day6')),
  sent_at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.activation_log enable row level security;
-- No policies: only the server function (service role) reads and writes this table.

-- People due for a nudge. Day 2: no Module 1 lesson done yet. Day 6: Module 1 not finished (4 lessons).
-- Only people who keep emails on (profiles.reminders) and only within 3 days of the due date.
create or replace function public.activation_recipients(p_kind text)
returns table(user_id uuid, email text, first_name text, lessons_done int)
language sql security definer set search_path = public as $$
  select p.id, u.email::text, p.first_name, coalesce(cardinality(g.lessons), 0)
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.progress g on g.user_id = p.id and g.module = 0
  where p.reminders
    and u.email_confirmed_at is not null
    and p.created_at <= now() - (case when p_kind = 'day2' then interval '2 days' else interval '6 days' end)
    and p.created_at >  now() - (case when p_kind = 'day2' then interval '5 days' else interval '9 days' end)
    and coalesce(cardinality(g.lessons), 0) < (case when p_kind = 'day2' then 1 else 4 end)
    and not exists (select 1 from public.activation_log l where l.user_id = p.id and l.kind = p_kind);
$$;
revoke all on function public.activation_recipients(text) from public, anon, authenticated;

-- Founding places left (100 minus real Navigator Path purchases; demo purchases do not count).
create or replace function public.founding_left()
returns int language sql security definer set search_path = public as $$
  select greatest(0, 100 - (select count(*) from public.purchases where product = 'journey' and source <> 'demo'))::int;
$$;
grant execute on function public.founding_left() to anon, authenticated;

-- Check for activation emails once an hour.
select cron.schedule(
  'send-activation-emails',
  '7 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/send-activation',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
