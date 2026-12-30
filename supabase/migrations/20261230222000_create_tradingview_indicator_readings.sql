create table if not exists public.tradingview_indicator_readings (
  module text not null check (module in ('bookmap','session_profile','iavm')),
  instrument text not null check (instrument = 'XAUUSD'),
  timeframe text not null check (timeframe in ('1m','5m','15m','30m','1H','4H','1D')),
  bar_time timestamptz not null,
  source_symbol text not null,
  values jsonb not null check (jsonb_typeof(values) = 'object'),
  captured_at timestamptz not null default now(),
  primary key (module, instrument, timeframe, bar_time)
);
create index if not exists tradingview_indicator_readings_latest_idx
  on public.tradingview_indicator_readings (instrument, timeframe, module, bar_time desc);
alter table public.tradingview_indicator_readings enable row level security;
revoke all on public.tradingview_indicator_readings from anon, authenticated, public;
grant all on public.tradingview_indicator_readings to service_role;