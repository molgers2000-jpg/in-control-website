-- In Charge of AI: products and entitlements for Stripe payments (test mode first).
-- Run once in the Supabase SQL Editor. Safe to run again.
-- Rule: paying gives ACCESS (an entitlement). Achievements are never bought.

create table if not exists public.products (
  id text primary key,
  kind text not null check (kind in ('experience','membership','event','specialist')),
  title text not null,
  price_cents int not null check (price_cents >= 0),
  currency text not null default 'eur',
  achievement text,
  sort int not null default 0,
  active boolean not null default true
);

create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id),
  source text not null check (source in ('purchase','trial','corporate','migration','gift','demo')),
  stripe_session text unique,
  amount_cents int,
  livemode boolean not null default false,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.entitlements enable row level security;
drop policy if exists "products readable" on public.products;
create policy "products readable" on public.products for select using (true);
drop policy if exists "own entitlements" on public.entitlements;
create policy "own entitlements" on public.entitlements for select using (user_id = auth.uid() or public.is_admin());
-- No insert or update policy: only the stripe-webhook function (service role) writes entitlements.
grant select on public.products to anon, authenticated;
grant select on public.entitlements to authenticated;

-- Change a price here (or later in the admin screen), never in the code.
insert into public.products (id, kind, title, price_cents, achievement, sort) values
  ('think','experience','Think: Can I trust AI?',900,'Checker',1),
  ('create','experience','Create: Can I make AI work for me?',2900,'Pilot',2),
  ('delegate','experience','Delegate: Can I delegate work to AI?',4900,'AI Manager',3),
  ('lead','experience','Lead: Can I lead a digital team?',6900,'Navigator',4)
on conflict (id) do nothing;
-- Society memberships (EUR 9 a month, EUR 89 a year) are added in Phase 5 as Stripe subscriptions.
