-- Whom the photo of an article is from, for the courtesy line on it.
alter table public.articles add column credit text not null default '';
