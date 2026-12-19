-- In Charge of AI, Human Agency Simulator: data foundation (DRAFT, do not run yet).
-- Phase 1 stores progress in the browser only. This schema is what Phase 2 moves it to.
-- Design rules: content is versioned, every decision is stored with who did what (agency),
-- payments buy entitlements, achievements are only written by the assessment function, never by the client.

-- Products and entitlements are in 08_payments.sql (ready to run).

-- Authored scenarios. Versioned so old attempts stay explainable after content changes.
create table if not exists public.scenarios (
  id text not null,
  version int not null,
  experience text not null,                  -- discovery, think, create, delegate, lead, daily, monthly
  capability text not null,                  -- verify, purpose, delegate, own, ...
  category text not null check (category in ('ai_right','ai_wrong_fact','wrong_problem','missing_context','needs_values')),
  content jsonb not null,                    -- variants per working world, options, consequences
  published_at timestamptz,
  primary key (id, version)
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  experience text not null,
  day text,
  contexts text[] not null default '{}',
  pattern text,                              -- internal behavioural pattern, never shown as an award
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists public.decisions (
  id bigint generated always as identity primary key,
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  scenario_id text not null,
  scenario_version int not null,
  variant text not null,
  choice text not null,
  quality text not null check (quality in ('good','over','lucky','ok','weak')),
  agency jsonb not null,                     -- [["Chose the supplier","sam"], ...]
  confidence smallint,                       -- optional 1 to 5
  open_text text check (open_text is null or char_length(open_text) <= 600),
  created_at timestamptz not null default now()
);

-- Earned, never bought. Insert only through a security definer function that checks the assessment.
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement text not null,
  attempt_id uuid references public.attempts(id),
  verify_code text unique not null default encode(gen_random_bytes(6),'hex'),
  earned_at timestamptz not null default now(),
  unique (user_id, achievement)
);

create table if not exists public.manual_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('principle','instruction','agreement','template','checklist')),
  text text not null check (char_length(text) <= 400),
  source text not null default 'you',
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  contexts text[] not null default '{}',
  research_consent boolean not null default false,
  research_consent_at timestamptz,
  email_daily boolean not null default false,
  email_live boolean not null default true
);

alter table public.scenarios enable row level security;
alter table public.attempts enable row level security;
alter table public.decisions enable row level security;
alter table public.achievements enable row level security;
alter table public.manual_items enable row level security;
alter table public.preferences enable row level security;

create policy "published scenarios readable" on public.scenarios for select using (published_at is not null or public.is_admin());
create policy "own attempts" on public.attempts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own decisions" on public.decisions for all
  using (exists (select 1 from public.attempts a where a.id = attempt_id and a.user_id = auth.uid()))
  with check (exists (select 1 from public.attempts a where a.id = attempt_id and a.user_id = auth.uid()));
create policy "own achievements read" on public.achievements for select using (user_id = auth.uid() or public.is_admin());
create policy "own manual" on public.manual_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own preferences" on public.preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
-- No insert policy on achievements: only a server side assessment function writes them.
