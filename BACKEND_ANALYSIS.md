# Backend Architecture Analysis - Meme Terminal

**Date**: June 26, 2026  
**Project**: Memeterminal (Real-time Meme Coin Intelligence Platform)

---

## Executive Summary

This is a **Next.js-based full-stack application** with a focus on **real-time Solana transaction monitoring, signal detection, and alert management**. The backend follows a serverless API pattern with persistent workers for streaming ingestion. The system is built around **event-driven architecture** with Supabase as the primary database and Ably for real-time pub/sub.

---

## 1. API Routes (pages/api/*.ts)

### Core Endpoints

| Endpoint | Method | Purpose | Auth | Status |
|----------|--------|---------|------|--------|
| `/api/webhook` | POST | Generic webhook receiver for events | None | ✅ Implemented |
| `/api/helius-webhook` | POST | Helius signature-validated webhook | HMAC-256 | ✅ Implemented |
| `/api/discovery.ts` | GET | Token discovery catalog (trending, new launches, high-risk) | None | ✅ Implemented |
| `/api/discovery-metrics.ts` | GET | Real-time discovery stats (signals count, whale alerts, fear/greed) | None | ✅ Implemented |
| `/api/market-radar.ts` | GET | Watchlist token metrics (volume, concentration, signals) | ✅ Requires `userId` | ✅ Implemented |
| `/api/authority-history.ts` | GET | 30-day authority/owner signal history per token | ✅ Requires `userId` | ✅ Implemented |
| `/api/wallet-behavior.ts` | GET | Whale transfer & smart money analysis for watchlist tokens | ✅ Requires `userId` | ✅ Implemented |
| `/api/token-detail.ts` | GET | Token-specific data (metrics, history, signals) | None | ✅ Implemented |
| `/api/narratives.ts` | GET | Social narrative themes (AI agents, political memes, whale-driven) | None | ✅ Implemented |

### API Implementation Patterns

**Authentication Pattern:**
- Simple `userId` query parameter validation (client-side or token-based)
- No middleware for request validation or authentication
- ❌ **MISSING**: Proper JWT/bearer token validation at API boundary

**Error Handling:**
```typescript
// Pattern: Check for table existence errors gracefully
function isMissingTableError(error: any) {
  return !!(
    error?.message?.includes('Could not find the table') ||
    error?.code === 'PGRST205'
  )
}
// Allows graceful degradation if schema not initialized
```

**Common Response Patterns:**
- `{ error: string }` on failure
- `{ data: T }` on success
- Status codes: 400 (bad request), 401 (unauthorized), 405 (method not allowed), 500 (server error)

---

## 2. Database Schema & Supabase Setup

### Database Tables

#### Core Event Storage
**`events`** - Raw transaction payloads with enrichment
```sql
- id (uuid, pk)
- payload (jsonb) -- Full Helius/Alchemy transaction
- token_mint (text, indexed) -- Extracted token reference
- token_name (text)
- chain (text, default 'Solana')
- signal_count (int) -- Number of rug signals detected
- created_at (timestamptz, indexed)
```

**`signals`** - Parsed detection results
```sql
- id (uuid, pk)
- event_id (uuid, fk → events)
- token_mint (text, indexed)
- type (text) -- 'liquidity-pull', 'owner-drain', 'whale-transfer', etc.
- title (text)
- details (text)
- confidence (numeric) -- 0.0-1.0
- metadata (jsonb) -- Signal-specific data (mint, owners, amounts)
- created_at (timestamptz, indexed)
```

#### Analytics & Metrics
**`token_metadata`** - Token info (immutable per mint)
```sql
- token_mint (text, pk)
- symbol, name, logo_url
- is_verified (boolean)
- project_url, twitter_handle, telegram_group, discord_url
- created_at, updated_at
```

**`token_metrics`** - Aggregated token state (updated via upsert)
```sql
- token_mint (text, pk)
- price, price_change_24h, market_cap, liquidity, volume_24h
- holder_count, owner_concentration, bonding_curve_pct
- risk_score (0-100), risk_level ('Safe'|'Moderate Risk'|'High Risk'|'Likely Rug')
- whale_activity_score, smart_money_score, social_score, signal_count
- dev_wallet_risk (boolean), authority_risk (boolean)
- updated_at
```

**`token_history`** - Time-series snapshots for charting
```sql
- id (uuid, pk)
- token_mint (fk → token_metadata)
- metric_date (date)
- price, volume_24h, holder_count, owner_concentration, risk_score
- created_at
- UNIQUE(token_mint, metric_date)
```

