# Backend Setup Guide

This document covers all backend components, configurations, and best practices for the Meme Terminal platform.

## 🔧 Environment Setup

### 1. Create `.env.local`

Copy `.env.example` and fill in your credentials:

```bash
cp .env.example .env.local
```

**Required Variables:**
```
NEXT_PUBLIC_SUPABASE_URL          # Supabase project URL
SUPABASE_SERVICE_ROLE_KEY         # Supabase admin key (keep secret!)
NEXT_PUBLIC_SUPABASE_ANON_KEY     # Supabase public key
ABLY_API_KEY                      # Ably realtime key
STREAM_URL                        # Alchemy or Helius WebSocket URL
API_SECRET_KEY                    # For JWT signing
WEBHOOK_SIGNING_SECRET            # For HMAC validation
```

### 2. Initialize Database

```bash
npm run init-db
```

This creates all necessary tables:
- `events` — Raw blockchain events
- `token_metadata` — Static token info
- `token_metrics` — Live token metrics
- `signals` — Detected rug patterns & alerts
- `token_history` — Historical snapshots
- `alerts` — User-created alert rules
- `alert_logs` — Alert trigger history
- `watchlists` — User watchlist collections

---

## 🔐 Security Layers

### Authentication Middleware

Protect user-specific API routes:

```typescript
import { withAuth } from '@/lib/auth'

export default withAuth(async (req, res) => {
  // req.userId and req.email are now available
  const userId = req.userId!
  // your handler
})
```

**How it works:**
1. Extracts JWT from `Authorization: Bearer <token>` header
2. Verifies with Supabase
3. Adds `userId` and `email` to request
4. Returns 401 if invalid

### Webhook Validation

Validate Helius/Alchemy webhooks with HMAC:

```typescript
import { withWebhookValidation } from '@/lib/auth'

export default withWebhookValidation(
  async (req, res) => {
    // Signature already verified
  },
  'x-helius-signature' // Header name
)
```

**How it works:**
1. Reads signature from header
2. Computes HMAC-SHA256 of request body
3. Timing-safe comparison
4. Returns 401 if invalid

---

## ✅ Input Validation

Validate all API inputs to prevent injection attacks:

```typescript
import { validateInput } from '@/lib/validation'

const validation = validateInput(req.query, [
  { field: 'userId', type: 'uuid', required: true },
  { field: 'limit', type: 'number', min: 1, max: 100 },
  { field: 'search', type: 'string', max: 256 },
])

if (!validation.valid) {
  return res.status(400).json({ errors: validation.errors })
}
```

**Supported Types:**
- `string` — Text with min/max length
- `number` — Numeric values with min/max
- `uuid` — UUID format validation
- `email` — Email format validation
- `array` — Array type checking
- `boolean` — Boolean values

---

## 🚦 Rate Limiting

Prevent abuse with per-IP rate limiting:

```typescript
import { rateLimit, rateLimitPresets } from '@/lib/rateLimiter'

// Per-endpoint rate limit
export default rateLimit(30, 60000)(async (req, res) => {
  // Handler
})

// Or use presets
export default rateLimitPresets.moderate()(async (req, res) => {
  // 30 req/min
})
```

**Presets:**
- `strict()` — 10 req/min (admin APIs)
- `moderate()` — 30 req/min (user APIs)
- `relaxed()` — 100 req/min (public APIs)
- `public()` — 200 req/min (read APIs)
- `webhook()` — 1000 req/min (webhook endpoints)

**Response Headers:**
```
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 27
X-RateLimit-Reset: 1234567890
```

---

## 📝 Logging

Use structured logging for observability:

```typescript
import { createLogger } from '@/lib/logger'

const logger = createLogger('DiscoveryAPI')

logger.info('Token discovered', { mint: '...', volume: 100000 })
logger.warn('High risk signal', { score: 95 })
logger.error('Database error', { code: 'PGERR' })
```

**Log Levels** (set via `LOG_LEVEL` env var):
- `debug` — Detailed tracing
- `info` — General informational (default)
- `warn` — Warning conditions
- `error` — Error conditions

---

## ⚠️ Error Handling

Use standardized error responses:

```typescript
import { 
  handleError, 
  throwError, 
  respondError,
  withErrorHandling 
} from '@/lib/errorHandler'

// Throw API error
throwError(404, 'Token not found')

// Handle in try/catch
try {
  // code
} catch (error) {
  handleError(error, res, logger, 'FetchToken')
}

// Automatic error handling
export default withErrorHandling(async (req, res) => {
  // Errors automatically caught & formatted
})
```

