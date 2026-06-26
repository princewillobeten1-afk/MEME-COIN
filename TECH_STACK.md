# Tech Stack & Skills

## Core Framework
- **Next.js 15.5.18** — React framework with SSR, SSG, API routes
- **React 18** — Component library with hooks (useState, useEffect, useMemo, useCallback)
- **TypeScript 5.5.4** — Type-safe JavaScript with strict mode

## UI & Styling
### Tailwind CSS 3.4.4
- Utility-first CSS framework
- Custom classes in `styles.css` for animations and complex styling
- Configuration: `tailwind.config.js`
- Examples: `.live-badge`, `.widget-gauge`, `.feed-entry.entrance`

**Learn:**
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Configuration & customization](https://tailwindcss.com/docs/configuration)
- Gradients, shadows, animations, responsive design

### shadcn/ui
- High-quality React components built on Radix UI
- Headless components (accessible, unstyled by default)
- Tailwind CSS integrated
- Installed: `shadcn-ui`

**Learn:**
- [shadcn/ui Docs](https://ui.shadcn.com)
- Copy-paste component architecture
- Use with: `npx shadcn-ui@latest add [component-name]`
- Components: Button, Dialog, Dropdown, Card, Badge, Progress, Tabs, etc.

**Current Usage in Project:**
- Radix UI slot component for flexible component composition
- Integration point for future UI components

### Framer Motion 12.40.0
- Animation library for React
- Declarative animation API
- Used for: live feed entries, token card entrance animations, widget transitions

**Learn:**
- [Framer Motion Docs](https://www.framer.com/motion/)
- `motion` components for animated elements
- `AnimatePresence` for exit animations
- Gesture animations (hover, tap, drag)
- Stagger effects for lists

**Current Usage:**
```typescript
import { motion, AnimatePresence } from 'framer-motion'

<motion.div
  initial={{ opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>
```

## Real-Time Data & State Management
- **Ably 1.2.0** — WebSocket pub/sub for real-time token updates on `memes:events` channel
- **Zustand 5.0.13** — Lightweight state management library
- **React Query (TanStack) 5.100.14** — Server state management and caching

## Charts & Data Visualization

### Lightweight Charts 5.2.0 (TradingView)
- Professional candlestick and line charts
- Optimized for high-performance trading dashboards
- Lightweight (~50kb gzipped)
- WebSocket-ready for streaming data

**Learn:**
- [Lightweight Charts Docs](https://tradingview.github.io/lightweight-charts/docs)
- Chart types: Candlestick, Bar, Line, Area, Histogram
- Real-time data updates with `update()`
- Time scales, price scales, volume profiles
- Crosshair and tooltip plugins

**Installation:**
```bash
npm install lightweight-charts
```

**Basic Usage:**
```typescript
import { createChart } from 'lightweight-charts'

const chart = createChart(container, { width: 800, height: 400 })
const candlestickSeries = chart.addCandlestickSeries()
candlestickSeries.setData([
  { time: '2024-01-01', open: 100, high: 110, low: 90, close: 105 },
  // ...
])

// Real-time updates:
candlestickSeries.update({ time: '2024-01-02', open: 105, high: 115, low: 95, close: 110 })
```

### Future: TradingView Charting Library (Enterprise)
- Full-featured charting platform
- Advanced technical analysis tools
- Multiple timeframes, indicators, drawings
- Requires license key from TradingView
- For: Terminal (`/terminal` page) advanced charting

**Note:** Currently using Lightweight Charts for MVP. TradingView Charting Library can be integrated for premium features.

## Backend & Database
- **Supabase 2.0.0** — PostgreSQL with real-time subscriptions, auth, storage
- **WebSocket (ws 8.13.0)** — WebSocket client for Helius on-chain data streams
- **Ably Realtime** — Real-time pub/sub channel architecture

### Database Schema
```sql
events           — Raw blockchain events
signals          — Detected signal patterns (liquidity-pull, owner-drain, etc.)
token_metrics    — Live token metrics (volume, price, holders, market cap)
token_metadata   — Static token info (name, description, creator)
token_history    — Historical snapshots
watchlists       — User curated token watchlists
```

## Utilities
- **lucide-react** — Icon library (240+ icons)
- **class-variance-authority** — Type-safe component variants (CSS-in-JS alternative)
- **clsx** — Conditional class name builder
- **tailwind-merge** — Merge Tailwind classes with proper precedence handling

## Integrations
- **Helius API** — Solana transaction webhook streaming
- **Alchemy API** — On-chain indexing (fallback)
- **pump.fun** — Token launch feed
- **Coingecko API** — Market data (fallback)

## Development Tools
- **ts-node** — TypeScript execution for scripts
- **PostCSS 8.4.35** — CSS processing pipeline (Tailwind uses this)
- **Autoprefixer** — Browser compatibility for CSS
- **TypeScript** — Static typing and IDE support

## Project Structure
```
pages/
  _app.tsx                 — Root component, style imports
  discovery.tsx            — Main dashboard with live token feed
  terminal.tsx             — Advanced trading interface
  [dynamic routes]         — Token detail, alerts, watchlist
api/
  discovery.ts             — Token catalog API
  discovery-metrics.ts     — Aggregated signal metrics
  helius-webhook.ts        — Blockchain event ingestion
  [...other endpoints]
components/
  DiscoverySidebar.tsx     — Navigation component
  CompactTokenCard.tsx     — Token card component
  [...other components]
lib/
  tokenMetrics.ts          — Business logic for signal scoring
  [...other utilities]
styles.css                 — Global styles, animations, custom classes
```

## Key Patterns & Best Practices

### Real-Time Updates
```typescript
// Ably subscription pattern
const channel = client.channels.get('memes:events')
channel.subscribe((message) => {
  setLiveTokens(prev => [...prev, message.data])
})
```

### Hydration-Safe Code
```typescript
// Ensure server/client render the same HTML
const [hydrated, setHydrated] = useState(false)
useEffect(() => setHydrated(true), [])

// Only render interactive content after hydration
{hydrated && <LiveFeed />}
```

### Tailwind Custom Animations
```css
@keyframes liveCardIn {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.live-token-card {
  animation: liveCardIn 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

## Recommended Learning Order
1. **Tailwind CSS** — Master utility-first CSS foundation
2. **shadcn/ui** — Learn component patterns and accessibility
3. **Framer Motion** — Add polish with animations
4. **Lightweight Charts** — Build chart components with real-time updates
5. **Ably** — Implement pub/sub for real-time data
6. **TradingView Charting Library** — Advanced charting for premium features

## Quick Commands
```bash
# Development
npm run dev                    # Start dev server on port 3000
npm run dev:3001             # Alternative port
npm run build                # Production build
npm start                    # Start production server

# Database
npm run init-db              # Initialize Supabase schema

# Workers (background jobs)
npm run build-workers        # Compile TypeScript workers
npm run worker               # Run Helius stream worker
npm run alert-worker         # Run alert processing worker
```

---

**Last Updated:** 2026-06-26
**Status:** MVP ready with real-time streaming, ready for advanced chart integration
