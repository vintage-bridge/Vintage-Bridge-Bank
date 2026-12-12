-- =============================================================================
-- Vintage Bridge Bank — EmailJS verification codes (run AFTER supabase/setup.sql)
-- =============================================================================
-- Run once: Supabase Dashboard → SQL Editor → New query → paste → Run.
-- Safe to re-run. It does not modify or delete any existing table or data.
--
-- Creates:
--   * public.auth_otp_codes  — hashed one-time codes (never the codes themselves)
--   * issue_auth_otp()       — atomically enforces cooldown + rate limits, retires the
--                              previous code and stores a new hash
--   * verify_auth_otp()      — atomically checks expiry, attempts and single use
--   * get_auth_user_by_email() — lets the server check whether an address is registered
--
-- Row Level Security is enabled with NO policies and all privileges are revoked from
-- anon/authenticated, so browsers can never read or change codes. Only the server,
-- using the service-role key, can call these functions.
-- =============================================================================

begin;

create table if not exists public.auth_otp_codes (
  id              uuid primary key default gen_random_uuid(),
  email           text not null check (email = lower(email) and char_length(email) <= 254),
  purpose         text not null check (purpose in ('signup', 'login', 'recovery')),
  user_id         uuid references auth.users (id) on delete cascade,
  code_hash       text not null check (char_length(code_hash) = 64),
  ip_hash         text,
  attempts        integer not null default 0,
  max_attempts    integer not null default 5,
  expires_at      timestamptz not null,
  consumed_at     timestamptz,
  invalidated_at  timestamptz,
  created_at      timestamptz not null default now()
);

create index if not exists auth_otp_codes_email_idx on public.auth_otp_codes (email, created_at desc);
create index if not exists auth_otp_codes_ip_idx on public.auth_otp_codes (ip_hash, created_at desc);

alter table public.auth_otp_codes enable row level security;
alter table public.auth_otp_codes force row level security;
revoke all on public.auth_otp_codes from public, anon, authenticated;
grant select, insert, update, delete on public.auth_otp_codes to service_role;

-- -----------------------------------------------------------------------------
-- Issue a code. Returns status: ok | cooldown | rate_limited
-- -----------------------------------------------------------------------------
create or replace function public.issue_auth_otp(
  p_email               text,
  p_purpose             text,
  p_user_id             uuid,
  p_code_hash           text,
  p_ip_hash             text,
  p_ttl_seconds         integer default 600,
  p_cooldown_seconds    integer default 60,
  p_max_per_email_hour  integer default 6,
  p_max_per_ip_hour     integer default 20,
  p_max_attempts        integer default 5
)
returns table (status text, otp_id uuid, retry_after_seconds integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(p_email));
  v_last  timestamptz;
  v_count integer;
  v_id    uuid;
begin
  -- Serialise concurrent requests for the same address so limits can't be raced.
  perform pg_advisory_xact_lock(hashtextextended('auth_otp:' || v_email, 0));

  delete from public.auth_otp_codes where email = v_email and created_at < now() - interval '1 day';

  select max(c.created_at) into v_last
  from public.auth_otp_codes c
  where c.email = v_email and c.purpose = p_purpose;

  if v_last is not null and v_last > now() - make_interval(secs => p_cooldown_seconds) then
    return query select 'cooldown'::text, null::uuid,
      greatest(1, ceil(extract(epoch from (v_last + make_interval(secs => p_cooldown_seconds) - now())))::integer);
    return;
  end if;

  select count(*) into v_count
  from public.auth_otp_codes c
  where c.email = v_email and c.created_at > now() - interval '1 hour';
  if v_count >= p_max_per_email_hour then
    return query select 'rate_limited'::text, null::uuid, 3600;
    return;
  end if;

  if p_ip_hash is not null then
    select count(*) into v_count
    from public.auth_otp_codes c
    where c.ip_hash = p_ip_hash and c.created_at > now() - interval '1 hour';
    if v_count >= p_max_per_ip_hour then
      return query select 'rate_limited'::text, null::uuid, 3600;
      return;
    end if;
  end if;

  update public.auth_otp_codes c
  set invalidated_at = now()
  where c.email = v_email and c.purpose = p_purpose
    and c.consumed_at is null and c.invalidated_at is null;

  insert into public.auth_otp_codes (email, purpose, user_id, code_hash, ip_hash, max_attempts, expires_at)
  values (v_email, p_purpose, p_user_id, p_code_hash, p_ip_hash, p_max_attempts, now() + make_interval(secs => p_ttl_seconds))
  returning id into v_id;

  return query select 'ok'::text, v_id, 0;
end;
$$;

-- -----------------------------------------------------------------------------
-- Verify a code. Returns status: ok | incorrect | locked | expired | used | invalid
-- -----------------------------------------------------------------------------
create or replace function public.verify_auth_otp(
  p_otp_id     uuid,
  p_email      text,
  p_purpose    text,
  p_code_hash  text
)
returns table (status text, user_id uuid, attempts_left integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.auth_otp_codes%rowtype;
begin
  select * into v_row
  from public.auth_otp_codes c
  where c.id = p_otp_id and c.email = lower(trim(p_email)) and c.purpose = p_purpose
  for update;

  if not found or v_row.invalidated_at is not null then
    return query select 'invalid'::text, null::uuid, 0;
    return;
  end if;
  if v_row.consumed_at is not null then
    return query select 'used'::text, null::uuid, 0;
    return;
  end if;
  if v_row.expires_at <= now() then
    return query select 'expired'::text, null::uuid, 0;
    return;
  end if;
  if v_row.attempts >= v_row.max_attempts then
    return query select 'locked'::text, null::uuid, 0;
    return;
  end if;

  if v_row.code_hash = p_code_hash then
    update public.auth_otp_codes set consumed_at = now() where id = v_row.id;
    return query select 'ok'::text, v_row.user_id, 0;
    return;
  end if;

  update public.auth_otp_codes set attempts = attempts + 1 where id = v_row.id;
  if v_row.attempts + 1 >= v_row.max_attempts then
    return query select 'locked'::text, null::uuid, 0;
  else
    return query select 'incorrect'::text, null::uuid, v_row.max_attempts - v_row.attempts - 1;
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- Look up an Auth user by email (server only).
-- -----------------------------------------------------------------------------
create or replace function public.get_auth_user_by_email(p_email text)
returns table (id uuid, email_confirmed_at timestamptz, first_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email_confirmed_at, nullif(trim(u.raw_user_meta_data ->> 'first_name'), '')
  from auth.users u
  where lower(u.email) = lower(trim(p_email))
  limit 1;
$$;

revoke execute on function public.issue_auth_otp(text, text, uuid, text, text, integer, integer, integer, integer, integer)
  from public, anon, authenticated;
revoke execute on function public.verify_auth_otp(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.get_auth_user_by_email(text) from public, anon, authenticated;

grant execute on function public.issue_auth_otp(text, text, uuid, text, text, integer, integer, integer, integer, integer)
  to service_role;
grant execute on function public.verify_auth_otp(uuid, text, text, text) to service_role;
grant execute on function public.get_auth_user_by_email(text) to service_role;

commit;
