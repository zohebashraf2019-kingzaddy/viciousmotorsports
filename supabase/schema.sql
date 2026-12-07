-- VMS Tires & Suspension — appointment + contact schema
-- Run in Supabase: SQL Editor → New query → paste → Run.

create extension if not exists pgcrypto;

do $$ begin
  create type appointment_status as enum ('requested', 'confirmed', 'rescheduled', 'declined', 'completed', 'cancelled');
exception when duplicate_object then null; end $$;

create table if not exists public.appointments (
  id              uuid primary key default gen_random_uuid(),
  access_token    text not null default encode(gen_random_bytes(18), 'hex'), -- lets the customer view their own status
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  status          appointment_status not null default 'requested',

  full_name       text not null,
  phone           text not null,
  email           text not null,
  vehicle_year    int  not null check (vehicle_year between 1900 and 2100),
  vehicle_make    text not null,
  vehicle_model   text not null,
  service         text not null,
  preferred_date  date not null,
  preferred_time  text not null,
  description     text,
  photo_path      text,

  confirmed_date  date,
  confirmed_time  text,
  business_note   text,
  source          text not null default 'website'
);

create index if not exists appointments_created_idx on public.appointments (created_at desc);
create index if not exists appointments_status_idx  on public.appointments (status);

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null,
  email      text not null,
  phone      text,
  message    text not null
);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists appointments_touch on public.appointments;
create trigger appointments_touch before update on public.appointments
  for each row execute function public.touch_updated_at();

-- Lock tables down: only the server (service-role key) reads/writes. No public policies.
alter table public.appointments     enable row level security;
alter table public.contact_messages enable row level security;

-- Private bucket for optional vehicle photos (viewed by staff via signed URLs).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vehicle-photos', 'vehicle-photos', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do nothing;
