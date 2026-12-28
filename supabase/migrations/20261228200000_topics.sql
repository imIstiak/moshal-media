-- Hot topics for the home page, and texts for the page of each fetched story.

alter table public.portals
  -- Someone confirmed that this outlet lets us show its whole texts.
  add column full_text boolean not null default false,
  -- Whether its feed had more than summaries at the last check.
  add column has_text boolean not null default false;

alter table public.stories
  add column summary text not null default '',
  -- The whole text. Only filled for portals with "full_text".
  add column body text not null default '';

-- Fetched news can be unpublished or archived, but no longer deleted by hand.
update public.stories set status = 'archived' where status = 'deleted';
alter table public.stories
  drop constraint stories_status_check,
  add constraint stories_status_check check (status in ('published', 'draft', 'archived'));

create or replace function public.save_stories(items jsonb) returns bigint
language sql set search_path = '' as $$
  with saved as (
    insert into public.stories (portal_id, url, title, summary, body, published_at, section, status)
    select item.portal_id, item.url, item.title, coalesce(item.summary, ''), coalesce(item.body, ''), item.published_at, portals.section,
      (select case when auto_publish then 'published' else 'draft' end from public.settings)
    from jsonb_to_recordset(items) as item (portal_id bigint, url text, title text, summary text, body text, published_at timestamptz)
    join public.portals on portals.id = item.portal_id
    -- An empty text never replaces one we have: another feed of the outlet may carry the story without it.
    on conflict (url) do update set
      title = excluded.title,
      summary = coalesce(nullif(excluded.summary, ''), stories.summary),
      body = coalesce(nullif(excluded.body, ''), stories.body)
    where stories.title <> excluded.title
      or excluded.summary not in ('', stories.summary)
      or excluded.body not in ('', stories.body)
    returning 1
  )
  select count(*) from saved
$$;

-- What Bangladesh and the world talk about.
create table public.topics (
  id bigint generated always as identity primary key,
  scope text not null check (scope in ('bangladesh', 'world')),
  name_en text not null default '',
  name_bn text not null default '',
  -- A headline with one of these words or phrases belongs to the topic. Without any in a language, readers of that language do not see it.
  words_en text[] not null default '{}',
  words_bn text[] not null default '{}',
  -- What the automatic search found, such as "en:cuba". Such a topic also leaves by itself.
  -- Empty for one that a person added or changed: that one stays until a person removes it.
  found_as text unique,
  hidden boolean not null default false,
  -- When it was put on top of its list. The last one stands first.
  top_at timestamptz,
  -- Counted at every fetch: the outlets and headlines of the last day, and the newest headlines.
  outlets integer not null default 0,
  stories integer not null default 0,
  story_ids bigint[] not null default '{}',
  check (cardinality(words_en) + cardinality(words_bn) > 0)
);

alter table public.settings
  add column auto_bangladesh boolean not null default true,
  add column auto_world boolean not null default true;

-- Free places of a block go to news on hot topics before other news.
alter table public.home_blocks add column hot_first boolean not null default true;
insert into public.home_blocks (key, count) select 'topics', 4 from public.settings where ready;

-- The published headlines of the last three days as one value, because a list would be cut off after 1,000 rows.
create function public.recent_headlines() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', stories.id, 'title', stories.title, 'url', left(stories.url, 100), 'section', stories.section, 'locale', portals.locale, 'shown_at', stories.shown_at
  ) order by stories.shown_at desc, stories.id), '[]')
  from public.stories join public.portals on portals.id = stories.portal_id
  where stories.status = 'published' and stories.shown_at > now() - interval '3 days'
$$;

create function public.count_topics(items jsonb) returns void
language sql set search_path = '' as $$
  update public.topics set outlets = item.outlets, stories = item.stories, story_ids = item.story_ids
  from jsonb_to_recordset(items) as item (id bigint, outlets integer, stories integer, story_ids bigint[])
  where topics.id = item.id
$$;

-- As before: only the site's server may use these.
alter table public.topics enable row level security;
revoke all on public.topics from anon, authenticated;
grant select, insert, update, delete on public.topics to service_role;
revoke execute on function public.recent_headlines, public.count_topics from public, anon, authenticated;
grant execute on function public.recent_headlines, public.count_topics to service_role;
