# 🔑 API Keys Setup Guide

Complete instructions for obtaining and configuring all required API keys for the Meme Terminal platform.

---

## 🚨 Critical Services (Required)

### 1️⃣ Supabase - PostgreSQL Database + Auth

**What It Does:** Database, real-time subscriptions, user authentication

**Steps:**

1. Go to https://supabase.com/dashboard
2. Click **"New Project"** (or create account if needed)
3. Fill in:
   - **Project Name**: `meme-terminal` (or your choice)
   - **Database Password**: Generate strong password
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free tier is fine for MVP
4. Wait 2-3 minutes for project to initialize
5. Once ready, go to **Settings > API** tab
6. Copy these 3 values to `.env.local`:

```bash
# From Supabase Dashboard > Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  # "Service role secret"
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...  # "Anon public"
```

**Verify:** Run `npm run init-db` to initialize database schema

---

### 2️⃣ Ably - Real-Time Pub/Sub

**What It Does:** Live token updates, real-time notifications

**Steps:**

1. Go to https://ably.com/dashboard
2. Create account / sign in
3. Click **"Create New App"**
4. Name it: `meme-terminal-realtime`
5. Go to **Settings > API Keys**
6. Copy the default API key to `.env.local`:

```bash
# From Ably Dashboard > Apps > Settings > API Keys
ABLY_API_KEY=your-full-api-key-here
NEXT_PUBLIC_ABLY_KEY=your-full-api-key-here  # Same key for client
```

**Verify:** Test in browser console:
```javascript
const client = new Ably.Realtime(process.env.NEXT_PUBLIC_ABLY_KEY)
console.log(client.connection.state) // Should show "connecting" or "connected"
```

---

### 3️⃣ Alchemy - On-Chain Data (Solana)

**What It Does:** WebSocket stream of blockchain transactions

**Steps:**

1. Go to https://dashboard.alchemy.com
2. Create account / sign in
3. Click **"Create New App"**
4. Select:
   - **Network**: Solana
   - **Chain**: Mainnet
   - **App Name**: `meme-terminal`
5. Once created, click on app name
6. Copy **API Key** and construct WebSocket URL:

```bash
# From Alchemy Dashboard > App > API Key
STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/YOUR_API_KEY_HERE
INGEST_PROVIDER=alchemy
```

**Example:**
```bash
STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/cXCD643-8GX235GXZBsej-12345
```

**Verify:** The dev server connects to this WebSocket on startup (check console)

---

## 🟡 Optional Services (Enhanced Features)

### 4️⃣ Helius - On-Chain Data (Alternative)

**What It Does:** Fallback on-chain data source with webhooks

**Steps (Optional):**

1. Go to https://dev.helius.xyz
2. Create account / sign in
3. Go to **Dashboard > API Keys**
4. Copy your API key:

```bash
# Optional - use if Alchemy has issues
HELIUS_API_KEY=your-helius-key-here
INGEST_PROVIDER=helius  # Change this if using Helius instead
```

**For Webhooks (if you want automatic Solana transaction parsing):**

1. In Helius Dashboard, go to **Webhooks**
2. Click **"Create Webhook"**
3. Set:
   - **Webhook URL**: `https://your-domain.com/api/helius-webhook`
   - **Network**: Mainnet
   - **Auth Header**: `X-Helius-Signature`

4. Copy webhook details:
```bash
HELIUS_WEBHOOK_ID=webhook_id_here
HELIUS_WEBHOOK_SECRET=secret_here
```

**Note:** You'll need a deployed domain for webhooks to work (won't work on localhost)

---

## 🔐 Generated Keys (Create These Yourself)

### API Security Keys

These are NOT from external services - generate them locally:

```bash
# Generate strong random secret for JWT signing
# Run this in your terminal:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Output: 4f8c9e2d1a7b5f6e9c3a8d2b1f7e4c9a0d3b6e2f1a7c4e9d2b5f8a1e6c9d

# Copy output to .env.local:
API_SECRET_KEY=4f8c9e2d1a7b5f6e9c3a8d2b1f7e4c9a0d3b6e2f1a7c4e9d2b5f8a1e6c9d
WEBHOOK_SIGNING_SECRET=4f8c9e2d1a7b5f6e9c3a8d2b1f7e4c9a0d3b6e2f1a7c4e9d2b5f8a1e6c9d
```

**⚠️ IMPORTANT:** Never commit these to Git! They're already in `.gitignore`.

---

## 📋 Complete `.env.local` Template

Create your `.env.local` file (in project root) with these values:

```bash
# ============================================================
# CRITICAL - Required for platform to work
# ============================================================

# Supabase (PostgreSQL Database)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Ably (Real-Time Updates)
ABLY_API_KEY=your-api-key-here
NEXT_PUBLIC_ABLY_KEY=your-api-key-here

# Alchemy (Blockchain Data)
INGEST_PROVIDER=alchemy
STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Security (Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
API_SECRET_KEY=generate-a-random-hex-string-here
WEBHOOK_SIGNING_SECRET=generate-another-random-hex-string-here

# ============================================================
# OPTIONAL - For enhanced features
# ============================================================

# Helius (Fallback blockchain data)
# HELIUS_API_KEY=your-key-here
# HELIUS_WEBHOOK_ID=webhook-id
# HELIUS_WEBHOOK_SECRET=webhook-secret

# CoinGecko (Market data, not needed if using other sources)
# COINGECKO_API_KEY=your-pro-key

# Sentry (Error tracking, optional)
# SENTRY_DSN=https://your-sentry-dsn

# ============================================================
# CONFIGURATION
# ============================================================

LOG_LEVEL=info              # debug, info, warn, error
NODE_ENV=development        # development, staging, production
PORT=3000                   # Server port
```

---

## ✅ Verification Checklist

After setting up all keys, verify everything works:

```bash
# 1. Check .env.local exists and has all critical keys
ls -la .env.local

# 2. Start the dev server
npm run dev

# 3. Check for connection errors
# - Supabase: "Connected to Supabase" in console
# - Ably: Real-time tab shows "connected"
# - Alchemy: WebSocket messages appearing

# 4. Test database initialization
npm run init-db

# 5. Visit http://localhost:3000/discovery
# - See token list loading
# - See real-time updates appearing
```

---

## 🚨 Security Best Practices

### Never Commit API Keys ❌

These files are already in `.gitignore`:
- `.env.local` ✅ Never committed
- `.env.*.local` ✅ Never committed
- `secrets/` ✅ Never committed

### Environment Variable Safety

```typescript
// ✅ SAFE - Public key (starts with NEXT_PUBLIC_)
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY  // OK to use in browser

// ❌ UNSAFE - Secret key (no NEXT_PUBLIC_ prefix)
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY  // Only in server files!
// ✅ Safe in: pages/api/*, lib/*, scripts/*
// ❌ Unsafe in: pages/*, components/*, browser code
```

### Rotating Keys

If you accidentally expose a key:

1. **Immediate:** Delete `.env.local` history from git
2. **Supabase:** Go to Settings > API Keys > Regenerate keys
3. **Ably:** Go to Settings > API Keys > Regenerate
4. **Alchemy:** Go to Settings > Recreate API key
5. **Update:** `.env.local` with new keys

---

## 🆘 Troubleshooting

### "Invalid API Key" Error

**Problem:** Wrong key or key not copied correctly
```bash
# Check if key exists
grep SUPABASE_SERVICE_ROLE_KEY .env.local

# Verify it's not empty
echo $SUPABASE_SERVICE_ROLE_KEY
```

**Solution:** Copy the full key, including any underscores or special chars

### "ECONNREFUSED" Error

**Problem:** Can't connect to Alchemy WebSocket
```bash
# Check STREAM_URL format
echo $STREAM_URL
# Should be: wss://solana-mainnet.g.alchemy.com/v2/YOUR_KEY
```

**Solution:** Verify WebSocket URL is exactly correct (no typos)

### Ably Shows "Disconnected"

**Problem:** Invalid Ably API key
```bash
# Verify key format (should have two parts separated by colon)
echo $ABLY_API_KEY
# Should look like: aLe4Hg.JrhBvw:suYtmvJJ12Br4Vm8
```

**Solution:** Check key has both parts (before and after colon)

### Database Connection Failed

**Problem:** Supabase URL or keys incorrect
```bash
# Test Supabase connection
npm run init-db
```

**Solution:** Copy exact values from Supabase dashboard, including `https://`

---

## 📞 Getting Help

If you're stuck:

1. **Check Service Dashboards:**
   - Supabase: https://supabase.com/dashboard
   - Ably: https://ably.com/dashboard
   - Alchemy: https://dashboard.alchemy.com

2. **Check Console for Errors:**
   ```bash
   npm run dev 2>&1 | grep -i "error\|connect"
   ```

3. **Verify File Exists:**
   ```bash
   cat .env.local | head -5
   ```

4. **Test API Keys Individually:**
   ```javascript
   // In browser console
   const key = process.env.NEXT_PUBLIC_ABLY_KEY
   console.log('Key exists:', !!key)
   console.log('Key format:', key?.substring(0, 10))
   ```

---

## 🎯 Expected Behavior After Setup

### On First Run (`npm run dev`)

```
✅ Supabase connected
✅ Ably WebSocket connecting...
✅ Alchemy stream starting...
✅ Database schema initialized
✅ API routes registered
✅ Discovery page loading...
```

### On Visit to `http://localhost:3000/discovery`

```
✅ Page loads with fallback token data
✅ Real-time updates start flowing in
✅ Live badges appear and disappear
✅ Charts update in real-time
✅ Sidebar navigation works
✅ Rate limiting shows in headers
```

---

## 💡 Production Checklist

Before deploying to production:

- [ ] All 3 critical API keys obtained
- [ ] Security keys generated (not committed)
- [ ] `.env.local` in `.gitignore`
- [ ] Test all connections locally
- [ ] Update `.env.production` on hosting platform
- [ ] Never use development keys in production
- [ ] Set up secret rotation schedule
- [ ] Monitor API key usage
- [ ] Set up alerts for unusual activity

---

**Status:** Ready to connect all external services ✅
