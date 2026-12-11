-- Anonymous funnel counts for the admin page.
-- No cookies, no user ids, no IP addresses: only an event name (for example "quiz_done")
-- and an optional short detail (for example the question number).
-- Run once in the Supabase SQL Editor, after 01_schema.sql.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  event text not null check (char_length(event) between 1 and 40),
  detail text check (detail is null or char_length(detail) <= 40),
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;

drop policy if exists "anyone can add an event" on public.events;
create policy "anyone can add an event" on public.events
  for insert to anon, authenticated
  with check (event ~ '^[a-z_]+$' and (detail is null or detail ~ '^[a-z0-9_]+$'));

drop policy if exists "admin reads events" on public.events;
create policy "admin reads events" on public.events
  for select using (public.is_admin());

grant insert on public.events to anon, authenticated;

-- Counts per event for the last N days, admins only.
create or replace function public.event_counts(days int default 30)
returns table(event text, detail text, n bigint)
language sql security definer set search_path = public as $$
  select e.event, e.detail, count(*)::bigint
  from public.events e
  where public.is_admin() and e.created_at > now() - make_interval(days => days)
  group by e.event, e.detail;
$$;
grant execute on function public.event_counts(int) to authenticated;
