-- The photos of fetched news. Only their addresses are saved: the photos stay on the servers of the outlets.
alter table public.portals
  -- The outlet lets us show its photos.
  add column photos boolean not null default false,
  -- Its feed had photos at the last check.
  add column has_photos boolean not null default false;

alter table public.stories add column image text not null default '';

create or replace function public.save_stories(items jsonb) returns bigint
language sql set search_path = '' as $$
  with saved as (
    insert into public.stories (portal_id, url, title, summary, body, image, published_at, section, status)
    select item.portal_id, item.url, item.title, coalesce(item.summary, ''), coalesce(item.body, ''), coalesce(item.image, ''), item.published_at, coalesce(categories.slug, portals.section),
      (select case when auto_publish then 'published' else 'draft' end from public.settings)
    from jsonb_to_recordset(items) as item (portal_id bigint, url text, title text, summary text, body text, image text, published_at timestamptz, section text)
    join public.portals on portals.id = item.portal_id
    left join public.categories on categories.slug = item.section
    -- An empty text or photo never replaces one we have: another feed of the outlet may carry the story without it.
    on conflict (url) do update set
      title = excluded.title,
      summary = coalesce(nullif(excluded.summary, ''), stories.summary),
      body = coalesce(nullif(excluded.body, ''), stories.body),
      image = coalesce(nullif(excluded.image, ''), stories.image),
      section = case when stories.section in ('bangladesh', 'world') and excluded.section not in ('bangladesh', 'world') then excluded.section else stories.section end
    where stories.title <> excluded.title
      or excluded.summary not in ('', stories.summary)
      or excluded.body not in ('', stories.body)
      or excluded.image not in ('', stories.image)
      or (stories.section in ('bangladesh', 'world') and excluded.section not in ('bangladesh', 'world'))
    returning 1
  )
  select count(*) from saved
$$;
