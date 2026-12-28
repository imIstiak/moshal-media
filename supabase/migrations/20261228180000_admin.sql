-- The admin dashboard: categories, statuses, own articles, the home page, users with roles, and settings.

create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_en text not null,
  name_bn text not null,
  position integer not null default 1000,
  visible boolean not null default true
);

insert into public.categories (slug, name_en, name_bn, position) values
  ('world', 'World', 'বিশ্ব', 1),
  ('bangladesh', 'Bangladesh', 'বাংলাদেশ', 2),
  ('business', 'Business', 'ব্যবসা', 3),
  ('politics', 'Politics', 'রাজনীতি', 4),
  ('economy', 'Economy', 'অর্থনীতি', 5),
  ('finance', 'Finance', 'ফিন্যান্স', 6),
  ('health', 'Health', 'স্বাস্থ্য', 7),
  ('tech', 'Tech', 'প্রযুক্তি', 8),
  ('sports', 'Sports', 'খেলা', 9);

create table public.settings (
  -- Only one row can exist.
  id boolean primary key default true check (id),
  auto_publish boolean not null default true,
  -- Set when the first owner is created: the example articles are then in the database, and the site reads them from here.
  ready boolean not null default false
);
insert into public.settings default values;

-- Fetched headlines get a status and a category of their own.
alter table public.portals add foreign key (section) references public.categories;

alter table public.stories
  add column section text references public.categories,
  -- A deleted headline stays as a marker for a while, or the next fetch would bring it back.
  add column status text not null default 'published' check (status in ('published', 'draft', 'archived', 'deleted'));
update public.stories set section = portals.section, status = case when hidden then 'archived' else 'published' end
  from public.portals where portals.id = portal_id;
alter table public.stories alter column section set not null, drop column hidden;
create index on public.stories (status, shown_at desc);
create index on public.stories (section, status, shown_at desc);

create or replace function public.save_stories(items jsonb) returns bigint
language sql set search_path = '' as $$
  with saved as (
    insert into public.stories (portal_id, url, title, published_at, section, status)
    select item.portal_id, item.url, item.title, item.published_at, portals.section,
      (select case when auto_publish then 'published' else 'draft' end from public.settings)
    from jsonb_to_recordset(items) as item (portal_id bigint, url text, title text, published_at timestamptz)
    join public.portals on portals.id = item.portal_id
    on conflict (url) do update set title = excluded.title where stories.title <> excluded.title and stories.status <> 'deleted'
    returning 1
  )
  select count(*) from saved
$$;

-- Own articles, written in one or both languages.
create table public.authors (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_en text not null,
  name_bn text not null,
  bio_en text not null default '',
  bio_bn text not null default ''
);

create table public.articles (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  status text not null default 'draft' check (status in ('published', 'draft', 'archived')),
  section text not null references public.categories,
  author_id bigint not null references public.authors,
  -- The file name in the "photos" bucket, or a full address for the example articles.
  image text not null default '',
  minutes integer not null default 1,
  title_en text not null default '',
  title_bn text not null default '',
  excerpt_en text not null default '',
  excerpt_bn text not null default '',
  alt_en text not null default '',
  alt_bn text not null default '',
  body_en text not null default '',
  body_bn text not null default '',
  -- Whether it can be shown in a language.
  ready_en boolean generated always as (title_en <> '' and excerpt_en <> '' and alt_en <> '' and body_en <> '') stored,
  ready_bn boolean generated always as (title_bn <> '' and excerpt_bn <> '' and alt_bn <> '' and body_bn <> '') stored,
  -- Set when it is first published.
  published_at timestamptz,
  updated_at timestamptz not null default now()
);
create index on public.articles (status, published_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('photos', 'photos', true, 5000000, array['image/jpeg']);

-- The home page. Each block shows its pinned news first; the free places fill up with the newest news when "auto" is on.
-- The site adds the blocks together with the example articles (src/data/starter.ts).
create table public.home_blocks (
  key text primary key,
  shown boolean not null default true,
  auto boolean not null default true,
  count integer not null check (count between 1 and 24),
  -- Empty means every category.
  section text references public.categories,
  title_en text not null default '',
  title_bn text not null default ''
);

create table public.home_pins (
  id bigint generated always as identity primary key,
  block text not null references public.home_blocks on delete cascade,
  article_id bigint references public.articles on delete cascade,
  story_id bigint references public.stories on delete cascade,
  position integer not null default 1000,
  check (num_nonnulls(article_id, story_id) = 1),
  unique (block, article_id),
  unique (block, story_id)
);

-- Deletes a category after moving everything in it to another one, all or nothing.
create function public.remove_category(old_slug text, new_slug text) returns void
language plpgsql set search_path = '' as $$
begin
  update public.portals set section = new_slug where section = old_slug;
  update public.stories set section = new_slug where section = old_slug;
  update public.articles set section = new_slug where section = old_slug;
  update public.home_blocks set section = new_slug where section = old_slug;
  delete from public.categories where slug = old_slug;
end
$$;
revoke execute on function public.remove_category from public, anon, authenticated;
grant execute on function public.remove_category to service_role;

-- People who may use /admin. Their passwords are kept by Supabase Auth.
create table public.roles (
  id bigint generated always as identity primary key,
  name text not null unique,
  permissions text[] not null default '{}'
    check (permissions <@ array['news', 'articles', 'home', 'portals', 'categories', 'users', 'settings']),
  is_owner boolean not null default false
);
create unique index on public.roles (is_owner) where is_owner;
insert into public.roles (name, permissions, is_owner) values
  ('Owner', '{news,articles,home,portals,categories,users,settings}', true),
  ('Editor', '{news,articles,home}', false),
  ('Viewer', '{}', false);

create table public.admins (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  email text not null unique,
  role_id bigint not null references public.roles,
  active boolean not null default true,
  must_change_password boolean not null default true,
  -- Raising this number logs the person out everywhere.
  session_version integer not null default 1,
  created_at timestamptz not null default now()
);

-- As before: only the site's server may use these tables.
alter table public.categories enable row level security;
alter table public.settings enable row level security;
alter table public.authors enable row level security;
alter table public.articles enable row level security;
alter table public.home_blocks enable row level security;
alter table public.home_pins enable row level security;
alter table public.roles enable row level security;
alter table public.admins enable row level security;
revoke all on public.categories, public.settings, public.authors, public.articles, public.home_blocks, public.home_pins, public.roles, public.admins from anon, authenticated;
grant select, insert, update, delete on public.categories, public.settings, public.authors, public.articles, public.home_blocks, public.home_pins, public.roles, public.admins to service_role;
