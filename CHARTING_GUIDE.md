# 📊 Charting & Trading View Interface Guide

Your platform has **Lightweight Charts** (production-ready) + options to upgrade to **TradingView Charting Library** or add **Screener** functionality.

---

## ✅ What You Have Now

### Lightweight Charts (Installed & Ready)
- **Version:** 5.2.0 (lightweight, ~40KB)
- **Performance:** Fast, renders millions of candles
- **Features:** Candlestick, Area, Line, Bar charts
- **Used in:** `pages/terminal.tsx` and `components/TerminalChart.tsx`
- **Real-time capable:** Yes, with Ably streaming

### Current Implementation

```typescript
// components/TerminalChart.tsx - Your existing chart
import { createChart, ColorType, IChartApi, AreaSeries } from 'lightweight-charts'

const chart = createChart(containerRef.current, {
  height: 260,
  layout: {
    background: { type: ColorType.Solid, color: 'transparent' },
    textColor: '#7f8ba8'
  },
  grid: {
    vertLines: { color: 'rgba(255,255,255,0.04)' },
    horzLines: { color: 'rgba(255,255,255,0.04)' }
  }
})

const areaSeries = chart.addSeries(AreaSeries, {
  lineColor: '#00E5FF',
  topColor: 'rgba(0,229,255,0.22)',
  bottomColor: 'rgba(0,229,255,0.01)',
  lineWidth: 2
})
```

---

## 🚀 Upgrade Path

### Option 1: Enhanced Lightweight Charts (Best for MVP)
**Cost:** Free
**Setup time:** 1 hour
**Features:** Add candlestick, line/area, volume, indicators

### Option 2: TradingView Charting Library (Advanced)
**Cost:** Free (lightweight) → $299/month (advanced)
**Setup time:** 2-3 hours
**Features:** Professional charting, 100+ indicators, drawing tools

### Option 3: TradingView Advanced Real-time (Professional)
**Cost:** $99+/month
**Setup time:** 3-4 hours
**Features:** Professional data, live quotes, screener

---

## 📈 Lightweight Charts (Current)

### 1️⃣ Candlestick Charts (Most Common)

```typescript
// components/CandlestickChart.tsx
import { createChart, IChartApi, CandlestickSeries } from 'lightweight-charts'
import { useEffect, useRef } from 'react'

type CandleData = {
  time: string
  open: number
  high: number
  low: number
  close: number
}

export function CandlestickChart({ data }: { data: CandleData[] }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 400,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
      layout: {
        background: { color: '#0F172A' },
        textColor: '#D1D5DB',
      }
    })

    const candlesSeries = chart.addCandlestickSeries({
      upColor: '#00FF66',
      downColor: '#FF6B6B',
      borderDownColor: '#FF6B6B',
      borderUpColor: '#00FF66',
      wickDownColor: '#FF6B6B',
      wickUpColor: '#00FF66',
    })

    candlesSeries.setData(data)
    chart.timeScale().fitContent()

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth })
      }
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [data])

  return <div ref={containerRef} className="w-full h-96" />
}
```

### 2️⃣ Volume Bars

```typescript
// Add volume bars below price chart
const volumeSeries = chart.addHistogramSeries({
  color: '#26a69a',
})

volumeSeries.setData([
  { time: '2024-01-01', value: 1000000 },
  { time: '2024-01-02', value: 1500000 },
  // ...
])
```

### 3️⃣ Line/Area Charts (Simple View)

```typescript
// Use for simple price tracking
const lineSeries = chart.addLineSeries({
  color: '#00E5FF',
  lineWidth: 2,
})

lineSeries.setData([
  { time: '2024-01-01', value: 100 },
  { time: '2024-01-02', value: 105 },
  // ...
])
```

### 4️⃣ Real-Time Updates with Ably

```typescript
import * as Ably from 'ably'

export function RealtimeCandleChart({ tokenMint }: { tokenMint: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candlesSeriesRef = useRef<CandlestickSeries | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Create chart
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 400,
      timeScale: { timeVisible: true }
    })
    chartRef.current = chart

    const candlesSeries = chart.addCandlestickSeries({
      upColor: '#00FF66',
      downColor: '#FF6B6B',
    })
    candlesSeriesRef.current = candlesSeries

    // Initial data
    candlesSeries.setData([
      // Load from API
    ])

    // Subscribe to real-time updates
    const client = new Ably.Realtime(process.env.NEXT_PUBLIC_ABLY_KEY)
    const channel = client.channels.get(`candles:${tokenMint}`)

    channel.subscribe('update', (msg) => {
      const candle = msg.data
      candlesSeries.update(candle)
    })

    return () => {
      channel.unsubscribe()
      chart.remove()
    }
  }, [tokenMint])

  return <div ref={containerRef} className="w-full h-96" />
}
```

