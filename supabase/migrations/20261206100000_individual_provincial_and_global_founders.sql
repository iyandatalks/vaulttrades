alter table public.womens_provincial_founders_leads
  add column if not exists partner_category text not null default 'provincial',
  add column if not exists country text;

update public.womens_provincial_founders_leads
set partner_category = 'provincial', country = 'South Africa'
where partner_category is null or country is null;

alter table public.womens_provincial_founders_leads
  alter column province drop not null;

alter table public.womens_provincial_founders_leads
  drop constraint if exists womens_provincial_founders_leads_purchase_type_check,
  drop constraint if exists womens_provincial_founders_leads_contribution_amount_check;

update public.womens_provincial_founders_leads
set payment_status = 'failed', contribution_amount = 950.00, notes = concat_ws(E'\\n', notes, 'Legacy application superseded by individual founding programme; submit a new application.')
where payment_status = 'pending' and contribution_amount not in (950.00, 1200.00);

alter table public.womens_provincial_founders_leads
  add constraint womens_founders_category_check check (partner_category in ('provincial','global')),
  add constraint womens_founders_geography_check check (
    (partner_category = 'provincial' and province is not null and country = 'South Africa')
    or (partner_category = 'global' and province is null and country is not null and length(trim(country)) between 2 and 100)
  ),
  add constraint womens_founders_amount_check check (
    (partner_category = 'provincial' and contribution_amount = 950.00)
    or (partner_category = 'global' and contribution_amount = 1200.00)
  );

create index if not exists womens_founders_category_status_idx
  on public.womens_provincial_founders_leads(partner_category, province, country, payment_status);

create or replace function public.enforce_womens_founders_paid_capacity()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  geography_key text;
  paid_count integer;
  capacity integer;
begin
  if new.payment_status = 'paid' and (tg_op = 'INSERT' or old.payment_status is distinct from 'paid') then
    geography_key := case when new.partner_category = 'provincial' then new.province else 'GLOBAL' end;
    perform pg_advisory_xact_lock(hashtext('womens-founders:' || new.partner_category || ':' || geography_key));
    capacity := case when new.partner_category = 'provincial' then 8 else 9 end;
    select count(*) into paid_count
    from public.womens_provincial_founders_leads l
    where l.payment_status = 'paid'
      and l.partner_category = new.partner_category
      and (case when new.partner_category = 'provincial' then l.province = new.province else true end)
      and l.id is distinct from new.id;
    if paid_count >= capacity then
      raise exception 'No founding positions remain for this category or province.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists womens_founders_paid_capacity on public.womens_provincial_founders_leads;
create trigger womens_founders_paid_capacity
before insert or update of payment_status on public.womens_provincial_founders_leads
for each row execute function public.enforce_womens_founders_paid_capacity();

drop index if exists public.womens_founders_one_paid_group_per_province;
