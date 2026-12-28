-- No outlet brought finance news in Bangla, so the photo row of the Bangla home page would stay empty.
insert into public.portals (name, locale, section, feed, active, photos)
select name, 'bn', 'finance', 'https://www.ittefaq.com.bd/feed/business', bool_or(active), bool_or(photos)
from public.portals
where feed like 'https://www.ittefaq.com.bd/%' and exists (select from public.categories where slug = 'finance')
group by name
limit 1
on conflict (feed) do nothing;