---

## 🎯 Lightweight Charts - Common Patterns

### Time Range Selector

```typescript
function ChartWithRanges({ data }: { data: CandleData[] }) {
  const [range, setRange] = useState('1D')
  const chartRef = useRef<IChartApi>(null)

  const timeRanges = {
    '1H': data.slice(-60),
    '4H': data.slice(-96),
    '1D': data.slice(-336),
    '1W': data.slice(-1440),
    'ALL': data
  }

  useEffect(() => {
    const series = chartRef.current?.addCandlestickSeries()
    series?.setData(timeRanges[range])
    chartRef.current?.timeScale().fitContent()
  }, [range])

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {Object.keys(timeRanges).map(r => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={range === r ? 'bg-blue-500' : 'bg-slate-700'}
          >
            {r}
          </button>
        ))}
      </div>
      <div ref={containerRef} className="w-full h-96" />
    </div>
  )
}
```

### Crosshair & Tooltip

```typescript
chart.subscribeClick((param) => {
  if (param.time && param.point) {
    const data = param.seriesPrices.get(candlesSeries)
    console.log(`Price at ${param.time}:`, data)
    // Show tooltip with price details
  }
})
```

### Price Alerts Overlay

```typescript
const priceSeries = chart.addLineSeries({
  color: '#FF0000',
  lineWidth: 1,
  lineStyle: 1, // Dashed
})

// Add alert price line
priceSeries.setData([
  { time: '2024-01-01', value: 150 },
  { time: '2024-12-31', value: 150 },
])
```

---

## 🚀 Upgrade to TradingView Charting Library (Optional)

### Why Upgrade?
- 100+ technical indicators (RSI, MACD, Bollinger Bands, etc)
- Drawing tools (trendlines, rectangles, fib retracements)
- Multiple chart types (Point & Figure, Kagi, Renko)
- Better mobile support

### Installation

```bash
npm install lightweight-charts @tradingview/charting_library
```

### Basic Setup

```typescript
import { widget } from '@tradingview/charting_library'

export function TradingViewChart({ symbol }: { symbol: string }) {
  useEffect(() => {
    const widgetOptions = {
      symbol: symbol,
      datafeeds: new Datafeeds.UDFCompatibleDatafeed(
        'https://your-datafeed-endpoint.com'
      ),
      interval: '1',
      container_id: 'tv_chart_container',
      library_path: '/charting_library/',
      locale: 'en',
      disabled_features: [
        'study_templates'
      ],
      enabled_features: [
        'study_templates'
      ],
      charts_storage_url: 'http://saveload.tradingview.com',
      charts_storage_api_version: '1.1',
      client_id: 'tradingview.com',
      user_id: 'public_user_id',
      fullscreen: false,
      autosize: true,
    }

    new widget(widgetOptions)
  }, [symbol])

  return <div id="tv_chart_container" className="w-full h-screen" />
}
```

### Build Custom Datafeed

```typescript
// lib/tradingViewDatafeed.ts
import { IDatafeedChartApi } from '@tradingview/charting_library'

export class CustomDatafeed implements IDatafeedChartApi {
  private baseUrl = '/api'

  async getBars(
    symbolInfo: SymbolInfo,
    resolution: string,
    periodParams: PeriodParams,
    onResult: any
  ) {
    const from = Math.floor(periodParams.firstDataTime)
    const to = Math.floor(periodParams.lastDataTime)

    try {
      const response = await fetch(
        `/api/bars?symbol=${symbolInfo.name}&resolution=${resolution}&from=${from}&to=${to}`
      )
      const data = await response.json()
      onResult(data.bars, { noData: false })
    } catch (error) {
      onResult([], { noData: true })
    }
  }

  async resolveSymbol(symbolName: string, onSymbolResolvedCallback: any) {
    const response = await fetch(`/api/symbol?symbol=${symbolName}`)
    const data = await response.json()
    onSymbolResolvedCallback(data)
  }

  subscribeQuotes(symbols: string[], onUpdate: any) {
    // Setup WebSocket for real-time quotes
    const ws = new WebSocket('wss://your-websocket-endpoint')
    ws.onmessage = (event) => {
      const quote = JSON.parse(event.data)
      onUpdate([quote])
    }
    return () => ws.close()
  }

  // ...more methods
}
```