#### User Features
**`alerts`** - User-defined alert rules
```sql
- id (uuid, pk)
- user_id (uuid, fk → auth.users)
- name (text)
- condition (jsonb) -- { type, tokenMint, signalType, minConfidence, ... }
- is_active (boolean)
- created_at
```

**`alert_logs`** - Alert trigger history
```sql
- id (uuid, pk)
- alert_id (uuid, fk → alerts)
- event_signature (text)
- payload (jsonb)
- created_at
```

**`watchlists`** - User token watchlists
```sql
- id (uuid, pk)
- user_id (uuid, fk → auth.users)
- token_mint (text)
- label (text)
- created_at
- UNIQUE(user_id, token_mint)
```

### Schema Initialization

**File**: [scripts/init-supabase-schema.ts](scripts/init-supabase-schema.ts)

- Reads schema from [supabase/schema.sql](supabase/schema.sql)
- Connects via `SUPABASE_DB_URL` (direct PostgreSQL connection string)
- Splits SQL by statements and executes sequentially
- **Requires**: Database admin URL with connection privileges

**Command**: `npm run init-db`

---

## 3. Environment Variables

### Current Configuration

**File**: [.env.local](.env.local)

```
# Supabase API
NEXT_PUBLIC_SUPABASE_URL=https://amaovlvwmlnaysvrudmk.supabase.co
SUPABASE_SERVICE_ROLE_KEY=...                    # Server-side admin key
NEXT_PUBLIC_SUPABASE_ANON_KEY=...               # Client-side anon key

# Ingestion Provider
INGEST_PROVIDER=alchemy                          # 'alchemy' | 'helius'
STREAM_URL=wss://solana-mainnet.g.alchemy.com... # WebSocket endpoint

# Real-time Pub/Sub
ABLY_API_KEY=...                                 # Server-side key
NEXT_PUBLIC_ABLY_KEY=...                         # Client-side key
```

### Missing Environment Variables

❌ **Not currently configured**:
- `HELIUS_WEBHOOK_SECRET` - For webhook signature validation
- `HELIUS_API_KEY` - For Helius stream connection
- `SUPABASE_DB_URL` - Direct DB connection for schema init
- Token/model API keys (Alchemy, CoinGecko, etc.)
- **Sensitive**: No `.env.example` provided; secrets are exposed in committed `.env.local`

### Recommendations

1. ✅ Create [`.env.example`](.env.example) with placeholder values
2. ✅ Move `.env.local` to `.gitignore` (if not already)
3. ✅ Use Supabase environment management or separate `.env.production`
4. ✅ Document all required vs. optional environment variables

---

## 4. Backend Utilities & Helpers (lib/)

### Signal Detection & Analysis

**[lib/detectionRules.ts](lib/detectionRules.ts)** - Core rug detection engine
- **Types**: `RugSignalType`, `RugSignal`, `HeliusTransactionEvent`
- **Function**: `evaluateEventSignals(event) → RugSignal[]`
- **Detectors** (all hardcoded programs):
  - `detectNewTokenMint()` - New SPL token creation
  - `detectLiquidityPull()` - Liquidity removal from AMMs
  - `detectLargeSell()` - Large token/SOL transfer
  - `detectWhaleTransfer()` - Smart money movement
  - `detectOwnerDrain()` - Treasury/authority draining
  - `detectOwnerAuthorityChange()` - Auth changes
  - `detectMintOwnerConcentration()` - Owner concentration > threshold
  - `detectSuspiciousBurn()` - Token burns
  - And more...

**[lib/helius.ts](lib/helius.ts)** - Helius webhook parsing
- `validateHeliusWebhook(req, rawBody)` - HMAC-256 signature verification
- `parseHeliusTransaction(payload) → HeliusTransactionEvent`
- `enrichHeliusPayloadWithSignals(payload, signals)`
- Token mint extraction logic

**[lib/alchemy.ts](lib/alchemy.ts)** - Alchemy adapter
- Provider-agnostic payload normalization
- Supports `signature`, `hash`, `transactionHash` fields
- Defensive extraction of accounts, instructions, token balances

### Market Radar & Analytics

**[lib/marketRadar.ts](lib/marketRadar.ts)** - Watchlist metrics
- `calculate24hVolume(events, tokenMint)` - Sum of transfers
- `calculateOwnerConcentration(payload, tokenMint)` - Max holder % 
- `deriveOwnerAuthorityRisk(signals)` - Boolean risk assessment

