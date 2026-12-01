-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to re-run (uses IF NOT EXISTS / OR REPLACE).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- leads
create table if not exists public.leads (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,60}$'),
  name             text not null,
  city             text,
  whatsapp         text,            -- digits only, international, e.g. 923001234567
  phone            text,            -- display, e.g. +92 300 1234567
  email            text,
  photo_url        text,
  notes            text,            -- private, never sent to the demo page
  status           text not null default 'new'
                   check (status in ('new','sent','replied','won','lost')),
  sent_at          timestamptz,

  -- tracking roll-ups (kept up to date by record_event below)
  views            int  not null default 0,
  total_seconds    int  not null default 0,
  max_scroll       int  not null default 0,
  actions          int  not null default 0,
  last_action      text,
  first_viewed_at  timestamptz,
  last_viewed_at   timestamptz,

  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------- events
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  lead_id     uuid not null references public.leads(id) on delete cascade,
  session_id  text,
  type        text not null,        -- view | leave | section | act_*
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists events_lead_idx      on public.events (lead_id, created_at desc);
create index if not exists events_type_time_idx on public.events (type, created_at);

-- Lock the tables: only the server (service-role key) may touch them.
alter table public.leads  enable row level security;
alter table public.events enable row level security;

-- ------------------------------------------------- tracking (atomic write)
create or replace function public.record_event(
  p_slug text, p_session text, p_type text, p_meta jsonb
) returns void
language plpgsql security definer set search_path = public as $$
declare
  lid uuid; secs int; scr int;
begin
  select id into lid from leads where slug = p_slug;
  if lid is null then return; end if;

  insert into events (lead_id, session_id, type, meta)
  values (lid, left(coalesce(p_session, ''), 64), p_type, coalesce(p_meta, '{}'::jsonb));

  if p_type = 'view' then
    update leads
       set views = views + 1,
           first_viewed_at = coalesce(first_viewed_at, now()),
           last_viewed_at  = now()
     where id = lid;
  elsif p_type = 'leave' then
    secs := least(greatest(coalesce((p_meta->>'secs')::int, 0), 0), 600);
    scr  := least(greatest(coalesce((p_meta->>'scroll')::int, 0), 0), 100);
    update leads
       set total_seconds = total_seconds + secs,
           max_scroll    = greatest(max_scroll, scr),
           last_viewed_at = now()
     where id = lid;
  elsif p_type like 'act\_%' then
    update leads
       set actions = actions + 1, last_action = p_type, last_viewed_at = now()
     where id = lid;
  end if;
end $$;

revoke all on function public.record_event(text, text, text, jsonb) from public, anon, authenticated;

-- ------------------------------------------------ server permissions
-- Newer Supabase projects don't auto-grant table access to service_role. The server needs it.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.leads, public.events to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.record_event(text, text, text, jsonb) to service_role;
