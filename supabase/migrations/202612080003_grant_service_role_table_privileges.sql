-- Migration: Grant narrow table privileges on public.applications to service_role
-- Preserves RLS and keeps anon/authenticated and public.rate_limits restricted.

grant select, insert, update on table public.applications to service_role;
