-- Public, anonymous count for the social proof line under the hero:
-- "N people took the check in the last 30 days". Shown only from 25 upwards.
-- Run once in the Supabase SQL Editor, after 04_events.sql.
create or replace function public.checks_completed()
returns int language sql security definer set search_path = public as $$
  select count(*)::int from public.events
  where event = 'quiz_done' and created_at > now() - interval '30 days';
$$;
grant execute on function public.checks_completed() to anon, authenticated;
