# 🔑 API Keys - Quick Reference

**Which API keys do you need to manually get?**

## ✅ Must Get (3 Required)

### 1. Supabase
```
URL: https://supabase.com/dashboard/project/_/settings/api
Get: Project URL, Service Role Key, Anon Key
Variables:
  NEXT_PUBLIC_SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY
  NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 2. Ably
```
URL: https://ably.com/dashboard/apps
Get: API Key
Variables:
  ABLY_API_KEY
  NEXT_PUBLIC_ABLY_KEY
```

### 3. Alchemy
```
URL: https://dashboard.alchemy.com
Get: API Key (use to build WebSocket URL)
Variables:
  STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/{API_KEY}
  INGEST_PROVIDER=alchemy
```

---

## 🟡 Optional (Nice to Have)

### Helius (Fallback blockchain data)
```
URL: https://dev.helius.xyz
Get: API Key
Variables: HELIUS_API_KEY
```

### CoinGecko (Market data)
```
URL: https://www.coingecko.com/api
Get: API Key (pro tier)
Variables: COINGECKO_API_KEY
```

### Sentry (Error tracking)
```
URL: https://sentry.io/dashboard
Get: DSN
Variables: SENTRY_DSN
```

---

## 🔧 Auto-Generated Keys (Create Locally)

These you generate yourself - NOT from external services:

```bash
# Generate random hex string for:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Use output for:
API_SECRET_KEY=<generated-value>
WEBHOOK_SIGNING_SECRET=<generated-value>
```

---

## 📝 Step-by-Step Template

Copy and fill in:

```bash
# === CRITICAL (Get from services above) ===
NEXT_PUBLIC_SUPABASE_URL=https://_____.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc_______________
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc______________
ABLY_API_KEY=aLe4Hg.JrhBvw:________________
NEXT_PUBLIC_ABLY_KEY=aLe4Hg.JrhBvw:________________
STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/__________
INGEST_PROVIDER=alchemy

# === AUTO-GENERATED (Run node command above) ===
API_SECRET_KEY=__________________________________
WEBHOOK_SIGNING_SECRET=__________________________________

# === CONFIG ===
LOG_LEVEL=info
NODE_ENV=development
```

---

**See [API_KEYS_SETUP.md](API_KEYS_SETUP.md) for detailed instructions!**
