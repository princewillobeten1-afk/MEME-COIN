# Data Model and Integration Plan

## Overview
This document defines the core data model for token metadata, market metrics, and signal history, plus the integration plan for live data sources and processing.

## Core Entities

### events
Stores raw enriched transaction payloads and token-level context.

Fields:
- `id` uuid primary key
- `payload` jsonb not null
- `token_mint` text null
- `token_name` text null
- `chain` text not null default 'Solana'
- `signal_count` int not null default 0
- `created_at` timestamptz not null default now()

Indexes:
- `token_mint`
- `created_at`
- `payload` GIN for JSON searches

### signals
Stores calculated risk signals, whale events, and token safety flags.

Fields:
- `id` uuid primary key
- `event_id` uuid references events(id) on delete cascade
- `token_mint` text not null
- `type` text not null
- `title` text not null
- `details` text not null
- `confidence` numeric not null default 0
- `metadata` jsonb
- `created_at` timestamptz not null default now()

Indexes:
- `token_mint`
- `type`
- `created_at`
- `metadata` GIN

### token_metadata
Stores canonical metadata for each token mint.

Fields:
- `token_mint` text primary key
- `symbol` text
- `name` text
- `logo_url` text
- `chain` text default 'Solana'
- `is_verified` boolean default false
- `project_url` text
- `twitter_handle` text
- `telegram_group` text
- `discord_url` text
- `created_at` timestamptz not null default now()
- `updated_at` timestamptz not null default now()

### token_metrics
Stores fast-moving market and health metrics by token.

Fields:
- `token_mint` text references token_metadata(token_mint) on delete cascade
- `price` numeric null
- `price_change_24h` numeric null
- `market_cap` numeric null
- `liquidity` numeric null
- `volume_24h` numeric not null default 0
- `holder_count` int null
- `owner_concentration` numeric null
- `bonding_curve_pct` numeric null
- `risk_score` int not null default 0
- `risk_level` text not null default 'Safe'
- `whale_activity_score` int not null default 0
- `smart_money_score` int not null default 0
- `dev_wallet_risk` boolean default false
- `authority_risk` boolean default false
- `social_score` int not null default 0
- `updated_at` timestamptz not null default now()

Indexes:
- `risk_level`
- `market_cap`
- `liquidity`
- `volume_24h`

### token_history
Stores time-series snapshots for charts and trend analysis.

Fields:
- `id` uuid primary key
- `token_mint` text references token_metadata(token_mint)
- `metric_date` date not null
- `price` numeric null
- `volume_24h` numeric null
- `holder_count` int null
- `owner_concentration` numeric null
- `risk_score` int null
- `created_at` timestamptz not null default now()

Indexes:
- composite `(token_mint, metric_date)` unique

### watchlists
Existing watchlist table, extended with optional tier data.

Fields:
- `id` uuid primary key
- `user_id` uuid references auth.users(id)
- `token_mint` text not null
- `label` text
- `priority` int default 1
- `created_at` timestamptz not null default now()

### alerts
Existing alert definitions with JSON rule conditions.

Fields:
- `id` uuid primary key
- `user_id` uuid references auth.users(id)
- `name` text not null
- `condition` jsonb not null
- `is_active` boolean not null default true
- `created_at` timestamptz not null default now()

### alert_logs
Existing alert history.

Fields:
- `id` uuid primary key
- `alert_id` uuid references alerts(id)
- `event_signature` text
- `payload` jsonb
- `created_at` timestamptz not null default now()

### wallet_profiles (future)
Wanted for whale tracking, ROI, and wallet analytics.

Fields:
- `wallet_address` text primary key
- `label` text
- `first_seen` timestamptz
- `last_seen` timestamptz
- `profit_score` int
- `win_rate` numeric
- `strategy_tags` text[]

## Integration Plan

### 1. Transaction / event ingestion
- Primary source: Helius transaction webhook (`/api/helius-webhook`).
- Validate each payload using `HELIUS_WEBHOOK_SECRET`.
- Parse on-chain transaction data with `lib/helius.ts` and `lib/detectionRules.ts`.
- Normalize each event and persist into `events` with `token_mint` and `signal_count`.
- Persist computed signals into `signals` with `token_mint`, `type`, and `metadata`.
- Publish live update events to Ably for browser dashboards.

### 2. Token metadata enrichment
- Collect token metadata from on-chain mint info, Helius token metadata, and DEX metadata.
- Store static data in `token_metadata`.
- Refresh metadata when a new token mint is discovered or when token info changes.

### 3. Market metrics enrichment
- Use market data sources to fill `token_metrics` for:
  - `price`
  - `market_cap`
  - `liquidity`
  - `volume_24h`
  - `price_change_24h`
- Preferred sources:
  - Helius / on-chain DEX quotes
  - DEX aggregator APIs
  - optional CoinGecko or custom price oracle
- Update metrics in near-real time, with periodic refresh jobs every 1-5 minutes.

### 4. Signal history and scoring
- Use `signals` for the raw signal timeline.
- Aggregate signals per token to compute `risk_score`, `risk_level`, and distribution metrics.
- Persist daily snapshots into `token_history` so charts can be built without heavy joins.
- Derive categories like:
  - whale movement
  - authority risk
  - liquidity health
  - mint concentration
  - new-launch risk

### 5. Watchlist and discovery
- Use `watchlists` to focus analytics and discovery feeds on user-selected mints.
- Expose `GET /api/discovery` to return ranked token groups.
- Expose `GET /api/token-detail?mint=` for deep token pages.
- Expose `GET /api/market-radar?userId=` and `GET /api/wallet-behavior?userId=` for watchlist analytics.

### 6. Future external integrations
- Social sentiment: Twitter/X mentions, Telegram growth, Discord engagement.
- Verification signals: on-chain audits, LP lock status, mint/freeze authority checks.
- Whale / smart money wallet profiling from repeated large transfers.
- Bonding curve state from contract or pool on-chain data.

## Recommended APIs
- `GET /api/discovery`
- `GET /api/token-detail?mint=` 
- `GET /api/token-metrics?mint=`
- `GET /api/market-radar?userId=`
- `GET /api/wallet-behavior?userId=`
- `GET /api/authority-history?userId=`
- `GET /api/watchlist?userId=`
- `POST /api/alerts`

## Data flow summary
1. Helius webhook -> validate -> parse transaction
2. Detect signals -> enrich payload
3. Persist event + signals
4. Update token_metrics and token_history
5. Publish Ably event -> frontend live update
6. Evaluate alerts -> alert_logs

## Next step
Implement the schema changes for `token_metadata`, `token_metrics`, and `token_history`, then wire the discovery APIs to these tables.