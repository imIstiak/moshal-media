-- The top of the home page now fills itself with fetched news, so the example articles that the site pinned there make room.
-- The articles themselves stay, and can be pinned again in /admin/home.
delete from public.home_pins
where block in ('flame', 'top') and article_id in (
  select id from public.articles where slug in (
    'the-last-neon-sign-makers',
    'what-a-wind-farm-means-for-a-small-town',
    'the-quiet-season-that-feeds-a-nation',
    'inside-the-chamber-how-a-bill-becomes-a-law',
    'the-port-that-never-sleeps',
    'meet-the-robots-learning-to-say-hello',
    'why-night-cricket-still-fills-every-seat'
  )
);
