# 🚀 Complete Frontend & Backend Setup

Everything you need to know to get the Meme Terminal running smoothly.

---

## 📋 What's Been Set Up

### ✅ Backend Infrastructure
- JWT authentication middleware
- Input validation framework
- Rate limiting system
- Structured logging
- Error handling layer
- Database schema (8 tables)
- 9 API endpoints
- Example endpoints with best practices

### ✅ Frontend Framework
- React 18 hooks & patterns
- TypeScript type safety
- Next.js SSR/SSG features
- Tailwind CSS utilities
- shadcn/ui components
- Framer Motion animations
- Lightweight Charts integration
- Zustand state management
- Ably real-time subscriptions
- lucide-react icons

### ✅ Security
- Environment variable templates
- HMAC signature validation
- JWT token verification
- Rate limiting by IP
- Input sanitization
- XSS prevention

### ✅ Deployment Ready
- Production build: ✅ Passes
- TypeScript strict mode: ✅ Enabled
- All routes: ✅ 23 pages + 9 APIs
- Bundle size: ✅ Optimized

---

## 🔑 Critical Next Steps (Do This Now!)

### Step 1: Get API Keys

You need to manually get 3 critical API keys from external services:

| Service | Where | Why | Cost |
|---------|-------|-----|------|
| **Supabase** | https://supabase.com/dashboard | Database + Auth | Free tier |
| **Ably** | https://ably.com/dashboard | Real-time updates | Free tier |
| **Alchemy** | https://dashboard.alchemy.com | Blockchain data | Free tier |

**Detailed instructions:** See [API_KEYS_SETUP.md](API_KEYS_SETUP.md)

### Step 2: Create `.env.local`

After getting keys, create `.env.local` in project root:

```bash
# Copy this and fill in your keys:
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-key-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key-here
ABLY_API_KEY=your-key-here
NEXT_PUBLIC_ABLY_KEY=your-key-here
STREAM_URL=wss://solana-mainnet.g.alchemy.com/v2/YOUR_KEY

# Generate these locally:
API_SECRET_KEY=run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
WEBHOOK_SIGNING_SECRET=run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

LOG_LEVEL=info
NODE_ENV=development
```

### Step 3: Initialize Database

```bash
npm run init-db
```

This creates all 8 tables needed by the platform.

### Step 4: Start Dev Server

```bash
npm run dev
```

Visit `http://localhost:3000/discovery` to see it working!

---

## 📚 Learning Resources

### Frontend Development
- **FRONTEND_SKILLS.md** — Complete guide to React, TypeScript, Tailwind, animations, charts
- **TECH_STACK.md** — Overview of all technologies and versions

### Backend Development
- **BACKEND_SETUP.md** — Security, validation, logging, error handling
- **BACKEND_COMPLETE.md** — Complete reference for backend utilities

### API Integration
- **API_KEYS_SETUP.md** — Step-by-step API key obtainment
- **pages/api/watchlist-example.ts** — Best practices example endpoint

---

## 🛠 Development Workflow

### Daily Development

```bash
# 1. Start dev server
npm run dev

# 2. Start Helius worker (blockchain ingestion)
npm run worker

# 3. Start alert worker (background jobs)
npm run alert-worker

# 4. Open http://localhost:3000 in browser
```

### Before Committing

```bash
# Check build succeeds
npm run build

# Check for TypeScript errors
npm run build

# Format code (optional)
npm run format  # if configured
```

### Testing APIs Locally

```bash
# Test discovery endpoint
curl http://localhost:3000/api/discovery | jq

# Test with auth header
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/discovery-metrics

# Check rate limiting headers
curl -i http://localhost:3000/api/discovery | grep X-RateLimit
```

---

## 📊 Project Structure Overview