**[lib/tokenMetrics.ts](lib/tokenMetrics.ts)** - Token scoring & overview building
- Types: `TokenMetadataRow`, `TokenMetricsRow`, `TokenHistoryRow`, `TokenOverview`
- `buildTokenOverviewFromMetricRow(metric, metadata)` - Combines DB rows → UI model
- `buildTokenOverview(events, signals, metadata)` - Derives metrics from events
- `deriveDiscoveryCatalog(overviews)` - Categorizes tokens (mostBought, fastestGrowing, whaleActivity, etc.)
- **Scoring logic**:
  - `scoreSignal(signal)` - Weight per signal type (owner-drain=35, whale-transfer=12, etc.)

**[lib/tokenPersistence.ts](lib/tokenPersistence.ts)** - Analytics persistence
- `persistTokenAnalytics(supabase, enrichedPayload, tokenMint, signals)`
- Upserts token_metadata, token_metrics
- Inserts token_history records (daily snapshots)

### Real-time & Alerts

**[lib/alertEngine.ts](lib/alertEngine.ts)** - Alert evaluation
- `AlertCondition` types: `signal | whale_transfer | owner_authority | volume | owner_concentration`
- `evaluateAlertCondition(alert, event) → boolean`
- Matches token, signal type, confidence thresholds

**[lib/ablyClient.ts](lib/ablyClient.ts)** - Ably singleton
- `getAblyRest() → Ably.Rest` (lazy singleton)
- Channels: `memes:events` (events), `memes:alerts` (alert triggers)

### Data Sources

**[lib/narrativeSources.ts](lib/narrativeSources.ts)** - Social narrative polling
- `fetchSocialNarrativeSignals()` - Fetches Twitter/Telegram themes (implementation details unclear)
- Returns: `{ twitter: { themes: [...] }, telegram: { themes: [...] } }`

### Database Client

**[lib/supabaseClient.ts](lib/supabaseClient.ts)** - Supabase initialization
- `createServerSupabase()` - Service-role client (admin, backend-only)
- `supabaseBrowser` - Anon key client (frontend use)

### Utilities

**[lib/utils.ts](lib/utils.ts)** - Simple helpers
- `cn(...inputs)` - Tailwind class merger (clsx + tailwind-merge)

---

## 5. Worker Processes

### Long-Running Ingestion Workers

**[workers/heliusStreamWorker.ts](workers/heliusStreamWorker.ts)** - Real-time transaction stream

- **Trigger**: `npm run worker`
- **Build step**: Compiles to [dist-workers/workers/heliusStreamWorker.js](dist-workers/workers/heliusStreamWorker.js)
- **Connection**: WebSocket to `STREAM_URL` or Helius stream
- **Flow**:
  1. Parse incoming transaction (Helius or Alchemy format)
  2. Evaluate signals via `evaluateEventSignals()`
  3. Enrich payload with detected signals
  4. Insert into `events` + `signals` tables
  5. Publish to Ably channel `memes:events` for frontend
  6. Call `persistTokenAnalytics()` to update metrics

**[workers/alertWorker.ts](workers/alertWorker.ts)** - Alert trigger engine

- **Trigger**: `npm run alert-worker`
- **Build step**: Compiles to [dist-workers/workers/alertWorker.js](dist-workers/workers/alertWorker.js)
- **Connection**: Ably realtime client
- **Flow**:
  1. Subscribe to `memes:events` channel
  2. Load all active alerts from Supabase
  3. For each alert, evaluate condition against event
  4. If matched:
     - Log to `alert_logs` table
     - Publish to `memes:alerts` channel for user notification
  5. Re-load alerts on each message (not cached)

### Build Command

```json
{
  "build-workers": "npx tsc workers/heliusStreamWorker.ts workers/alertWorker.ts --outDir dist-workers --module commonjs --target ES2020 --esModuleInterop --skipLibCheck"
}
```

### Observations

⚠️ **Issues**:
- Alerts are re-loaded from DB on every event (expensive, should cache with TTL)
- Workers load `.env.local` manually with `fs.readFileSync()` instead of proper dotenv
- No graceful shutdown or reconnection logic for WebSocket failures
- No rate limiting or backpressure handling on Supabase inserts

---

## 6. Middleware & Authentication

### Current Authentication Strategy

**Frontend Auth**: Supabase OTP (magic link)
- File: [pages/login.tsx](pages/login.tsx)
- Flow:
  1. User enters email → `supabaseBrowser.auth.signInWithOtp(email)`
  2. Supabase sends magic link
  3. User clicks link → auto-logs into session
  4. `onAuthStateChange()` listener updates UI

**Backend Auth (API Routes)**:
- ❌ **No middleware**: Routes do not validate user session/token
- ❌ **No request authentication**: `userId` is passed as query parameter (client-controlled)
- ❌ **No rate limiting**: All endpoints are publicly accessible