---

## 🔍 Add Screener Functionality

### What is a Screener?
Tool to filter tokens based on multiple criteria (price, volume, signals, risk score, etc)

### Basic Screener Implementation

```typescript
// components/TokenScreener.tsx
import { useState, useMemo } from 'react'
import { useDiscoveryCatalog } from '../lib/marketQueries'

type ScreenerFilters = {
  minMarketCap: number
  maxMarketCap: number
  minVolume24h: number
  maxPriceChange: number
  minHolders: number
  riskLevel: 'Any' | 'Safe' | 'Moderate' | 'High'
  signals: 'Any' | 'Alert' | 'HighScore'
}

export function TokenScreener() {
  const { tokens } = useDiscoveryCatalog()
  const [filters, setFilters] = useState<ScreenerFilters>({
    minMarketCap: 0,
    maxMarketCap: 1000000000,
    minVolume24h: 0,
    maxPriceChange: 100,
    minHolders: 0,
    riskLevel: 'Any',
    signals: 'Any',
  })

  // Filter tokens
  const filtered = useMemo(() => {
    return tokens.filter(token => {
      if (token.marketCap < filters.minMarketCap) return false
      if (token.marketCap > filters.maxMarketCap) return false
      if (token.volume24h < filters.minVolume24h) return false
      if (Math.abs(token.priceChange24h) > filters.maxPriceChange) return false
      if (token.holderCount < filters.minHolders) return false
      
      if (filters.riskLevel !== 'Any' && token.riskLevel !== filters.riskLevel) {
        return false
      }
      
      if (filters.signals === 'Alert' && token.signalCount === 0) return false
      if (filters.signals === 'HighScore' && token.socialScore < 70) return false
      
      return true
    })
  }, [tokens, filters])

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label>Market Cap Min</label>
          <input
            type="number"
            value={filters.minMarketCap}
            onChange={(e) => setFilters({
              ...filters,
              minMarketCap: Number(e.target.value)
            })}
            className="w-full px-3 py-2 bg-slate-800 rounded"
          />
        </div>
        {/* More filters... */}
      </div>

      {/* Results */}
      <div className="grid gap-4">
        {filtered.map(token => (
          <TokenRow key={token.tokenMint} token={token} />
        ))}
      </div>
    </div>
  )
}
```

### API Endpoint for Screener

```typescript
// pages/api/screener.ts
import { supabase } from '@/lib/supabase'
import { withErrorHandling } from '@/lib/errorHandler'
import { rateLimit, getClientIP } from '@/lib/rateLimiter'

export default async function handler(req, res) {
  const clientIP = getClientIP(req as any)
  rateLimit(100, 60000)(clientIP)

  try {
    const {
      minMarketCap = 0,
      maxMarketCap = 999999999999,
      minVolume24h = 0,
      minHolders = 0,
      riskLevel,
      sortBy = 'marketCap',
      limit = 50,
      offset = 0
    } = req.query

    let query = supabase
      .from('token_metrics')
      .select('*')
      .gte('market_cap', minMarketCap)
      .lte('market_cap', maxMarketCap)
      .gte('volume_24h', minVolume24h)
      .gte('holder_count', minHolders)

    if (riskLevel && riskLevel !== 'Any') {
      query = query.eq('risk_level', riskLevel)
    }

    const { data, error, count } = await query
      .order(sortBy, { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error

    res.status(200).json({
      tokens: data,
      total: count,
      limit,
      offset
    })
  } catch (error) {
    return withErrorHandling(error, res, null, 'GET /api/screener')
  }
}
```

---

## 🎨 Chart Themes & Customization

### Dark Theme (Your Current)
```typescript
const chart = createChart(container, {
  layout: {
    background: { color: '#0F172A' },
    textColor: '#D1D5DB',
  },
  grid: {
    vertLines: { color: 'rgba(255,255,255,0.04)' },
    horzLines: { color: 'rgba(255,255,255,0.04)' }
  }
})
```

### Light Theme
```typescript
const chart = createChart(container, {
  layout: {
    background: { color: '#FFFFFF' },
    textColor: '#191C20',
  },
  grid: {
    vertLines: { color: 'rgba(0,0,0,0.05)' },
    horzLines: { color: 'rgba(0,0,0,0.05)' }
  }
})
```

