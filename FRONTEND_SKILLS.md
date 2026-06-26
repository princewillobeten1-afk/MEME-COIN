# Frontend Setup & Skills Guide

This guide covers all frontend technologies, patterns, and best practices for the Meme Terminal platform.

---

## 🎨 Core Frontend Skills

### 1. React 18 - Component Fundamentals

**What You Need to Know:**

```typescript
// Functional components with hooks
import { useState, useEffect, useCallback, useMemo } from 'react'

// State management
const [tokens, setTokens] = useState<TokenData[]>([])

// Effects - runs after render
useEffect(() => {
  fetchTokens()
}, []) // dependency array

// Callback - memoized function
const handleClick = useCallback(() => {
  console.log('clicked')
}, [])

// Memoization - prevent unnecessary renders
const expensiveValue = useMemo(() => {
  return tokens.filter(t => t.volume > 1000)
}, [tokens])
```

**Key Patterns:**
- Lift state up for shared data
- Use custom hooks for logic reuse
- Use Suspense for code splitting
- Lazy load components with `dynamic()`

---

### 2. TypeScript 5 - Type Safety

**Essential Types for Trading Platform:**

```typescript
// Token data type
interface TokenData {
  mint: string
  name: string
  symbol: string
  price: number
  marketCap: number
  volume24h: number
  change24h: number
  holders: number
  liquidity: number
}

// Signal/Alert type
interface Signal {
  id: string
  mint: string
  type: 'liquidity-pull' | 'owner-drain' | 'volume-spike'
  confidence: number
  timestamp: Date
  severity: 'low' | 'medium' | 'high'
}

// Component props
interface TokenCardProps {
  token: TokenData
  onSelect: (mint: string) => void
  loading?: boolean
}

// API response type
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  details?: string[]
}
```

**Generic Patterns:**
```typescript
// Generic hook for fetching
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  
  useEffect(() => {
    fetch(url)
      .then(r => r.json())
      .then(setData)
      .catch(setError)
  }, [url])
  
  return { data, error, loading: !data && !error }
}
```

---

### 3. Next.js - Framework Essentials

**Client-Side Features:**

```typescript
// pages/discovery.tsx - Server render + hydrate
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

// Lazy load component (no SSR)
const LiveFeed = dynamic(() => import('@/components/LiveFeed'), {
  ssr: false,
  loading: () => <div>Loading...</div>
})

export default function DiscoveryPage() {
  const [hydrated, setHydrated] = useState(false)
  
  // Ensure server/client render same HTML
  useEffect(() => {
    setHydrated(true)
  }, [])
  
  if (!hydrated) return <div>Loading...</div>
  
  return <LiveFeed />
}
```

**Image Optimization:**
```typescript
import Image from 'next/image'

<Image
  src="/token-icons/solana.png"
  alt="Solana"
  width={40}
  height={40}
  priority  // Load immediately
/>
```

**Link Navigation:**
```typescript
import Link from 'next/link'

<Link href={`/token/${mint}`}>
  <a className="text-blue-500">View Token</a>
</Link>
```

---

## 🎨 Tailwind CSS - Utility-First Styling

**Essential Utilities for Trading UI:**

```typescript
// Responsive grid
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {tokens.map(token => (
    <div key={token.id}>...</div>
  ))}
</div>

// Flexbox layouts
<div className="flex items-center justify-between gap-4">
  <h1>Title</h1>
  <button>Action</button>
</div>

// Dark mode
<div className="bg-white text-black dark:bg-gray-900 dark:text-white">
  Content
</div>

// Hover & transitions
<button className="bg-blue-500 hover:bg-blue-600 transition duration-200">
  Click me
</button>

// Absolute positioning
<div className="relative">
  <div className="absolute top-2 right-2 bg-red-500">Badge</div>
</div>

// Gradients
<div className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500">
  Gradient background
</div>

// Custom spacing
<div className="p-6 m-4 space-y-3">
  Content
</div>
```

**Custom Classes (in styles.css):**

```css
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition;
  }
  
  .card {
    @apply rounded-lg border border-gray-200 bg-white p-4 shadow-sm;
  }
  
  .badge {
    @apply inline-block rounded-full px-3 py-1 text-xs font-semibold;
  }
}
```

---

## 🧩 shadcn/ui - Component Library

**Pre-built Components for Your UI:**

```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function TokenCard({ token }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{token.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">{token.symbol}</p>
        <Badge>{token.volume24h}</Badge>
        <Button onClick={() => navigate(token.id)}>View</Button>
      </CardContent>
    </Card>
  )
}
```

**Add Components:**

```bash
# Install button component
npx shadcn-ui@latest add button

# Install multiple components
npx shadcn-ui@latest add card badge dialog dropdown
```