### Webhook Authentication

**[lib/helius.ts](lib/helius.ts)** - HMAC-256 validation
```typescript
function validateHeliusWebhook(req, rawBody) {
  const secret = process.env.HELIUS_WEBHOOK_SECRET
  const signature = req.headers['x-helius-signature']
  const computed = createHmac('sha256', secret).update(rawBody).digest('hex')
  return timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(signature, 'hex'))
}
```
✅ **Good**: Uses `timingSafeEqual()` to prevent timing attacks

### Missing Middleware

❌ **Authentication enforcement**:
- No middleware to validate Supabase JWT
- No request/response logging
- No CORS handling
- No input validation

❌ **Recommendations**:
1. Create `middleware/withAuth.ts` to wrap API routes
2. Extract and validate JWT from `Authorization: Bearer` header
3. Verify `user_id` in request matches token claims
4. Add rate limiting per user
5. Add request logging for audit trail

---

## 7. Error Handling Patterns

### Implemented Patterns

**1. Graceful Schema Degradation**
```typescript
// If Supabase schema not initialized, return empty/default data
if (metricsError && isMissingTableError(metricsError)) {
  return res.status(200).json(emptyDiscovery)
}
```

**2. Inline Error Logging**
```typescript
if (error) console.error('supabase insert error', error)
// Continue execution (fire-and-forget)
```

**3. Explicit Error Responses**
```typescript
if (!userId) {
  return res.status(400).json({ error: 'userId is required' })
}
```

### Missing Error Handling

❌ **No structured error logging**: Simple `console.error()` calls
❌ **No error recovery**: Failures are often logged but not retried
❌ **No error categorization**: All 500s are generic "server error"
❌ **No input validation**: No schema validation (zod, yup, etc.)
❌ **No try-catch in workers**: Unhandled promise rejections could crash workers
❌ **No circuit breaker**: Repeated Supabase failures aren't throttled

### Recommended Error Handling Stack

1. **Input validation**: Add `zod` or `yup` schemas to API routes
2. **Structured logging**: Use Winston or Pino instead of console
3. **Error boundaries**: Wrap worker event loops in try-catch
4. **Retry logic**: Exponential backoff for transient Supabase errors
5. **Alerting**: Send critical errors to Slack/PagerDuty

---

## 8. Current State Summary

### ✅ Implemented Features

| Feature | Status | Quality |
|---------|--------|---------|
| Real-time event ingestion (Helius/Alchemy webhooks) | ✅ | Good |
| Rug signal detection (11+ signal types) | ✅ | Good |
| Supabase schema with proper indexing | ✅ | Good |
| Discovery API (trending, new, high-risk tokens) | ✅ | Good |
| Watchlist + metrics APIs | ✅ | Good |
| Alert rule engine | ✅ | Fair (re-loads on every event) |
| Real-time pub/sub (Ably) | ✅ | Good |
| HMAC webhook validation | ✅ | Good |
| Magic link authentication | ✅ | Good |

### ❌ Missing / Incomplete

| Feature | Impact | Effort |
|---------|--------|--------|
| **API authentication middleware** | High | Medium |
| **Input validation schemas** | High | Low |
| **Request/response logging** | Medium | Low |
| **Error categorization & retry logic** | Medium | Medium |
| **Environment variable documentation** | Medium | Low |
| **Rate limiting** | Medium | Medium |
| **Worker graceful shutdown** | Medium | Low |
| **Live price/market cap data** | High | High |
| **Token holder distribution** | High | High |
| **Dev wallet tracking** | Medium | Medium |
| **Social sentiment integration** | Medium | High |
| **Pushes / toast notifications** | Low | Medium |

---

