create table if not exists public.partner_service_entitlements (
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  service_code text not null check (service_code in ('domain_setup','website_setup')),
  status text not null default 'active' check (status in ('active','expired')),
  start_at timestamptz not null,
  end_at timestamptz not null,
  grandfathered boolean not null default false,
  last_payment_transaction_id uuid null references public.payment_transactions(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (auth_user_id, service_code),
  check (end_at > start_at)
);

alter table public.partner_service_entitlements enable row level security;

insert into public.partner_service_entitlements
  (auth_user_id, service_code, status, start_at, end_at, grandfathered)
select
  o.auth_user_id,
  service.service_code,
  'active',
  o.created_at,
  o.created_at + interval '1 year',
  true
from public.partner_portal_access_overrides o
join public.users u on u.auth_user_id = o.auth_user_id
cross join (values ('domain_setup'), ('website_setup')) as service(service_code)
where o.decision = 'grant'
  and u.role in ('partner','reseller')
on conflict (auth_user_id, service_code) do nothing;
