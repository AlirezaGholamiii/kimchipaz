-- Run this after the original schema if your project already exists.

alter table if exists menu_items add column if not exists name_fa text;
alter table if exists menu_items add column if not exists description_fa text;

create table if not exists admin_users (
  id            uuid primary key default uuid_generate_v4(),
  email         text not null unique,
  phone         text unique,
  password_hash text not null,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create table if not exists admin_reset_otps (
  id          uuid primary key default uuid_generate_v4(),
  admin_id    uuid not null references admin_users(id) on delete cascade,
  otp_hash    text not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz default now()
);

create index if not exists idx_admin_reset_otps_admin on admin_reset_otps(admin_id, created_at desc);

alter table if exists admin_users enable row level security;
alter table if exists admin_reset_otps enable row level security;
