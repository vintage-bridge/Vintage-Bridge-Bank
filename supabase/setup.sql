-- =============================================================================
-- Vintage Bridge Bank — Supabase setup (fictional demonstration project)
-- =============================================================================
-- NOT YET EXECUTED. Review this file, then run it once in your own Supabase
-- project: Dashboard → SQL Editor → New query → paste → Run.
--
-- What it creates:
--   1. Tables: customers, bank_accounts, transactions, statements, notifications
--   2. Row Level Security so each signed-in customer can only read their own rows
--   3. A trigger that creates a customer profile plus one Checking and one Savings
--      demonstration account (both $0.00) whenever a Supabase Auth user signs up
--   4. Private storage buckets for profile photos and statements, with per-user policies
--
-- The app only uses the publishable key. Customers can never insert accounts,
-- change balances, or create transactions; those columns are not granted to them.
-- The script is safe to re-run: it uses IF NOT EXISTS / OR REPLACE / DROP IF EXISTS.
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.customers (
  id          uuid primary key references auth.users (id) on delete cascade,
  first_name  text not null check (char_length(first_name) between 1 and 50),
  last_name   text not null default '' check (char_length(last_name) <= 50),
  email       text not null,
  photo_path  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.bank_accounts (
  id              uuid primary key default gen_random_uuid(),
  customer_id     uuid not null references public.customers (id) on delete cascade,
  kind            text not null check (kind in ('checking', 'savings')),
  -- Fictional 10-digit demonstration identifier; displayed masked as DEMO-CHK-1234.
  account_number  text not null unique
                  default lpad((floor(random() * 9000000000) + 1000000000)::bigint::text, 10, '0'),
  -- Simulated balance in cents. Every account starts at exactly 0 ($0.00).
  balance_cents   bigint not null default 0 check (balance_cents >= 0),
  currency        text not null default 'USD' check (currency = 'USD'),
  status          text not null default 'active' check (status in ('active', 'frozen', 'closed')),
  created_at      timestamptz not null default now(),
  unique (customer_id, kind)
);

create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  account_id   uuid not null references public.bank_accounts (id) on delete cascade,
  customer_id  uuid not null references public.customers (id) on delete cascade,
  posted_at    timestamptz not null default now(),
  description  text not null check (char_length(description) <= 140),
  category     text not null default 'Other' check (char_length(category) <= 40),
  amount_cents bigint not null,
  status       text not null default 'posted' check (status in ('posted', 'pending', 'declined')),
  created_at   timestamptz not null default now()
);
create index if not exists transactions_customer_posted_idx on public.transactions (customer_id, posted_at desc);

create table if not exists public.statements (
  id            uuid primary key default gen_random_uuid(),
  account_id    uuid not null references public.bank_accounts (id) on delete cascade,
  customer_id   uuid not null references public.customers (id) on delete cascade,
  period_start  date not null,
  period_end    date not null check (period_end >= period_start),
  -- Path inside the private "statements" bucket: <customer_id>/<file>.pdf.
  -- Only add files that are clearly labelled as fictional demonstration documents.
  file_path     text,
  created_at    timestamptz not null default now()
);

create table if not exists public.notifications (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references public.customers (id) on delete cascade,
  title        text not null check (char_length(title) <= 120),
  message      text not null check (char_length(message) <= 1000),
  created_at   timestamptz not null default now(),
  read_at      timestamptz
);
create index if not exists notifications_customer_created_idx on public.notifications (customer_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 2. Row Level Security and column privileges
-- -----------------------------------------------------------------------------

alter table public.customers     enable row level security;
alter table public.bank_accounts enable row level security;
alter table public.transactions  enable row level security;
alter table public.statements    enable row level security;
alter table public.notifications enable row level security;

revoke all on public.customers, public.bank_accounts, public.transactions, public.statements, public.notifications
  from anon, authenticated;

grant select on public.customers, public.bank_accounts, public.transactions, public.statements, public.notifications
  to authenticated;

-- Customers may edit only their names and photo path, and mark notifications read.
grant update (first_name, last_name, photo_path, updated_at) on public.customers to authenticated;
grant update (read_at) on public.notifications to authenticated;

drop policy if exists customers_select_own on public.customers;
create policy customers_select_own on public.customers
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists customers_update_own on public.customers;
create policy customers_update_own on public.customers
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists bank_accounts_select_own on public.bank_accounts;
create policy bank_accounts_select_own on public.bank_accounts
  for select to authenticated using ((select auth.uid()) = customer_id);

drop policy if exists transactions_select_own on public.transactions;
create policy transactions_select_own on public.transactions
  for select to authenticated using ((select auth.uid()) = customer_id);

drop policy if exists statements_select_own on public.statements;
create policy statements_select_own on public.statements
  for select to authenticated using ((select auth.uid()) = customer_id);

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select to authenticated using ((select auth.uid()) = customer_id);

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update to authenticated using ((select auth.uid()) = customer_id) with check ((select auth.uid()) = customer_id);

-- -----------------------------------------------------------------------------
-- 3. Create profile + two $0.00 demo accounts for every new Auth user
-- -----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_first text := left(nullif(trim(new.raw_user_meta_data ->> 'first_name'), ''), 50);
  v_last  text := left(coalesce(trim(new.raw_user_meta_data ->> 'last_name'), ''), 50);
begin
  insert into public.customers (id, first_name, last_name, email)
  values (new.id, coalesce(v_first, left(split_part(new.email, '@', 1), 50)), v_last, lower(new.email))
  on conflict (id) do nothing;

  insert into public.bank_accounts (customer_id, kind, balance_cents)
  values (new.id, 'checking', 0), (new.id, 'savings', 0)
  on conflict (customer_id, kind) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep customers.email in sync when a user changes their email through Supabase Auth.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.customers set email = lower(new.email), updated_at = now() where id = new.id;
  return new;
end;
$$;

revoke execute on function public.handle_user_email_change() from public, anon, authenticated;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- -----------------------------------------------------------------------------
-- 4. Storage: private buckets with per-user folders (<user_id>/<file>)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('statements', 'statements', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

drop policy if exists "profile photos: read own" on storage.objects;
create policy "profile photos: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "profile photos: upload own" on storage.objects;
create policy "profile photos: upload own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "profile photos: delete own" on storage.objects;
create policy "profile photos: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "statements: read own" on storage.objects;
create policy "statements: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'statements' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;

-- -----------------------------------------------------------------------------
-- Optional backfill: create profiles/accounts for Auth users that existed before
-- this script ran. Uncomment and run separately if needed.
-- -----------------------------------------------------------------------------
-- insert into public.customers (id, first_name, last_name, email)
-- select u.id,
--        coalesce(nullif(trim(u.raw_user_meta_data ->> 'first_name'), ''), split_part(u.email, '@', 1)),
--        coalesce(trim(u.raw_user_meta_data ->> 'last_name'), ''),
--        lower(u.email)
-- from auth.users u
-- on conflict (id) do nothing;
--
-- insert into public.bank_accounts (customer_id, kind, balance_cents)
-- select c.id, k.kind, 0 from public.customers c cross join (values ('checking'), ('savings')) as k(kind)
-- on conflict (customer_id, kind) do nothing;
