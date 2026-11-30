alter table public.newsletter_subscribers
  add column birth_month smallint,
  add column birth_day smallint,
  add constraint newsletter_birthday_valid check (
    (birth_month is null and birth_day is null) or
    (birth_month is not null and birth_day is not null and birth_month between 1 and 12 and birth_day between 1 and
      case when birth_month = 2 then 29 when birth_month in (4,6,9,11) then 30 else 31 end)
  );