**Available Components:**
- Button, Input, Select, Textarea
- Card, Dialog, Dropdown, Sheet, Popover
- Badge, Alert, Progress, Tabs
- Tooltip, Checkbox, Radio, Switch
- Calendar, Date Picker, Scroll Area

---

## ✨ Framer Motion - Animations

**Smooth Animations for Live Data:**

```typescript
import { motion, AnimatePresence } from 'framer-motion'

// Entrance animation
<motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: 20 }}
  transition={{ duration: 0.3 }}
>
  <TokenCard />
</motion.div>

// Stagger children animation
<motion.div>
  <AnimatePresence>
    {tokens.map((token) => (
      <motion.div
        key={token.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        transition={{ duration: 0.2 }}
      >
        <TokenRow token={token} />
      </motion.div>
    ))}
  </AnimatePresence>
</motion.div>

// Hover animation
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  Click me
</motion.button>

// Loading animation
<motion.div
  animate={{ rotate: 360 }}
  transition={{ duration: 2, repeat: Infinity }}
>
  <Spinner />
</motion.div>
```

---

## 📊 Lightweight Charts - Real-Time Charting

**Candlestick Charts for Token Price:**

```typescript
import { createChart } from 'lightweight-charts'
import { useEffect, useRef } from 'react'

export function TokenChart({ data }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Create chart
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 400,
      layout: {
        background: { color: '#0F172A' },
        textColor: '#D1D5DB',
      },
    })

    // Add candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00FF66',
      downColor: '#FF6B6B',
    })

    // Set data
    candlestickSeries.setData([
      { time: '2024-01-01', open: 100, high: 110, low: 90, close: 105 },
      { time: '2024-01-02', open: 105, high: 115, low: 95, close: 110 },
      // ...more data
    ])

    // Update on new data
    const unsubscribe = subscribeToTokenUpdates((newCandle) => {
      candlestickSeries.update(newCandle)
    })

    chart.timeScale().fitContent()

    return () => {
      unsubscribe()
      chart.remove()
    }
  }, [data])

  return <div ref={containerRef} className="w-full h-96" />
}
```

---

## 🎯 State Management - Zustand

**Lightweight Store for App State:**

```typescript
import { create } from 'zustand'

interface TokenStore {
  selectedToken: string | null
  favorites: string[]
  setSelectedToken: (mint: string) => void
  toggleFavorite: (mint: string) => void
}

export const useTokenStore = create<TokenStore>((set) => ({
  selectedToken: null,
  favorites: [],
  
  setSelectedToken: (mint) => set({ selectedToken: mint }),
  
  toggleFavorite: (mint) => set((state) => ({
    favorites: state.favorites.includes(mint)
      ? state.favorites.filter(m => m !== mint)
      : [...state.favorites, mint]
  })),
}))

// Usage in component
function TokenList() {
  const { selectedToken, setSelectedToken } = useTokenStore()
  
  return (
    <div>
      {tokens.map(token => (
        <div
          key={token.id}
          onClick={() => setSelectedToken(token.mint)}
          className={selectedToken === token.mint ? 'bg-blue-500' : ''}
        >
          {token.name}
        </div>
      ))}
    </div>
  )
}
```

---

## 🔄 Ably Real-Time - Live Updates

**Subscribe to Live Token Updates:**

```typescript
import { useEffect, useState } from 'react'
import * as Ably from 'ably'

interface LiveTokenUpdate {
  mint: string
  volume24h: number
  price: number
  holders: number
}

export function useLiveTokens() {
  const [tokens, setTokens] = useState<LiveTokenUpdate[]>([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const client = new Ably.Realtime(process.env.NEXT_PUBLIC_ABLY_KEY)
    const channel = client.channels.get('memes:events')

    // Subscribe to messages
    channel.subscribe((message) => {
      const tokenUpdate = message.data as LiveTokenUpdate
      
      setTokens((prev) => {
        const filtered = prev.filter(t => t.mint !== tokenUpdate.mint)
        return [tokenUpdate, ...filtered].slice(0, 50) // Keep last 50
      })
    })

    // Connection events
    client.connection.on('connected', () => setConnected(true))
    client.connection.on('disconnected', () => setConnected(false))

    return () => {
      channel.unsubscribe()
      client.close()
    }
  }, [])

  return { tokens, connected }
}

// Usage
function LiveFeed() {
  const { tokens, connected } = useLiveTokens()
  
  return (
    <div>
      <div className={connected ? 'text-green-500' : 'text-red-500'}>
        {connected ? 'Connected' : 'Disconnected'}
      </div>
      
      {tokens.map(token => (
        <div key={token.mint} className="p-2 border-b">
          <div>{token.mint}</div>
          <div>${token.price}</div>
        </div>
      ))}
    </div>
  )
}
```

---

## 🎨 Icons - Lucide React

**Icon Usage Throughout UI:**

