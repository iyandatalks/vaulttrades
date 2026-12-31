create table if not exists public.tradingview_analyzer_plans (
  instrument text not null check (instrument = 'XAUUSD'),
  timeframe text not null check (timeframe = '5m'),
  bar_time timestamptz not null,
  source_symbol text not null,
  plan jsonb not null,
  captured_at timestamptz not null default now(),
  primary key (instrument, timeframe)
);

alter table public.tradingview_analyzer_plans enable row level security;
revoke all on table public.tradingview_analyzer_plans from anon, authenticated, public;
grant all on table public.tradingview_analyzer_plans to service_role;

comment on table public.tradingview_analyzer_plans is
  'Latest source-native VaultTrades Market Analyzer plan for the Trade-Idea Card. Written and read server-side only.';