## 9. Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     INBOUND TRANSACTIONS                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Helius Stream              Webhook Endpoint                    │
│  (WebSocket) ──────────→   /api/helius-webhook                  │
│                            (HMAC validated)                     │
│                                  │                              │
│                                  ▼                              │
│                      ┌──────────────────────┐                   │
│                      │ Parse Transaction    │                   │
│                      │ & Extract Token Mint │                   │
│                      └──────────────────────┘                   │
│                                  │                              │
│                                  ▼                              │
│                      ┌──────────────────────┐                   │
│                      │ Evaluate Signals     │                   │
│                      │ (detectionRules.ts)  │                   │
│                      └──────────────────────┘                   │
│                                  │                              │
│              ┌───────────────────┴───────────────────┐           │
│              ▼                                       ▼           │
│       ┌────────────────┐                   ┌──────────────────┐ │
│       │ Supabase       │                   │ Ably Channel     │ │
│       │ events table   │                   │ memes:events     │ │
│       │ signals table  │                   │ (realtime)       │ │
│       └────────────────┘                   └──────────────────┘ │
│              │                                    │              │
│              ▼                                    ▼              │
│       ┌────────────────┐                   ┌──────────────────┐ │
│       │ Token Metrics  │                   │ Alert Worker     │ │
│       │ Persistence    │                   │ (evaluates conds)│ │
│       │ (upsert)       │                   └──────────────────┘ │
│       └────────────────┘                          │              │
│                                                   ▼              │
│                                          ┌──────────────────┐   │
│                                          │ alert_logs       │   │
│                                          │ Ably alerts chan │   │
│                                          └──────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND API QUERIES                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  /api/discovery ────────────► Aggregate token_metrics          │
│  /api/token-detail ─────────► Lookup token + signals           │
│  /api/market-radar ─────────► Query watchlist metrics          │
│  /api/narratives ───────────► Fetch social themes             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Deployment & Scaling Considerations

### Current Setup
- **Framework**: Next.js (serverless)
- **Database**: Supabase (managed Postgres)
- **Real-time**: Ably (managed)
- **Workers**: Node.js scripts (requires hosting/PM2)

### Deployment Gaps

⚠️ **Missing**:
- No Docker containerization for workers
- No Kubernetes/orchestration manifest
- No CI/CD pipeline (GitHub Actions, etc.)
- No monitoring/observability (DataDog, New Relic, etc.)
- No backup strategy for Supabase data
- No disaster recovery plan

### Scaling Issues

**Bottlenecks**:
1. **Supabase**: May hit connection limits with concurrent workers + API routes
2. **Alert worker**: Re-loads all alerts on every event (N+1 query pattern)
3. **Token metrics**: Upserts on every event (write-heavy)
4. **No caching**: Every API request hits Supabase

### Recommendations

1. ✅ Add Redis caching layer for discovery/metrics queries
2. ✅ Cache active alerts in memory with TTL
3. ✅ Batch Supabase writes (buffer events before bulk insert)
4. ✅ Use connection pooling (PgBouncer)
5. ✅ Add Prometheus/OpenTelemetry for monitoring
6. ✅ Implement worker pool for parallel event processing

---

## 11. Security Assessment

### ✅ Strengths
- HMAC-256 webhook validation (timing-safe)
- Supabase built-in auth (JWT)
- Service role key kept server-side
- Anon key scoped for frontend

### ❌ Vulnerabilities

| Issue | Severity | Fix |
|-------|----------|-----|
| No API authentication | **High** | Add JWT middleware |
| Client-controlled `userId` parameter | **High** | Validate against JWT |
| `.env.local` committed with secrets | **Critical** | Add `.gitignore`, use secrets manager |
| No input validation | **High** | Add Zod/Yup schemas |
| No CORS headers | **Medium** | Configure for frontend origin |
| No rate limiting | **Medium** | Add Redis-based limiter |
| SQL injection risk (indirect) | **Low** | Supabase handles parameterization |

---

## 12. Recommendations for Next Phase

### Priority 1 (Must Have)
- [ ] Add API authentication middleware (validate JWT)
- [ ] Create `.env.example` with documented vars
- [ ] Add input validation to all API routes
- [ ] Implement structured logging

### Priority 2 (Should Have)
- [ ] Add rate limiting per user
- [ ] Cache active alerts in memory
- [ ] Implement error retry logic with exponential backoff
- [ ] Add request/response logging
- [ ] Create monitoring dashboard

### Priority 3 (Nice to Have)
- [ ] Add Redis caching layer
- [ ] Containerize workers (Docker)
- [ ] Set up CI/CD pipeline
- [ ] Implement worker graceful shutdown
- [ ] Add integration tests for signal detection

---

## Summary Table

| Category | Metric | Status |
|----------|--------|--------|
| **API Routes** | 9 endpoints | ✅ Fully implemented |
| **Database** | 7 tables + indexing | ✅ Well-designed |
| **Environment** | 6 required vars | ⚠️ Not documented |
| **Authentication** | JWT + magic link | ⚠️ Frontend only |
| **Workers** | 2 streaming processes | ✅ Core functional |
| **Error Handling** | Basic patterns | ⚠️ Needs structured logging |
| **Middleware** | None | ❌ Needs auth + validation |
| **Security** | HMAC + Supabase auth | ⚠️ Missing API auth |
| **Monitoring** | No observability | ❌ Not implemented |

---

**Generated**: 2026-06-26  
**Analysis Scope**: Backend architecture, API design, database schema, worker processes, authentication, error handling
