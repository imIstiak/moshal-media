-- More about the people who use the dashboard. Only those who may manage users see it, and each person their own.
alter table public.admins
  add column if not exists phone text not null default '',
  add column if not exists address text not null default '',
  add column if not exists photo text not null default '';
