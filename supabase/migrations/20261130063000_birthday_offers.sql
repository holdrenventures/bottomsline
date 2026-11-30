create table public.birthday_offers (
  email text not null references public.newsletter_subscribers(email) on delete cascade,
  birthday_date date not null,
  code text unique not null default ('BDAY-' || upper(replace(left(gen_random_uuid()::text, 23), '-', ''))),
  expires_at timestamptz not null,
  sent_at timestamptz,
  primary key (email, birthday_date)
);
alter table public.birthday_offers enable row level security;
revoke all on public.birthday_offers from public, anon, authenticated;
grant select, insert, update on public.birthday_offers to service_role;
create function public.prepare_birthday_offers() returns void language sql set search_path = '' as $$
  insert into public.birthday_offers(email,birthday_date,expires_at)
  select email, today, (today + 5)::timestamp at time zone 'America/Chicago'
  from public.newsletter_subscribers cross join (select (now() at time zone 'America/Chicago')::date as today) d
  where birth_month = extract(month from today) and birth_day = extract(day from today)
  on conflict do nothing;
$$;
revoke all on function public.prepare_birthday_offers() from public, anon, authenticated;
grant execute on function public.prepare_birthday_offers() to service_role;
