alter table public.marketing_leads
  add column if not exists last_name text;

create index if not exists marketing_leads_campaign_created_idx
  on public.marketing_leads (campaign, created_at desc);
