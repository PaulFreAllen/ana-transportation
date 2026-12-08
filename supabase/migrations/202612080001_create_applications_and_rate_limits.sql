-- Migration: Create applications and persistent rate_limits tables with strict RLS
-- Phase 3: Database schema and security policies

create extension if not exists pgcrypto;

-- 1. Applications table
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  application_type text not null,
  driver_type text,
  owns_truck boolean,
  truck_information text,
  message text,
  status text not null default 'New',
  telegram_notification_status text not null default 'pending',
  telegram_retry_count integer not null default 0,
  telegram_last_error text,
  telegram_last_attempt_at timestamptz,
  telegram_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint applications_full_name_len check (char_length(full_name) between 2 and 120),
  constraint applications_phone_len check (char_length(phone) between 7 and 32),
  constraint applications_email_len check (char_length(email) between 5 and 254),
  constraint applications_message_len check (message is null or char_length(message) <= 2000),
  constraint applications_type_check check (application_type in ('company_driver', 'owner_operator')),
  constraint applications_driver_type_check check (driver_type is null or driver_type in ('Solo', 'Team')),
  constraint applications_status_check check (status in ('New', 'Contacted', 'In Review', 'Approved', 'Rejected')),
  constraint applications_telegram_status_check check (telegram_notification_status in ('pending', 'sent', 'failed')),
  constraint applications_telegram_retry_nonneg check (telegram_retry_count >= 0),
  constraint applications_category_fields_check check (
    (
      application_type = 'company_driver'
      and driver_type is not null
      and owns_truck is not null
      and truck_information is null
    )
    or
    (
      application_type = 'owner_operator'
      and truck_information is not null
      and char_length(truck_information) between 3 and 500
      and driver_type is null
      and owns_truck is null
    )
  )
);

create index if not exists idx_applications_created_at
  on public.applications (created_at desc);

create index if not exists idx_applications_status
  on public.applications (status);

create index if not exists idx_applications_telegram_retry
  on public.applications (telegram_notification_status, telegram_last_attempt_at)
  where telegram_notification_status in ('pending', 'failed');

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at
  before update on public.applications
  for each row
  execute function public.set_updated_at();

-- Strict RLS: deny all public (anon / authenticated) access.
-- Only service_role (used inside Edge Functions) can access applications.
alter table public.applications enable row level security;
revoke all on table public.applications from anon, authenticated;

-- 2. Persistent rate limiting table
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  request_count integer not null default 1,
  updated_at timestamptz not null default now()
);

create index if not exists idx_rate_limits_updated_at
  on public.rate_limits (updated_at);

alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;

-- Atomic rate-limit check & increment RPC (service_role only)
create or replace function public.check_rate_limit(
  p_key text,
  p_max_requests integer default 5,
  p_window_seconds integer default 900
)
returns table (
  allowed boolean,
  remaining integer,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_window interval := make_interval(secs => p_window_seconds);
  v_row public.rate_limits%rowtype;
  v_elapsed integer;
begin
  insert into public.rate_limits as rl (key, window_start, request_count, updated_at)
  values (p_key, v_now, 1, v_now)
  on conflict (key) do update
    set
      request_count = case
        when rl.window_start + v_window <= v_now then 1
        else rl.request_count + 1
      end,
      window_start = case
        when rl.window_start + v_window <= v_now then v_now
        else rl.window_start
      end,
      updated_at = v_now
  returning * into v_row;

  if v_row.request_count > p_max_requests then
    v_elapsed := greatest(0, floor(extract(epoch from (v_now - v_row.window_start)))::integer);
    return query select false, 0, greatest(1, p_window_seconds - v_elapsed);
  else
    return query select true, greatest(0, p_max_requests - v_row.request_count), 0;
  end if;
end;
$$;

revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
