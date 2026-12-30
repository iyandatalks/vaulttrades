create table if not exists public.tradingview_market_bars (
  instrument text not null,
  timeframe text not null check (timeframe in ('1m','5m','15m','30m','1H','4H','1D')),
  bar_time timestamptz not null,
  source_symbol text not null,
  open numeric not null,
  high numeric not null,
  low numeric not null,
  close numeric not null,
  volume numeric,
  captured_at timestamptz not null default now(),
  primary key (instrument, timeframe, bar_time)
);
create index if not exists tradingview_market_bars_lookup_idx
  on public.tradingview_market_bars (instrument, timeframe, bar_time desc);
alter table public.tradingview_market_bars enable row level security;
revoke all on public.tradingview_market_bars from anon, authenticated, public;
grant all on public.tradingview_market_bars to service_role;