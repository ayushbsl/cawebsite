-- Run this in the CA website project's Supabase SQL editor.
-- The public site can insert enquiries but cannot read, update, or delete them.

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (
    char_length(email) <= 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  service text not null check (char_length(btrim(service)) between 1 and 100),
  message text check (message is null or char_length(message) <= 5000),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

revoke all on table public.enquiries from anon, authenticated;
grant usage on schema public to anon;
grant insert on table public.enquiries to anon;

drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries
  for insert
  to anon
  with check (true);
