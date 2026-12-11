-- In Charge of AI: database setup. Paste into Supabase > SQL Editor and press Run, once.

-- 1. Profiles: one row per person, created automatically when they sign up.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  country text not null default '',
  is_eu boolean not null default false,
  marketing_consent boolean not null default false,
  consent_version text,
  consent_at timestamptz,
  reminders boolean not null default true,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Fill the profile from the details the sign-up form sends along.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, first_name, country, is_eu, marketing_consent, consent_version, consent_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'country', ''),
    coalesce((new.raw_user_meta_data->>'is_eu')::boolean, false),
    coalesce((new.raw_user_meta_data->>'marketing')::boolean, false),
    new.raw_user_meta_data->>'consent_version',
    now()
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- 2. Quiz answers, module progress and purchases.
create table public.quiz_results (
  user_id uuid primary key references auth.users(id) on delete cascade,
  answers jsonb not null,
  updated_at timestamptz not null default now()
);
create table public.progress (
  user_id uuid references auth.users(id) on delete cascade,
  module int not null check (module between 0 and 6),
  lessons int[] not null default '{}',
  primary key (user_id, module)
);
-- Prices (set in the payment provider later): module EUR 39, journey EUR 199 (founding offer EUR 149 for the first 100 members).
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product text not null check (product in ('module','journey')),
  module int check (module between 1 and 6),
  amount_cents int,
  source text not null default 'demo',
  created_at timestamptz not null default now(),
  check ((product = 'module') = (module is not null))
);

-- 3. Live sessions (scheduled by the admin) and their meeting links (admin only, sent by email).
create table public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  duration_min int not null default 90,
  description text not null default '',
  created_at timestamptz not null default now()
);
create table public.live_session_links (
  session_id uuid primary key references public.live_sessions(id) on delete cascade,
  meeting_link text not null default ''
);
create table public.reminder_log (
  session_id uuid references public.live_sessions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  kind text not null check (kind in ('3d','1h')),
  sent_at timestamptz not null default now(),
  primary key (session_id, user_id, kind)
);

-- 4. Security rules: people only see and change their own data; only admins manage sessions.
alter table public.profiles enable row level security;
alter table public.quiz_results enable row level security;
alter table public.progress enable row level security;
alter table public.purchases enable row level security;
alter table public.live_sessions enable row level security;
alter table public.live_session_links enable row level security;
alter table public.reminder_log enable row level security;

create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- Stop people from making themselves admin.
revoke update on public.profiles from authenticated;
grant update (first_name, country, marketing_consent, reminders) on public.profiles to authenticated;

create policy "own quiz" on public.quiz_results for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own progress" on public.progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own purchases read" on public.purchases for select using (user_id = auth.uid() or public.is_admin());
-- TEMPORARY while checkout is simulated: people can record a purchase themselves.
-- Remove this policy when payments are connected; purchases will then be written by the payment webhook.
create policy "demo purchase" on public.purchases for insert with check (user_id = auth.uid() and source = 'demo');

create policy "sessions visible to all" on public.live_sessions for select using (true);
create policy "admin manages sessions" on public.live_sessions for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manages links" on public.live_session_links for all using (public.is_admin()) with check (public.is_admin());
create policy "admin reads reminder log" on public.reminder_log for select using (public.is_admin());

-- 5. Who gets a reminder: reminders switched on, and either bought the full journey
--    or this is their free first session (the first session after they signed up).
--    Live sessions are included in the full journey; single modules do not include them.
create function public.reminder_recipients(p_session uuid, p_kind text)
returns table (user_id uuid, email text, first_name text)
language sql stable security definer set search_path = '' as $$
  select p.id, u.email::text, p.first_name
  from public.profiles p
  join auth.users u on u.id = p.id
  join public.live_sessions s on s.id = p_session
  where p.reminders
    and u.email_confirmed_at is not null
    and not exists (select 1 from public.reminder_log r where r.session_id = s.id and r.user_id = p.id and r.kind = p_kind)
    and (
      exists (select 1 from public.purchases b where b.user_id = p.id and b.product = 'journey')
      or s.id = (select s2.id from public.live_sessions s2 where s2.starts_at >= p.created_at order by s2.starts_at limit 1)
    )
$$;
revoke execute on function public.reminder_recipients(uuid, text) from public, anon, authenticated;
grant execute on function public.reminder_recipients(uuid, text) to service_role;

-- 6. Table permissions for the website (newer Supabase projects do not grant these automatically).
grant usage on schema public to anon, authenticated;
grant select on public.live_sessions to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (first_name, country, marketing_consent, reminders) on public.profiles to authenticated;
grant select, insert, update, delete on public.quiz_results to authenticated;
grant select, insert, update, delete on public.progress to authenticated;
grant select, insert on public.purchases to authenticated;
grant insert, update, delete on public.live_sessions to authenticated;
grant select, insert, update, delete on public.live_session_links to authenticated;
grant select on public.reminder_log to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
-- The reminder function uses the service role.
grant select, insert, update, delete on all tables in schema public to service_role;
