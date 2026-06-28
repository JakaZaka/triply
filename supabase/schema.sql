-- Supabase SQL schema for Group Availability Planner
create extension if not exists pgcrypto;

create table events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date not null,
  end_date date not null,
  created_at timestamptz default now()
);

create table participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  name text not null,
  created_at timestamptz default now()
);

create unique index participants_event_name_lower on participants(event_id, lower(name));

create table availability (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid references participants(id) on delete cascade,
  date date not null
);

create index on availability(date);
create index on availability(participant_id);
