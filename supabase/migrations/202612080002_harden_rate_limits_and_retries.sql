-- Migration: Harden rate limiting, function search_path, and atomic Telegram retry claiming
-- Preserves 202612080001_create_applications_and_rate_limits.sql and existing records.

-- 1. Fix mutable search_path on set_updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Allow 'processing' status for atomic Telegram retry claiming
alter table public.applications
  drop constraint if exists applications_telegram_status_check;

alter table public.applications
  add constraint applications_telegram_status_check
  check (telegram_notification_status in ('pending', 'processing', 'sent', 'failed'));

drop index if exists public.idx_applications_telegram_retry;
create index idx_applications_telegram_retry
  on public.applications (telegram_notification_status, telegram_last_attempt_at)
  where telegram_notification_status in ('pending', 'processing', 'failed');

-- 3. Harden check_rate_limit with expired-row cleanup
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
  -- Prune stale rate-limit records older than 24 hours
  delete from public.rate_limits
  where updated_at < v_now - interval '24 hours';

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

-- 4. Atomic Telegram retry claimer with SQL-side backoff filtering and FOR UPDATE SKIP LOCKED
create or replace function public.claim_telegram_retries(
  p_batch_limit integer default 25,
  p_max_retries integer default 5,
  p_stale_seconds integer default 120
)
returns setof public.applications
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
begin
  return query
  with claimed as (
    select a.id
    from public.applications a
    where a.telegram_retry_count < p_max_retries
      and (
        (
          a.telegram_notification_status = 'failed'
          and (
            a.telegram_last_attempt_at is null
            or a.telegram_last_attempt_at <= v_now - make_interval(
              mins => least(60, (power(2, greatest(0, a.telegram_retry_count - 1)))::integer)
            )
          )
        )
        or (
          a.telegram_notification_status in ('pending', 'processing')
          and coalesce(a.telegram_last_attempt_at, a.created_at) <= v_now - make_interval(secs => p_stale_seconds)
        )
      )
    order by a.created_at asc
    limit greatest(1, least(p_batch_limit, 100))
    for update skip locked
  )
  update public.applications app
  set
    telegram_notification_status = 'processing',
    telegram_last_attempt_at = v_now
  from claimed
  where app.id = claimed.id
  returning app.*;
end;
$$;

revoke all on function public.claim_telegram_retries(integer, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_telegram_retries(integer, integer, integer) to service_role;
