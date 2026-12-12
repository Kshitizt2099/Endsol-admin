-- EndsolAdmin Supabase Schema
-- Generated from database_schema.xlsx + Service Creator requirements

-- 1. Users Table (matches database_schema.xlsx -> "Users Table")
create table if not exists public."Users" (
  phone_number text primary key,
  password text not null,
  created_at timestamptz not null default now()
);

-- 2. Contents Table (matches database_schema.xlsx -> "Contents Table")
-- Note: exact column casing/spelling preserved from database_schema.xlsx
create table if not exists public."Contents" (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  "tyepOfContent" text not null,
  content text not null,
  "Position" text
);

-- 3. Services Table (for Service Creator)
create table if not exists public.services (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text not null,
  description text not null,
  image_url text,
  features jsonb not null default '[]'::jsonb,
  starting_price integer not null default 0,
  currency_symbol text not null default '₹',
  billing_period text not null default 'mo',
  is_active boolean not null default true,
  sort_order integer not null default 0
);

-- Run this if `services` table already exists:
alter table public.services add column if not exists image_url text;
