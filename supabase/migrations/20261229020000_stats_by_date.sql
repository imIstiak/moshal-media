-- The dashboard can show only the days that someone picks. Without them: the last 14 days, everything by category, and the outlets of the last week.
drop function public.dashboard_stats();

-- The numbers on the dashboard: headlines over time, by category and by outlet.
create function public.dashboard_stats(from_day date default null, to_day date default null) returns jsonb
language sql stable set search_path = '' as $$
  with period as (
    select from_day::timestamp at time zone 'Asia/Dhaka' as start, coalesce((to_day + 1)::timestamp at time zone 'Asia/Dhaka', 'infinity') as stop,
      coalesce(from_day, (now() at time zone 'Asia/Dhaka')::date - 13) as first_day, coalesce(to_day, (now() at time zone 'Asia/Dhaka')::date) as last_day
  )
  select jsonb_build_object(
    -- Every day in Bangladesh, also those without headlines.
    'days', (
      select jsonb_agg(jsonb_build_object('day', day, 'en', en, 'bn', bn) order by day)
      from (
        select day::date as day, count(*) filter (where locale = 'en') as en, count(*) filter (where locale = 'bn') as bn
        from period cross join generate_series(first_day, last_day, interval '1 day') as day
        left join (
          select (stories.shown_at at time zone 'Asia/Dhaka')::date as shown_on, portals.locale
          from period cross join public.stories join public.portals on portals.id = stories.portal_id
          where stories.shown_at >= coalesce(start, now() - interval '15 days') and stories.shown_at < stop
        ) as story on shown_on = day::date
        group by 1
      ) as days
    ),
    'categories', (
      select jsonb_agg(jsonb_build_object('name', name, 'value', value) order by value desc, name)
      from (
        select categories.name_en as name, count(stories.id) as value
        from period cross join public.categories left join public.stories on stories.section = categories.slug and stories.status = 'published'
          and stories.shown_at >= coalesce(start, '-infinity') and stories.shown_at < stop
        group by categories.slug
      ) as categories
    ),
    'portals', (
      select jsonb_agg(jsonb_build_object('name', name, 'value', value) order by value desc, name)
      from (
        select portals.name, count(*) as value
        from period cross join public.stories join public.portals on portals.id = stories.portal_id
        where stories.shown_at >= coalesce(start, now() - interval '7 days') and stories.shown_at < stop
        group by portals.name order by value desc, portals.name limit 9
      ) as portals
    )
  )
$$;
revoke execute on function public.dashboard_stats from public, anon, authenticated;
grant execute on function public.dashboard_stats to service_role;
