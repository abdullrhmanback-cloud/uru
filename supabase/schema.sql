-- =========================================================
-- URU — jobs table, security policies, and expiry automation
-- Run this once in the Supabase SQL Editor for your project.
-- =========================================================

create extension if not exists pgcrypto;

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_title text not null check (char_length(job_title) between 3 and 120),
  specialty text not null,
  city text not null,
  address text not null check (char_length(address) between 5 and 250),
  -- Stored as digits-only international format, e.g. "9647712345678".
  -- This check enforces valid Iraqi mobile prefixes at the database level
  -- as a second line of defense behind the client-side validation.
  phone_number text not null check (phone_number ~ '^964(77|78|75|79)\d{8}$'),
  job_type text not null check (job_type in ('freelance', 'permanent')),
  salary numeric check (salary is null or salary > 0),
  details text check (details is null or char_length(details) <= 600)
);

create index if not exists jobs_created_at_idx on public.jobs (created_at desc);

alter table public.jobs enable row level security;

-- Anyone (the anon key) can publish a job — no auth required, this is the
-- "zero friction" posting flow.
drop policy if exists "public can insert jobs" on public.jobs;
create policy "public can insert jobs"
  on public.jobs
  for insert
  to anon
  with check (true);

-- Anyone can read jobs, but only while they are 30 days old or newer.
-- The scheduled job below hard-deletes anything past that window, so this
-- is defense-in-depth rather than the only thing keeping old data hidden.
drop policy if exists "public can read recent jobs" on public.jobs;
create policy "public can read recent jobs"
  on public.jobs
  for select
  to anon
  using (created_at >= now() - interval '30 days');

-- No UPDATE or DELETE policy is defined for the anon role, so with RLS
-- enabled both operations are denied by default — there is no way for a
-- client to tamper with or remove a listing once posted.

-- =========================================================
-- Expiry automation
-- =========================================================

create or replace function public.delete_expired_jobs()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.jobs where created_at < now() - interval '30 days';
end;
$$;

-- pg_cron must be enabled first: Supabase Dashboard → Database → Extensions
-- → search "pg_cron" → Enable. Then run the lines below.
create extension if not exists pg_cron;

select cron.schedule(
  'uru-delete-expired-jobs',
  '0 3 * * *', -- every day at 03:00 UTC
  $$ select public.delete_expired_jobs(); $$
);

-- =========================================================
-- Reference queries used by the application
-- =========================================================

-- Active jobs (created within the last 14 days):
-- select * from jobs where created_at >= now() - interval '14 days' order by created_at desc;

-- Archived jobs (15–30 days old):
-- select * from jobs
-- where created_at < now() - interval '14 days'
--   and created_at >= now() - interval '30 days'
-- order by created_at desc;

-- Manual one-off cleanup, if you ever need to run it by hand:
-- select public.delete_expired_jobs();