---

## 📡 Real-Time Data Streaming

### Helius/Alchemy WebSocket

Configure in `.env.local`:

```
INGEST_PROVIDER=alchemy
STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/{API_KEY}
```

Workers ingest transactions:
```bash
npm run worker  # Start Helius stream worker
```

### Ably Pub/Sub

Configure Ably API key:

```
ABLY_API_KEY=...
NEXT_PUBLIC_ABLY_KEY=...
```

Real-time token updates flow:
```
Helius → /api/helius-webhook → Supabase → Ably → Browser
```

---

## 🔌 API Endpoints

### `/api/discovery` — Get Token Catalog
```bash
GET /api/discovery

Response:
{
  "mostBought": [...],
  "fastestGrowing": [...],
  "whaleActivity": [...],
  "newLaunches": [...],
  "highRisk": [...],
  "hiddenGems": [...]
}
```

### `/api/discovery-metrics` — Aggregated Signals
```bash
GET /api/discovery-metrics

Response:
{
  "latestSignals": [...],
  "counts": {
    "totalSignals24h": 145,
    "whaleAlerts24h": 23,
    "newLaunches24h": 12
  }
}
```

### `/api/token-detail` — Token Deep Dive
```bash
GET /api/token-detail?mint={MINT}

Response:
{
  "metadata": {...},
  "metrics": {...},
  "signals": [...],
  "holders": {...},
  "history": [...]
}
```

### `/api/helius-webhook` — Blockchain Events
```bash
POST /api/helius-webhook
Headers: X-Helius-Signature: {HMAC}

Body: { transactions: [...] }
```

Validates & ingests blockchain events:
1. Validates HMAC signature
2. Extracts token transfers & swaps
3. Detects rug patterns
4. Publishes to Ably

---

## 🧪 Testing API Endpoints

### Local Testing with curl

```bash
# Test discovery endpoint
curl http://localhost:3000/api/discovery

# Test with auth token
curl -H "Authorization: Bearer {TOKEN}" \
  http://localhost:3000/api/discovery-metrics

# Test webhook (sign request)
TOKEN=$(node -e "console.log(require('crypto').createHmac('sha256', process.env.WEBHOOK_SIGNING_SECRET).update('{}').digest('hex'))")
curl -X POST http://localhost:3000/api/helius-webhook \
  -H "X-Helius-Signature: $TOKEN" \
  -d '{}'
```

### Local Testing with Node.js

```typescript
// test-api.js
async function testDiscovery() {
  const res = await fetch('http://localhost:3000/api/discovery')
  const data = await res.json()
  console.log(data)
}

testDiscovery()
```

---

## 🐛 Debugging

### Enable Debug Logging

```bash
LOG_LEVEL=debug npm run dev
```

### Check Supabase Status

```bash
# In Node REPL
const { createClient } = require('@supabase/supabase-js')
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
await supabase.from('events').select().limit(1)
```

### Monitor WebSocket Connection

In browser console:
```javascript
// Check Ably connection
const client = new Ably.Realtime(process.env.NEXT_PUBLIC_ABLY_KEY)
console.log(client.connection.state) // "connected", "connecting", etc.
```

---

## 📊 Database Optimization

### Enable Realtime (Supabase Dashboard)

1. Go to SQL Editor
2. Run: `ALTER PUBLICATION supabase_realtime ADD TABLE events, signals, token_metrics;`
3. Now browsers get instant updates

### Index Strategy

Current indexes:
- `events(mint, signature, timestamp)` — Fast event lookup
- `signals(mint, type, active)` — Fast signal queries
- `token_metrics(market_cap, volume_24h)` — Fast sorting
- `alerts(user_id, active)` — Fast user queries

---

## 🚀 Deployment Checklist

- [ ] Set `NODE_ENV=production` in env
- [ ] Rotate `API_SECRET_KEY` and `WEBHOOK_SIGNING_SECRET`
- [ ] Enable HTTPS only
- [ ] Set appropriate rate limits for production
- [ ] Configure monitoring & alerts
- [ ] Set up automatic backups
- [ ] Test all APIs in staging environment
- [ ] Enable request logging & tracing
- [ ] Audit database access permissions

---

## 📚 Further Reading

- [Supabase Docs](https://supabase.com/docs)
- [Ably Docs](https://ably.com/docs)
- [Helius Documentation](https://docs.helius.xyz)
- [OWASP API Security](https://owasp.org/www-project-api-security/)
