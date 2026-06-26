-- Supabase schema for memecoin terminal MVP

create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  token_mint text,
  token_name text,
  chain text not null default 'Solana',
  signal_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists events_token_mint_idx on public.events(token_mint);
create index if not exists events_created_at_idx on public.events(created_at);
create index if not exists events_payload_gin_idx on public.events using gin (payload);

create table if not exists public.signals (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events(id) on delete cascade,
  token_mint text,
  type text not null,
  title text not null,
  details text not null,
  confidence numeric not null default 0,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists signals_token_mint_idx on public.signals(token_mint);
create index if not exists signals_created_at_idx on public.signals(created_at);
create index if not exists signals_type_idx on public.signals(type);
create index if not exists signals_metadata_gin_idx on public.signals using gin (metadata);

create table if not exists public.token_metadata (
  token_mint text primary key,
  symbol text,
  name text,
  logo_url text,
  chain text not null default 'Solana',
  is_verified boolean not null default false,
  project_url text,
  twitter_handle text,
  telegram_group text,
  discord_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.token_metrics (
  token_mint text primary key references public.token_metadata(token_mint) on delete cascade,
  price numeric,
  price_change_24h numeric,
  market_cap numeric,
  liquidity numeric,
  volume_24h numeric not null default 0,
  holder_count int,
  owner_concentration numeric,
  bonding_curve_pct numeric,
  risk_score int not null default 0,
  risk_level text not null default 'Safe',
  whale_activity_score int not null default 0,
  smart_money_score int not null default 0,
  dev_wallet_risk boolean not null default false,
  authority_risk boolean not null default false,
  social_score int not null default 0,
  signal_count int not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists token_metrics_risk_level_idx on public.token_metrics(risk_level);
create index if not exists token_metrics_volume_idx on public.token_metrics(volume_24h);
create index if not exists token_metrics_liquidity_idx on public.token_metrics(liquidity);
create index if not exists token_metrics_market_cap_idx on public.token_metrics(market_cap);

create table if not exists public.token_history (
  id uuid primary key default gen_random_uuid(),
  token_mint text references public.token_metadata(token_mint) on delete cascade,
  metric_date date not null,
  price numeric,
  volume_24h numeric,
  holder_count int,
  owner_concentration numeric,
  risk_score int,
  created_at timestamptz not null default now(),
  unique (token_mint, metric_date)
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  condition jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.alert_logs (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid references public.alerts(id) on delete cascade,
  event_signature text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  token_mint text not null,
  label text,
  created_at timestamptz not null default now(),
  unique (user_id, token_mint)
);