```typescript
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Activity,
  Zap,
  DollarSign
} from 'lucide-react'

export function TokenMetrics({ token }) {
  const isPositive = token.change24h > 0

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {isPositive ? (
          <TrendingUp className="text-green-500" />
        ) : (
          <TrendingDown className="text-red-500" />
        )}
        <span>{token.change24h}%</span>
      </div>

      {token.riskScore > 80 && (
        <div className="flex items-center gap-2 text-red-500">
          <AlertTriangle size={16} />
          <span>High Risk</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        <Activity size={16} />
        <span>{token.volume24h}</span>
      </div>
    </div>
  )
}
```

**Available Icons:**
- Arrows: ArrowUp, ArrowDown, TrendingUp, TrendingDown
- Status: AlertTriangle, AlertCircle, CheckCircle, Info
- Finance: DollarSign, TrendingUp, Activity, Zap
- UI: Menu, X, ChevronDown, Search, Settings
- More: 240+ total icons

---

## 🔗 API Integration - React Query

**Server State Management:**

```typescript
import { useQuery, useMutation } from '@tanstack/react-query'

// Fetch tokens
function useTokens() {
  return useQuery({
    queryKey: ['tokens'],
    queryFn: async () => {
      const res = await fetch('/api/discovery')
      return res.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // Refetch every 30s
  })
}

// Create alert (mutation)
function useCreateAlert() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (alert: AlertData) => {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert),
      })
      return res.json()
    },
    onSuccess: () => {
      // Invalidate and refetch alerts
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
    },
  })
}

// Usage
function DiscoveryPage() {
  const { data, isLoading, error } = useTokens()
  const { mutate: createAlert } = useCreateAlert()

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {data.map(token => (
        <div key={token.mint}>
          <h3>{token.name}</h3>
          <button onClick={() => createAlert({ mint: token.mint })}>
            Create Alert
          </button>
        </div>
      ))}
    </div>
  )
}
```

---

## 📱 Responsive Design Patterns

**Mobile-First Approach:**

```typescript
// Mobile view, tablet > 640px, desktop > 1024px
export function TokenGrid() {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {tokens.map(token => (
        <TokenCard key={token.id} token={token} />
      ))}
    </div>
  )
}

// Show/hide on breakpoints
export function Navigation() {
  return (
    <>
      {/* Mobile only */}
      <div className="lg:hidden">
        <MobileNav />
      </div>

      {/* Desktop only */}
      <div className="hidden lg:block">
        <DesktopNav />
      </div>
    </>
  )
}

// Responsive text
<h1 className="text-xl sm:text-2xl lg:text-3xl">
  Meme Terminal
</h1>
```

---

## 🧪 Testing Patterns

**Testing Components:**

```typescript
import { render, screen } from '@testing-library/react'
import { TokenCard } from './TokenCard'

describe('TokenCard', () => {
  it('renders token name', () => {
    const token = { mint: 'test', name: 'Test Token', symbol: 'TEST' }
    
    render(<TokenCard token={token} />)
    
    expect(screen.getByText('Test Token')).toBeInTheDocument()
  })

  it('calls onSelect when clicked', () => {
    const onSelect = jest.fn()
    const token = { mint: 'test', name: 'Test' }
    
    const { getByRole } = render(
      <TokenCard token={token} onSelect={onSelect} />
    )
    
    fireEvent.click(getByRole('button'))
    
    expect(onSelect).toHaveBeenCalledWith('test')
  })
})
```

---

## 🚀 Performance Best Practices

### Code Splitting
```typescript
// Lazy load heavy components
const AdvancedChart = dynamic(
  () => import('@/components/AdvancedChart'),
  { loading: () => <Skeleton /> }
)
```

### Memoization
```typescript
// Prevent unnecessary re-renders
const TokenRow = memo(({ token, onSelect }) => (
  <div onClick={() => onSelect(token.mint)}>
    {token.name}
  </div>
))
```

### Image Optimization
```typescript
// Use Next.js Image for auto-optimization
<Image
  src={token.image}
  alt={token.name}
  width={40}
  height={40}
  priority={isVisible}
/>
```

### Data Fetching
```typescript
// Use SWR or React Query for efficient caching
const { data } = useQuery({
  queryKey: ['token', mint],
  enabled: !!mint, // Only fetch when mint available
})
```

---

## 📚 Learning Resources

- **React**: https://react.dev
- **TypeScript**: https://www.typescriptlang.org/docs
- **Next.js**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **shadcn/ui**: https://ui.shadcn.com
- **Framer Motion**: https://www.framer.com/motion
- **Lightweight Charts**: https://tradingview.github.io/lightweight-charts
- **Zustand**: https://github.com/pmndrs/zustand
- **React Query**: https://tanstack.com/query/latest

---

**Status:** All frontend skills installed and documented ✅
