-- News portals and the headlines fetched from them.

create table public.portals (
  id bigint generated always as identity primary key,
  name text not null,
  feed text not null unique,
  locale text not null check (locale in ('en', 'bn')),
  section text not null,
  active boolean not null default true,
  -- What went wrong at the last check; empty when it worked.
  error text,
  checked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.stories (
  id bigint generated always as identity primary key,
  portal_id bigint not null references public.portals on delete cascade,
  url text not null unique,
  title text not null,
  published_at timestamptz not null,
  created_at timestamptz not null default now(),
  -- Some outlets give a time in the future or move it at every update. A story never counts as newer than when we first saw it.
  shown_at timestamptz not null generated always as (least(published_at, created_at)) stored,
  hidden boolean not null default false
);

create index on public.stories (portal_id, shown_at desc);
create index on public.stories (shown_at desc);

-- Only the site's server may use these tables: no policies, so the public keys can read nothing.
alter table public.portals enable row level security;
alter table public.stories enable row level security;
revoke all on public.portals, public.stories from anon, authenticated;
grant select, insert, update, delete on public.portals, public.stories to service_role;

-- Saves fetched headlines and returns how many were new or reworded. Unchanged ones are not written again.
create function public.save_stories(items jsonb) returns bigint
language sql set search_path = '' as $$
  with saved as (
    insert into public.stories (portal_id, url, title, published_at)
    select portal_id, url, title, published_at
    from jsonb_to_recordset(items) as item (portal_id bigint, url text, title text, published_at timestamptz)
    on conflict (url) do update set title = excluded.title where stories.title <> excluded.title
    returning 1
  )
  select count(*) from saved
$$;
revoke execute on function public.save_stories from public, anon, authenticated;
grant execute on function public.save_stories to service_role;

-- Asks the site to fetch the news every 15 minutes, once both secrets are saved (see README.md).
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('fetch-news', '*/15 * * * *', $$
  select net.http_post(
    url := site.decrypted_secret || '/api/fetch-news',
    headers := jsonb_build_object('Authorization', 'Bearer ' || cron.decrypted_secret),
    timeout_milliseconds := 60000
  )
  from vault.decrypted_secrets site, vault.decrypted_secrets cron
  where site.name = 'site_url' and cron.name = 'cron_secret'
$$);
