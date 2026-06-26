# Meme Terminal Architecture and Tech Stack

## Goal
Build a real-time meme coin intelligence terminal that feels fast, dense, and professional while providing live market feed, risk signals, whale tracking, watchlist analytics, and token intelligence.

## Current Tech Stack
- **Frontend**: Next.js with React 18
- **Styling**: Inline styles in page components (dark terminal aesthetic)
- **Backend / API**: Next.js API routes
- **Database**: Supabase/Postgres for `events`, `signals`, `alerts`, `watchlists`, and analytics storage
- **Realtime transport**: Ably channels for browser live updates
- **Solana ingestion**: Helius webhook endpoint with signature validation
- **Workers**: TypeScript scripts for streaming ingestion and alert evaluation (`workers/heliusStreamWorker.ts`, `workers/alertWorker.ts`)
- **Alerts**: Rule engine in `lib/alertEngine.ts` plus alert UI in `pages/alerts.tsx`

## Existing Data Flow
1. **Helius webhook** sends transaction payloads to `/api/helius-webhook`.
2. Webhook is validated using `HELIUS_WEBHOOK_SECRET`.
3. Payload is parsed and run through `lib/detectionRules.ts`.
4. Detected signals are enriched onto the payload and persisted in Supabase events/signals.
5. Realtime notifications are published to Ably for live UI updates.
6. Alert worker evaluates active alerts and writes `alert_logs` when conditions are met.

## Current Feature Coverage
- Live event stream dashboard (`pages/index.tsx`)
- Market radar and watchlist metrics (`pages/market-radar.tsx`)
- Wallet behavior analytics (`pages/wallet-behavior.tsx`)
- Authority history tracking (`pages/authority-history.tsx`)
- Discovery / trending system (`pages/discovery.tsx`)
- Token detail pages (`pages/token/[mint].tsx`)
- Alert rule builder and engine support for signal, whale, volume, and owner concentration

## Missing Architecture / Growth Areas
- **Market data enrichment**: live price, market cap, liquidity, holder count, social metrics
- **True token detail page data**: current token info, holder distribution, top holders, dev wallet tracking
- **Advanced filters & ranking**: filter by liquidity, risk, whale activity, verification
- **Push notifications / live toasts**
- **AI-powered risk scoring and summarize insights**
- **Social sentiment integration**: Twitter/X, Telegram, trend velocity
- **Portfolio and watchlist syncing**

## Recommended Next Steps
1. Define a formal data model for token metadata, market metrics, watchlist tokens, and signal history.
2. Add a token catalog API for discovery and scoring.
3. Add a token detail API and page with strong risk breakdown.
4. Improve UI styling for dense terminal layout and add reusable card components.
5. Extend the ingestion pipeline to include bonding curve, dev wallet, and holder analytics signals.
6. Add filters and discovery categories for smart money, whale activity, and new launch scoring.

## Deployment Notes
- Use environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `NEXT_PUBLIC_ABLY_KEY`
  - `ABLY_API_KEY`
  - `HELIUS_API_KEY`
  - `HELIUS_WEBHOOK_SECRET`
- Current `package.json` is sufficient for the existing app.
- Recommend adding linting/formatting and an optional build step for production.