### Custom Colors
```typescript
const candlesSeries = chart.addCandlestickSeries({
  upColor: '#26a69a',      // Green
  downColor: '#ef5350',    // Red
  borderDownColor: '#000',
  borderUpColor: '#fff',
  wickDownColor: '#ef5350',
  wickUpColor: '#26a69a',
})
```

---

## 📊 Integration with Your API

### 1. Update `/api/token-detail` to return OHLC data

```typescript
// pages/api/token-detail.ts
const response = await supabase
  .from('token_history')
  .select('*')
  .eq('token_mint', mint)
  .order('timestamp', { ascending: true })
  .limit(1000)

const ohlcData = response.data.map(h => ({
  time: h.timestamp.split('T')[0],
  open: h.price_open,
  high: h.price_high,
  low: h.price_low,
  close: h.price_close,
  volume: h.volume
}))

res.status(200).json({ ohlc: ohlcData })
```

### 2. Create `/api/chart-data` endpoint

```typescript
// pages/api/chart-data.ts
export default async function handler(req, res) {
  const { mint, resolution, from, to } = req.query

  // resolution: '1' (1min), '5', '15', '60' (1H), '240' (4H), '1D'
  
  const data = await supabase
    .from('token_history')
    .select('*')
    .eq('token_mint', mint)
    .gte('timestamp', new Date(from * 1000).toISOString())
    .lte('timestamp', new Date(to * 1000).toISOString())

  // Resample if needed
  const resampled = resampleCandles(data, resolution)

  res.status(200).json(resampled)
}
```

---

## 🚀 Next Steps

### Phase 1: Enhance Current (Lightweight Charts)
- [ ] Add candlestick charts to `/pages/token/[mint].tsx`
- [ ] Add volume overlay
- [ ] Add time range selector (1H, 4H, 1D, 1W, ALL)
- [ ] Add price tooltips
- [ ] Real-time updates with Ably

### Phase 2: Add Screener
- [ ] Create `/screener` page
- [ ] Build filter UI (market cap, volume, risk, signals)
- [ ] Create `/api/screener` endpoint
- [ ] Add sorting and pagination

### Phase 3: Optional TradingView (If Needed)
- [ ] Evaluate TradingView pricing
- [ ] Set up datafeed API
- [ ] Implement drawing tools
- [ ] Add technical indicators

---

## 📈 Performance Tips

```typescript
// 1. Limit historical data (don't load all history)
const candles = data.slice(-1000) // Last 1000 candles

// 2. Debounce updates
const debouncedUpdate = debounce((candle) => {
  candlesSeries.update(candle)
}, 100)

// 3. Use time-based batching
let batch = []
channel.subscribe('candle', (msg) => {
  batch.push(msg.data)
  if (batch.length >= 10) {
    candlesSeries.setData(batch)
    batch = []
  }
})

// 4. Lazy load older data
const handleScroll = () => {
  if (isAtLeftEdge) {
    loadMoreHistoricalData()
  }
}
```

---

## 🔗 Resources

- **Lightweight Charts Docs:** https://tradingview.github.io/lightweight-charts/
- **TradingView Charting Library:** https://www.tradingview.com/charting-library/
- **Example Implementations:** `components/TerminalChart.tsx`, `pages/terminal.tsx`

---

## ✅ Current Status

| Feature | Status | Where |
|---------|--------|-------|
| Lightweight Charts | ✅ Installed | `components/TerminalChart.tsx` |
| Area Charts | ✅ Implemented | `pages/terminal.tsx` |
| Real-time Updates | ✅ Ready | Use with Ably pub/sub |
| Candlestick Charts | 🟡 Template Ready | See above examples |
| Volume Overlay | 🟡 Template Ready | See above examples |
| Screener | ⭕ Not yet | See Screener Implementation |
| TradingView Integration | ⭕ Not yet | Optional upgrade |
| Drawing Tools | ⭕ Not yet | TradingView only |
| Technical Indicators | ⭕ Not yet | Lightweight Charts doesn't include |

**Ready to use:** Lightweight Charts is production-ready right now!

---

**Next:** Choose your path:
1. **Enhance Lightweight Charts** → Start with Phase 1 above
2. **Add Screener** → Jump to Phase 2
3. **Upgrade to TradingView** → See TradingView section above
