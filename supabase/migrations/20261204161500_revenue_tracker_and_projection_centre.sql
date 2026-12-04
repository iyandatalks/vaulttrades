create table if not exists public.revenue_tracker_transactions (
  id uuid primary key default gen_random_uuid(),
  partner_auth_user_id uuid references auth.users(id) on delete set null,
  submitted_by_auth_user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text,
  product_code text,
  product_name text not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'USD' check (currency in ('USD','ZAR','GBP','EUR')),
  transaction_at timestamptz not null,
  traffic_source text not null default 'direct' check (traffic_source in ('tiktok','instagram','facebook','google_search','whatsapp','direct','other')),
  source_detail text,
  payment_reference text,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  is_demo boolean not null default false,
  admin_notes text,
  verified_by_auth_user_id uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists revenue_tracker_transactions_partner_idx on public.revenue_tracker_transactions(partner_auth_user_id, transaction_at desc);
create index if not exists revenue_tracker_transactions_date_idx on public.revenue_tracker_transactions(transaction_at desc);
create index if not exists revenue_tracker_transactions_status_idx on public.revenue_tracker_transactions(status, is_demo);
alter table public.revenue_tracker_transactions enable row level security;
drop policy if exists "Revenue transactions visible to owner or admin" on public.revenue_tracker_transactions;
create policy "Revenue transactions visible to owner or admin" on public.revenue_tracker_transactions for select to authenticated using (is_demo=false and (partner_auth_user_id=auth.uid() or exists(select 1 from public.users u where u.auth_user_id=auth.uid() and u.role='admin')));
drop policy if exists "Partners submit own revenue transactions" on public.revenue_tracker_transactions;
create policy "Partners submit own revenue transactions" on public.revenue_tracker_transactions for insert to authenticated with check (is_demo=false and submitted_by_auth_user_id=auth.uid() and partner_auth_user_id=auth.uid() and exists(select 1 from public.users u where u.auth_user_id=auth.uid() and u.role in ('partner','reseller')));
drop policy if exists "Admins manage revenue transactions" on public.revenue_tracker_transactions;
create policy "Admins manage revenue transactions" on public.revenue_tracker_transactions for all to authenticated using (exists(select 1 from public.users u where u.auth_user_id=auth.uid() and u.role='admin')) with check (exists(select 1 from public.users u where u.auth_user_id=auth.uid() and u.role='admin'));

create table if not exists public.revenue_projection_settings (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Base case',
  monthly_growth_rate numeric(8,4) not null default 0.10 check (monthly_growth_rate between -1 and 5),
  average_order_value numeric(14,2) not null default 120,
  monthly_lead_target integer not null default 100 check (monthly_lead_target >= 0),
  conversion_rate numeric(8,4) not null default 0.05 check (conversion_rate between 0 and 1),
  currency text not null default 'USD' check (currency in ('USD','ZAR','GBP','EUR')),
  horizon_months integer not null default 12 check (horizon_months between 1 and 36),
  updated_by_auth_user_id uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.revenue_projection_settings enable row level security;
drop policy if exists "Admins manage revenue projection settings" on public.revenue_projection_settings;
create policy "Admins manage revenue projection settings" on public.revenue_projection_settings for all to authenticated using (exists(select 1 from public.users u where u.auth_user_id=auth.uid() and u.role='admin')) with check (exists(select 1 from public.users u where u.auth_user_id=auth.uid() and u.role='admin'));
insert into public.revenue_projection_settings(name) select 'Base case' where not exists(select 1 from public.revenue_projection_settings);
insert into public.revenue_tracker_transactions
(customer_name,product_code,product_name,amount,currency,transaction_at,traffic_source,status,is_demo,payment_reference)
select 'Demo customer '||lpad(g.n::text,3,'0'),p.code,p.name,p.price_usd,'USD',
timestamptz '2025-01-01 12:00:00+02'+((g.n*47%699)::text||' days')::interval+((g.n*173%720)::text||' minutes')::interval,
(array['tiktok','instagram','facebook','google_search','whatsapp','direct','other'])[(g.n%7)+1],
'verified',true,'DEMO-'||lpad(g.n::text,4,'0')
from generate_series(1,84) g(n)
join lateral (select code,name,price_usd from public.products where code in ('nexus','nexus_plus','vortex','analyzer_monthly','founders_mentorship_once','skool_once') order by array_position(array['nexus','nexus_plus','vortex','analyzer_monthly','founders_mentorship_once','skool_once'],code) offset (g.n*7%6) limit 1) p on true
where not exists(select 1 from public.revenue_tracker_transactions where is_demo=true);
