-- The numbers on the dashboard: headlines over time, the size of everything, and whether the timer runs.
-- "security definer" because the site itself may not read the timer, the secrets and the connections.
create function public.dashboard_stats() returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_build_object(
    -- The last 14 days in Bangladesh, also those without headlines.
    'days', (
      select jsonb_agg(jsonb_build_object('day', day, 'en', en, 'bn', bn) order by day)
      from (
        select day::date as day, count(*) filter (where locale = 'en') as en, count(*) filter (where locale = 'bn') as bn
        from generate_series((now() at time zone 'Asia/Dhaka')::date - 13, (now() at time zone 'Asia/Dhaka')::date, interval '1 day') as day
        left join (
          select (stories.shown_at at time zone 'Asia/Dhaka')::date as shown_on, portals.locale
          from public.stories join public.portals on portals.id = stories.portal_id
          where stories.status <> 'deleted' and stories.shown_at > now() - interval '15 days'
        ) as story on shown_on = day::date
        group by 1
      ) as days
    ),
    'categories', (
      select jsonb_agg(jsonb_build_object('name', name, 'value', value) order by value desc, name)
      from (
        select categories.name_en as name, count(stories.id) as value
        from public.categories left join public.stories on stories.section = categories.slug and stories.status = 'published'
        group by categories.slug
      ) as categories
    ),
    'portals', (
      select jsonb_agg(jsonb_build_object('name', name, 'value', value) order by value desc, name)
      from (
        select portals.name, count(*) as value
        from public.stories join public.portals on portals.id = stories.portal_id
        where stories.status <> 'deleted' and stories.shown_at > now() - interval '7 days'
        group by portals.name order by value desc, portals.name limit 9
      ) as portals
    ),
    -- shortcut: counts every row of every table, use the estimates in pg_class once the dashboard gets slow.
    'tables', (
      select jsonb_agg(jsonb_build_object(
        'name', relname,
        'rows', (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I', relname), false, true, '')))[1]::text::bigint,
        'bytes', pg_total_relation_size(oid)
      ) order by pg_total_relation_size(oid) desc, relname)
      from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'
    ),
    'database', jsonb_build_object(
      'version', split_part(current_setting('server_version'), ' ', 1),
      'bytes', pg_database_size(current_database()),
      'started_at', pg_postmaster_start_time(),
      'connections', (select count(*) from pg_stat_activity where datname = current_database()),
      'max_connections', current_setting('max_connections')::integer
    ),
    'photos', (
      select jsonb_build_object('count', count(*), 'bytes', coalesce(sum((metadata ->> 'size')::bigint), 0), 'last_at', max(created_at))
      from storage.objects where bucket_id = 'photos'
    ),
    'timer', (
      select jsonb_build_object(
        -- Without both secrets the timer runs, but does not know which site to call.
        'connected', (select count(*) = 2 from vault.secrets where name in ('site_url', 'cron_secret')),
        'last_at', max(runs.start_time),
        'failed', count(*) filter (where runs.status = 'failed' and runs.start_time > now() - interval '1 day')
      )
      from cron.job join cron.job_run_details as runs using (jobid) where job.jobname = 'fetch-news'
    )
  )
$$;
revoke execute on function public.dashboard_stats from public, anon, authenticated;
grant execute on function public.dashboard_stats to service_role;
