-- In Charge of AI: online verification of the Foundations certificate.
-- Run once in the Supabase SQL Editor. Safe to run again.
--
-- What this does:
--   A signed-in learner registers their certificate (id, name on it, completion date, points).
--   Anyone with the id can check it on inchargeofai.com/#/verify/<id>. Nobody can list certificates.
-- What it does not do:
--   The simulator runs in the browser, so the server cannot replay how the week was played.
--   Verification proves the certificate was registered by a signed-in account on a given date,
--   not that the server watched every answer. The verify page says so.

create table if not exists public.certificates (
  id text primary key check (id ~ '^ICAI-F-[A-Z0-9]{4}-[A-Z0-9]{4}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Certificate of Applied AI Literacy: Foundations',
  holder_name text not null check (char_length(holder_name) between 2 and 60),
  completed_on date not null,
  points int not null check (points between 0 and 500),
  classification text not null default 'Checker',
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revoked boolean not null default false
);
create unique index if not exists certificates_one_per_user on public.certificates (user_id, title);

alter table public.certificates enable row level security;
drop policy if exists "own certificates" on public.certificates;
create policy "own certificates" on public.certificates for select using (user_id = auth.uid() or public.is_admin());
-- No insert or update policy: writes only go through issue_certificate below.
grant select on public.certificates to authenticated;

-- Register (or update the name on) the signed-in user's certificate. One per account.
create or replace function public.issue_certificate(p_id text, p_name text, p_completed date, p_points int)
returns text language plpgsql security definer set search_path = public as $$
declare v_existing text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  -- Tuesday to Friday are paid, so only people who own the full week (or an admin testing) can register.
  if not public.is_admin() and not exists (select 1 from entitlements where user_id = auth.uid() and product_id = 'think') then
    raise exception 'needs the full week';
  end if;
  if p_completed > current_date + 1 or p_completed < date '2026-12-01' then raise exception 'bad date'; end if;
  select id into v_existing from certificates where user_id = auth.uid() and title = 'Certificate of Applied AI Literacy: Foundations';
  if v_existing is not null then
    update certificates set holder_name = trim(p_name), updated_at = now() where id = v_existing;
    return v_existing;
  end if;
  insert into certificates (id, user_id, holder_name, completed_on, points) values (p_id, auth.uid(), trim(p_name), p_completed, p_points);
  return p_id;
end $$;
revoke all on function public.issue_certificate(text, text, date, int) from public;
grant execute on function public.issue_certificate(text, text, date, int) to authenticated;

-- Public lookup by exact id. Returns nothing for unknown or revoked ids. No email, no user id.
create or replace function public.verify_certificate(p_id text)
returns table (id text, title text, holder_name text, completed_on date, classification text, registered_at timestamptz)
language sql security definer set search_path = public stable as $$
  select c.id, c.title, c.holder_name, c.completed_on, c.classification, c.registered_at
  from certificates c where c.id = upper(trim(p_id)) and not c.revoked;
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;