```
meme-terminal/
├── pages/                          # Next.js pages
│   ├── _app.tsx                   # Root app wrapper
│   ├── discovery.tsx              # Main dashboard with live feed
│   ├── terminal.tsx               # Advanced trading interface
│   ├── api/                       # Backend API routes
│   │   ├── discovery.ts           # Token catalog
│   │   ├── discovery-metrics.ts   # Signal metrics
│   │   ├── helius-webhook.ts      # Blockchain ingestion
│   │   └── ...other endpoints
│   └── ...other pages
│
├── components/                     # React components
│   ├── DiscoverySidebar.tsx       # Navigation
│   ├── CompactTokenCard.tsx       # Token display
│   ├── ui/                        # shadcn/ui components
│   └── ...other components
│
├── lib/                           # Utilities & helpers
│   ├── auth.ts                    # JWT authentication
│   ├── validation.ts              # Input validation
│   ├── rateLimiter.ts             # Rate limiting
│   ├── logger.ts                  # Logging
│   ├── errorHandler.ts            # Error handling
│   ├── tokenMetrics.ts            # Business logic
│   └── ...other utilities
│
├── styles/                        # CSS
│   └── globals.css               # Tailwind imports
│
├── scripts/                       # Build scripts
│   └── init-supabase-schema.ts   # Database setup
│
├── workers/                       # Background jobs
│   ├── heliusStreamWorker.ts     # Blockchain ingestion
│   └── alertWorker.ts            # Alert processing
│
├── public/                        # Static assets
│   └── icons/, images/
│
├── .env.local                     # Environment variables (DON'T COMMIT!)
├── .env.example                   # Template for .env.local
├── tsconfig.json                  # TypeScript config
├── tailwind.config.js             # Tailwind config
├── next.config.js                 # Next.js config
├── package.json                   # Dependencies
│
└── docs/                          # Documentation
    ├── API_KEYS_SETUP.md         # Get API keys
    ├── BACKEND_SETUP.md          # Backend guide
    ├── BACKEND_COMPLETE.md       # Backend reference
    ├── FRONTEND_SKILLS.md        # Frontend guide
    └── TECH_STACK.md             # Tech overview
```

---

## 🎯 Key Files to Know

### Frontend Components

**Discovery Page** (`pages/discovery.tsx`)
- Main dashboard showing live token stream
- Displays trending categories, metrics, widgets
- Connects to Ably for real-time updates
- ~750 lines of production code

**CompactTokenCard** (`components/CompactTokenCard.tsx`)
- Renders individual token as compact row
- Shows 24h change, volume, sparkline
- Reusable across app

**DiscoverySidebar** (`components/DiscoverySidebar.tsx`)
- Left navigation with 9 nav items
- Sticky positioning, glowing badges

### Backend APIs

**Token Discovery** (`pages/api/discovery.ts`)
- Returns catalog: mostBought, fastestGrowing, whaleActivity, newLaunches, highRisk, hiddenGems

**Metrics** (`pages/api/discovery-metrics.ts`)
- Aggregated signals: counts, latest alerts, scores

**Helius Webhook** (`pages/api/helius-webhook.ts`)
- Validates signatures, ingests blockchain events
- Detects rug patterns, publishes to Ably

**Watchlist Example** (`pages/api/watchlist-example.ts`)
- Shows best practices: auth, validation, rate limiting, logging, error handling

### Business Logic

**Token Metrics** (`lib/tokenMetrics.ts`)
- Signal detection algorithms (11+ patterns)
- Risk scoring
- Discovery catalog building

### Utilities

**Auth** (`lib/auth.ts`)
- JWT verification
- Webhook signature validation

**Validation** (`lib/validation.ts`)
- Input type checking
- Data sanitization

**Rate Limiter** (`lib/rateLimiter.ts`)
- Per-IP request throttling
- Preset configurations

**Logger** (`lib/logger.ts`)
- Colored console output
- Configurable levels

**Error Handler** (`lib/errorHandler.ts`)
- Standardized error responses
- Database error recovery

---

## 🧪 Testing the Platform

### Test 1: Check Frontend Loads

```bash
# Start dev server
npm run dev

# Visit http://localhost:3000/discovery
# Should see: Token list, sidebar, live feed, widgets
```

### Test 2: Check Real-Time

```bash
# In browser console at http://localhost:3000/discovery
navigator.webSocket || console.log('WebSocket available')

// Check Ably connection
const client = new Ably.Realtime(process.env.NEXT_PUBLIC_ABLY_KEY)
console.log(client.connection.state) // "connected"
```

### Test 3: Check APIs

```bash
# List discovery tokens
curl http://localhost:3000/api/discovery | jq '.mostBought'

# List discovery metrics
curl http://localhost:3000/api/discovery-metrics | jq '.counts'

# Check rate limiting
curl -i http://localhost:3000/api/discovery | grep X-RateLimit-Remaining
```

### Test 4: Check Database

```bash
# Initialize schema
npm run init-db

# Check tables created (in Supabase dashboard)
# Should have: events, signals, token_metrics, token_metadata, token_history, alerts, alert_logs, watchlists
```

---

## 🚀 Deployment Checklist

Before deploying to production:

### Security
- [ ] Rotate `API_SECRET_KEY` and `WEBHOOK_SIGNING_SECRET`
- [ ] Use different keys for staging vs. production
- [ ] Enable HTTPS only
- [ ] Set strong Supabase RLS policies
- [ ] Review and update `.env.production` (never copy from `.env.local`)
- [ ] Remove any debug logging from production code

### Performance
- [ ] Run `npm run build` and verify size
- [ ] Check bundle analysis
- [ ] Enable database caching
- [ ] Set up CDN for static assets
- [ ] Configure rate limits appropriately

### Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Enable request logging
- [ ] Monitor API usage
- [ ] Set up alerts for errors
- [ ] Track performance metrics

### Database
- [ ] Enable automated backups
- [ ] Test restore procedure
- [ ] Set up read replicas if needed
- [ ] Configure connection pooling
- [ ] Monitor query performance

### Deployment
- [ ] Test in staging environment first
- [ ] Have rollback plan ready
- [ ] Monitor logs after deployment
- [ ] Verify all APIs working
- [ ] Check real-time connections
- [ ] Load test critical endpoints

---

## ❓ FAQ

**Q: Do I need all 3 API keys to start?**
A: Yes. Supabase (database), Ably (real-time), and Alchemy (blockchain data) are all required for MVP.

**Q: Can I use Helius instead of Alchemy?**
A: Yes, but you'll need Alchemy or Helius for blockchain data. They're the same tier of importance.

**Q: What if I don't have a domain for webhooks?**
A: You don't need webhooks for local development. Just use the regular Alchemy/Helius WebSocket streaming.

**Q: Can I deploy to Vercel?**
A: Yes! Vercel is optimized for Next.js. Just set environment variables in Vercel dashboard.

**Q: How do I debug database issues?**
A: Go to Supabase dashboard > SQL Editor to run queries directly.

**Q: How do I see real-time updates?**
A: Open browser DevTools, go to Network tab, filter for "WebSocket" to see Ably messages.

---

## 📞 Getting Help

### Common Issues

**"Cannot find module" errors**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**"API key invalid" errors**
```bash
# Check .env.local exists in root
ls -la .env.local

# Verify keys don't have extra spaces
grep SUPABASE_SERVICE_ROLE_KEY .env.local
```

**Build fails**
```bash
# Check TypeScript errors
npm run build 2>&1 | grep "error"

# Fix TypeScript issues in reported files
```

**Real-time updates not working**
```bash
# Check Ably connection in browser console
typeof Ably  # Should be 'object'
new Ably.Realtime(process.env.NEXT_PUBLIC_ABLY_KEY)
```

---

## 🎓 Next Learning Steps

1. **Study Example Endpoint** → `pages/api/watchlist-example.ts`
   - Shows all best practices applied
   - Use as template for new endpoints

2. **Understand Token Metrics** → `lib/tokenMetrics.ts`
   - 11+ signal detection algorithms
   - Risk scoring logic
   - Discovery catalog building

3. **Explore UI Components** → `components/`
   - Study CompactTokenCard for token display
   - Study DiscoverySidebar for navigation patterns
   - Build new components following same patterns

4. **Master Real-Time Data** → `pages/discovery.tsx`
   - See how Ably subscription works
   - Understand live state updates
   - Learn hydration-safe patterns

5. **Deep Dive: Workers** → `workers/`
   - Understand blockchain ingestion
   - Learn signal detection
   - Set up alert processing

---

## 📚 Documentation Files

All documentation is in the root of your project:

```bash
ls -1 *.md
```

- `API_KEYS_SETUP.md` — Get API keys (READ THIS FIRST!)
- `BACKEND_SETUP.md` — Backend configuration & security
- `BACKEND_COMPLETE.md` — Backend utilities reference
- `FRONTEND_SKILLS.md` — Frontend development guide
- `TECH_STACK.md` — Technology overview
- `COMPLETE_SETUP.md` — This file
```

---

## ✨ Summary

Your Meme Terminal is **fully set up** with:

✅ Production-ready backend
✅ Modern React frontend
✅ Real-time data streaming
✅ Comprehensive security
✅ Error handling & logging
✅ Input validation
✅ Rate limiting
✅ Beautiful UI components
✅ Live charting
✅ All documentation

**What you need to do:**
1. Get 3 API keys (Supabase, Ably, Alchemy)
2. Create `.env.local` with those keys
3. Run `npm run init-db`
4. Run `npm run dev`
5. Visit `http://localhost:3000/discovery`

That's it! Your trading platform is live! 🚀

---

**Ready to build something awesome?** Let's go! 🎯
