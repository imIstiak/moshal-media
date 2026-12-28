-- More subjects: entertainment, fashion, art and literature, lifestyle and education, and science beside tech.

alter table public.categories
  -- Whether its news also stands on the home page, below the hot topics.
  add column on_home boolean not null default false;

update public.categories set name_en = 'Science & Tech', name_bn = 'বিজ্ঞান ও প্রযুক্তি' where slug = 'tech' and name_en = 'Tech';

insert into public.categories (slug, name_en, name_bn, position)
select slug, name_en, name_bn, (select coalesce(max(position), 0) from public.categories) + place
from (values
  (1, 'entertainment', 'Entertainment', 'বিনোদন'),
  (2, 'fashion', 'Fashion', 'ফ্যাশন'),
  (3, 'arts', 'Art & Literature', 'শিল্প ও সাহিত্য'),
  (4, 'lifestyle', 'Lifestyle', 'জীবনযাপন'),
  (5, 'education', 'Education', 'শিক্ষা')
) as added (place, slug, name_en, name_bn)
on conflict (slug) do nothing;

update public.categories set on_home = true
where slug in ('entertainment', 'sports', 'fashion', 'tech', 'arts', 'lifestyle', 'education', 'health');

-- Feeds that were tested on 28 December 2026. On a new site they start switched off, like the others.
-- Where two feeds of an outlet carry the same story, the first one keeps it, so the narrower subject stands first.
insert into public.portals (active, name, locale, section, feed)
select exists (select from public.portals where active), added.name, added.locale, added.section, added.feed
from (values
  (1, 'The Guardian', 'en', 'arts', 'https://www.theguardian.com/books/rss'),
  (2, 'The Guardian', 'en', 'arts', 'https://www.theguardian.com/artanddesign/rss'),
  (3, 'The Guardian', 'en', 'fashion', 'https://www.theguardian.com/fashion/rss'),
  (4, 'The Guardian', 'en', 'entertainment', 'https://www.theguardian.com/culture/rss'),
  (5, 'The Guardian', 'en', 'tech', 'https://www.theguardian.com/science/rss'),
  (6, 'The Guardian', 'en', 'tech', 'https://www.theguardian.com/technology/rss'),
  (7, 'The Guardian', 'en', 'lifestyle', 'https://www.theguardian.com/lifeandstyle/rss'),
  (8, 'BBC News', 'en', 'entertainment', 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml'),
  (9, 'BBC News', 'en', 'tech', 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'),
  (10, 'BBC News', 'en', 'education', 'https://feeds.bbci.co.uk/news/education/rss.xml'),
  (11, 'The New York Times', 'en', 'arts', 'https://rss.nytimes.com/services/xml/rss/nyt/Books.xml'),
  (12, 'The New York Times', 'en', 'arts', 'https://rss.nytimes.com/services/xml/rss/nyt/ArtandDesign.xml'),
  (13, 'The New York Times', 'en', 'fashion', 'https://rss.nytimes.com/services/xml/rss/nyt/FashionandStyle.xml'),
  (14, 'The New York Times', 'en', 'entertainment', 'https://rss.nytimes.com/services/xml/rss/nyt/Movies.xml'),
  (15, 'The New York Times', 'en', 'tech', 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml'),
  (16, 'WWD', 'en', 'fashion', 'https://wwd.com/fashion-news/feed/'),
  (17, 'The Times of India', 'en', 'entertainment', 'https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms'),
  (18, 'The Daily Star', 'en', 'arts', 'https://www.thedailystar.net/culture/books-literature/rss.xml'),
  (19, 'The Daily Star', 'en', 'entertainment', 'https://www.thedailystar.net/entertainment/rss.xml'),
  (20, 'The Daily Star', 'en', 'lifestyle', 'https://www.thedailystar.net/lifestyle/rss.xml'),
  (21, 'The Daily Star', 'en', 'education', 'https://www.thedailystar.net/campus/rss.xml'),
  (22, 'The Business Standard', 'en', 'entertainment', 'https://www.tbsnews.net/splash/rss.xml'),
  (23, 'The Business Standard', 'en', 'education', 'https://www.tbsnews.net/bangladesh/education/rss.xml'),
  (24, 'Dhaka Tribune', 'en', 'sports', 'https://www.dhakatribune.com/feed/sport'),
  (25, 'বাংলা ট্রিবিউন', 'bn', 'arts', 'https://www.banglatribune.com/feed/literature'),
  (26, 'বাংলা ট্রিবিউন', 'bn', 'entertainment', 'https://www.banglatribune.com/feed/entertainment'),
  (27, 'বাংলা ট্রিবিউন', 'bn', 'lifestyle', 'https://www.banglatribune.com/feed/lifestyle'),
  (28, 'ইত্তেফাক', 'bn', 'entertainment', 'https://www.ittefaq.com.bd/feed/entertainment'),
  (29, 'ইত্তেফাক', 'bn', 'education', 'https://www.ittefaq.com.bd/feed/education'),
  (30, 'ইনডিপেনডেন্ট টেলিভিশন', 'bn', 'fashion', 'https://www.itvbd.com/feed/lifestyle/fashion'),
  (31, 'ইনডিপেনডেন্ট টেলিভিশন', 'bn', 'entertainment', 'https://www.itvbd.com/feed/entertainment'),
  (32, 'ইনডিপেনডেন্ট টেলিভিশন', 'bn', 'tech', 'https://www.itvbd.com/feed/science-tech'),
  (33, 'চ্যানেল আই', 'bn', 'arts', 'https://www.channelionline.com/category/art-literature/feed'),
  (34, 'চ্যানেল আই', 'bn', 'entertainment', 'https://www.channelionline.com/category/entertainment/feed'),
  (35, 'চ্যানেল আই', 'bn', 'tech', 'https://www.channelionline.com/category/science/feed'),
  (36, 'চ্যানেল আই', 'bn', 'education', 'https://www.channelionline.com/category/education/feed')
) as added (place, name, locale, section, feed)
-- Someone may have deleted a category.
join public.categories on categories.slug = added.section
order by place
on conflict (feed) do nothing;

-- As before, but a story can bring its own category, and moves out of the two general ones when its subject becomes known.
create or replace function public.save_stories(items jsonb) returns bigint
language sql set search_path = '' as $$
  with saved as (
    insert into public.stories (portal_id, url, title, summary, body, published_at, section, status)
    select item.portal_id, item.url, item.title, coalesce(item.summary, ''), coalesce(item.body, ''), item.published_at, coalesce(categories.slug, portals.section),
      (select case when auto_publish then 'published' else 'draft' end from public.settings)
    from jsonb_to_recordset(items) as item (portal_id bigint, url text, title text, summary text, body text, published_at timestamptz, section text)
    join public.portals on portals.id = item.portal_id
    left join public.categories on categories.slug = item.section
    -- An empty text never replaces one we have: another feed of the outlet may carry the story without it.
    on conflict (url) do update set
      title = excluded.title,
      summary = coalesce(nullif(excluded.summary, ''), stories.summary),
      body = coalesce(nullif(excluded.body, ''), stories.body),
      section = case when stories.section in ('bangladesh', 'world') and excluded.section not in ('bangladesh', 'world') then excluded.section else stories.section end
    where stories.title <> excluded.title
      or excluded.summary not in ('', stories.summary)
      or excluded.body not in ('', stories.body)
      or (stories.section in ('bangladesh', 'world') and excluded.section not in ('bangladesh', 'world'))
    returning 1
  )
  select count(*) from saved
$$;
