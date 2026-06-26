import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import type { TokenOverview } from '../lib/tokenMetrics'
import DiscoverySidebar from '../components/DiscoverySidebar'
import CompactTokenCard from '../components/CompactTokenCard'

const discoveryFilters = ['Trending', 'New Pairs', 'Gainers', 'Volume']

const fallbackTrendGroups = [
  {
    title: '🔥 Trending Now',
    tokens: [
      { ticker: 'PEPE', name: 'Pepe', change: 420.2, volume: '$1.3B', liquidity: '$220M' },
      { ticker: 'BONK', name: 'Bonk', change: 98.7, volume: '$320M', liquidity: '$88M' }
    ]
  },
  {
    title: '🚀 Fastest Gainers',
    tokens: [
      { ticker: 'SHIB', name: 'Shiba', change: 185.1, volume: '$740M', liquidity: '$520M' },
      { ticker: 'FLOKI', name: 'Floki', change: 162.8, volume: '$420M', liquidity: '$180M' }
    ]
  }
]

const newPairs = [
  { name: 'Shibu Inu', ticker: '$SHIBX', created: '2m ago', liquidity: '$420K', volume: '$120K', creator: '0x91A...' },
  { name: 'MoonCaps', ticker: '$MOONC', created: '4m ago', liquidity: '$310K', volume: '$75K', creator: '0xA2B...' },
  { name: 'Gorilla Fund', ticker: '$GFG', created: '7m ago', liquidity: '$580K', volume: '$192K', creator: '0x3F7...' },
  { name: 'ViralGAS', ticker: '$VIRL', created: '11m ago', liquidity: '$230K', volume: '$40K', creator: '0x5D1...' }
]

const topTokens = [
  { ticker: 'USDC', marketCap: '$48B', liquidity: '$1.2B', volume: '$850M', holders: '1.2M', stability: 98 },
  { ticker: 'SOL', marketCap: '$24B', liquidity: '$640M', volume: '$520M', holders: '820K', stability: 86 },
  { ticker: 'ETH', marketCap: '$180B', liquidity: '$2.4B', volume: '$1.1B', holders: '3.9M', stability: 92 }
]

const liveEvents = [
  '0x91A bought $PEPE — $48K',
  'New pair created: $SHIBX',
  '0xF8E added $BONK to position — $12K',
  'Whale entry: $SOL jumped 4.1%',
  '0x5C3 sold $CSA — $9K',
  'Volume spike detected on $FLOKI'
]

const widgets = [
  { title: 'Smart money watchlist', value: '8 wallets', detail: 'Heavy accumulation signals' },
  { title: 'Trending on X', value: '14 mentions', detail: 'Meme coins gaining chatter' },
  { title: 'Fear/Greed', value: '72', detail: 'Momentum is bullish' },
  { title: 'Whale tracker', value: '5 entries', detail: 'Large wallet buys in last 10m' },
  { title: 'Volume spikes', value: '3 coins', detail: 'Sudden liquidity moves' }
]

type DiscoveryCatalog = {
  mostBought: TokenOverview[]
  fastestGrowing: TokenOverview[]
  whaleActivity: TokenOverview[]
  newLaunches: TokenOverview[]
  highRisk: TokenOverview[]
  hiddenGems: TokenOverview[]
}

const initialDiscoveryCatalog: DiscoveryCatalog = {
  mostBought: [],
  fastestGrowing: [],
  whaleActivity: [],
  newLaunches: [],
  highRisk: [],
  hiddenGems: []
}

type TokenRow = {
  ticker: string
  name: string
  change: number
  volume: string
  liquidity: string
}

type NewPairRow = {
  name: string
  ticker: string
  created: string
  liquidity: string
  volume: string
  creator: string
}

type TopToken = {
  ticker: string
  marketCap: string
  liquidity: string
  volume: string
  holders: string
  stability: number
}

type FeedItem = string

type LiveTokenActivity = {
  id: string
  tokenMint: string | null
  ticker: string
  label: string
  marketCap: number | null
  liquidity: number | null
  volume24h: number | null
  holderCount: number | null
  signalCount: number
  whaleActivity: number
  activityScore: number
  latestSignal: string | null
  provider: string
  lastSeenAt: string
  action: string
}

type LiveFeedItem = {
  id: string
  message: string
  time: string
  tokenMint: string | null
}

type WidgetItem = {
  title: string
  value: string
  detail: string
}

type DiscoveryMetrics = {
  latestSignals: Array<{
    id: string | number
    title: string | null
    type: string
    details?: string | null
    created_at: string
    metadata?: Record<string, any>
  }>
  totalSignals24h: number
  whaleAlerts24h: number
  newLaunches24h: number
  riskSignals24h: number
  spikeCount24h: number
  smartMoneyWallets: number
  twitterMentions: number
  fearGreed: number
}

const initialDiscoveryMetrics: DiscoveryMetrics = {
  latestSignals: [],
  totalSignals24h: 0,
  whaleAlerts24h: 0,
  newLaunches24h: 0,
  riskSignals24h: 0,
  spikeCount24h: 0,
  smartMoneyWallets: 0,
  twitterMentions: 0,
  fearGreed: 50
}

export default function DiscoveryPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('Trending')
  const [discovery, setDiscovery] = useState<DiscoveryCatalog>(initialDiscoveryCatalog)
  const [loadingDiscovery, setLoadingDiscovery] = useState(true)
  const [discoveryError, setDiscoveryError] = useState<string | null>(null)
  const [metrics, setMetrics] = useState<DiscoveryMetrics>(initialDiscoveryMetrics)
  const [metricsLoading, setMetricsLoading] = useState(true)
  const [metricsError, setMetricsError] = useState<string | null>(null)
  const [liveTokens, setLiveTokens] = useState<LiveTokenActivity[]>([])
  const [liveFeed, setLiveFeed] = useState<LiveFeedItem[]>([])
  const [liveConnected, setLiveConnected] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    let active = true

    async function loadDiscovery() {
      try {
        const response = await fetch('/api/discovery')
        const data = await response.json()

        if (!active) return
        if (data?.error) {
          setDiscoveryError(data.error)
          return
        }

        setDiscovery({
          mostBought: data.mostBought ?? [],
          fastestGrowing: data.fastestGrowing ?? [],
          whaleActivity: data.whaleActivity ?? [],
          newLaunches: data.newLaunches ?? [],
          highRisk: data.highRisk ?? [],
          hiddenGems: data.hiddenGems ?? []
        })
      } catch (error: any) {
        if (!active) return
        setDiscoveryError(error?.message ?? 'Unable to load discovery data')
      } finally {
        if (active) setLoadingDiscovery(false)
      }
    }

    loadDiscovery()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadMetrics() {
      try {
        const response = await fetch('/api/discovery-metrics')
        const data = await response.json()

        if (!active) return
        if (data?.error) {
          setMetricsError(data.error)
          return
        }

        setMetrics(data)
      } catch (error: any) {
        if (!active) return
        setMetricsError(error?.message ?? 'Unable to load discovery metrics')
      } finally {
        if (active) setMetricsLoading(false)
      }
    }

    loadMetrics()
    return () => {
      active = false
    }
  }, [])

  const formatCompactCurrency = (value: number | null | undefined) => {
    if (value == null) return '—'
    return '$' + new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
  }

  const formatTime = (date: Date) => {
    if (typeof window === 'undefined') return 'Now'
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  useEffect(() => {
    if (metrics.latestSignals.length > 0) {
      setLiveFeed(
        metrics.latestSignals.map((signal) => {
          const mint = signal.metadata?.mint ? ` · ${signal.metadata.mint}` : ''
          const title = signal.title || signal.type
          return {
            id: signal.id.toString(),
            message: `${title}${mint}`,
            time: formatTime(new Date(signal.created_at)),
            tokenMint: signal.metadata?.mint ?? null
          }
        })
      )
    }
  }, [metrics.latestSignals])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const ablyKey = process.env.NEXT_PUBLIC_ABLY_KEY
    if (!ablyKey) {
      setLiveError('Realtime updates are disabled: NEXT_PUBLIC_ABLY_KEY is not set.')
      return
    }

    let mounted = true
    let client: any = null
    let channel: any = null

    async function subscribeLiveStream() {
      try {
        const { Realtime } = await import('ably')
        client = new Realtime(ablyKey as string)
        channel = client.channels.get('memes:events')

        channel.subscribe((msg: any) => {
          if (!mounted) return
          const payload = msg.data || {}
          const signals = Array.isArray(payload.signals) ? payload.signals : []
          const primarySignal = signals[0] ?? {}
          const tokenMint = payload.tokenMint || primarySignal.metadata?.mint || null
          const ticker = payload._memeTerminal?.symbol || primarySignal.metadata?.symbol || tokenMint?.slice(0, 4).toUpperCase() || 'LIVE'
          const label = payload._memeTerminal?.name || payload._memeTerminal?.tokenName || primarySignal.metadata?.name || ticker
          const marketCap = payload._memeTerminal?.marketCap ?? null
          const liquidity = payload._memeTerminal?.liquidity ?? null
          const volume24h = payload._memeTerminal?.volume24h ?? payload._memeTerminal?.volume ?? null
          const holderCount = payload._memeTerminal?.holderCount ?? null
          const whaleActivity = signals.filter((signal: any) => ['whale-transfer', 'large-sell', 'whale-swap'].includes(signal.type)).length
          const signalCount = signals.length
          const latestSignal = primarySignal.title || null
          const action = primarySignal.title || payload._memeTerminal?.latestSignal || `${signalCount} alert${signalCount === 1 ? '' : 's'}`
          const now = new Date().toISOString()
          const activityScore = signalCount * 12 + whaleActivity * 18 + Math.min(50, Number((volume24h ?? 0) / 100000))

          setLiveTokens((current) => {
            const existingIndex = current.findIndex((token) => token.tokenMint && token.tokenMint === tokenMint)
            const existing = existingIndex >= 0 ? current[existingIndex] : null
            const updated: LiveTokenActivity = {
              id: tokenMint || `${ticker}-${now}`,
              tokenMint,
              ticker,
              label,
              marketCap,
              liquidity,
              volume24h,
              holderCount,
              signalCount,
              whaleActivity,
              activityScore,
              latestSignal,
              provider: payload.provider ?? 'helius',
              lastSeenAt: now,
              action
            }

            const next = existing ? [...current] : [updated, ...current]
            if (existing) {
              next[existingIndex] = {
                ...existing,
                ...updated,
                signalCount: Math.max(existing.signalCount, signalCount),
                whaleActivity: Math.max(existing.whaleActivity, whaleActivity),
                activityScore: Math.max(existing.activityScore, activityScore),
                lastSeenAt: now
              }
            }

            return next
              .sort((a, b) => b.activityScore - a.activityScore || new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime())
              .slice(0, 12)
          })

          setLiveFeed((current) => [
            {
              id: `${payload.tokenMint ?? ticker}-${Date.now()}`,
              message: `${ticker} ${action}`,
              time: formatTime(new Date()),
              tokenMint
            },
            ...current
          ].slice(0, 18))
        })

        setLiveConnected(true)
      } catch (error: any) {
        setLiveError(error?.message ?? 'Failed to connect live stream')
      }
    }

    subscribeLiveStream()

    return () => {
      mounted = false
      channel?.unsubscribe()
      client?.close()
    }
  }, [])

  const dynamicWidgets: WidgetItem[] = metrics.latestSignals.length
    ? [
        { title: 'Smart money watchlist', value: `${metrics.smartMoneyWallets} wallets`, detail: 'Active wallet accumulation signals' },
        { title: 'Trending on X', value: `${metrics.twitterMentions} mentions`, detail: 'Social chatter indexed' },
        { title: 'Fear/Greed', value: `${metrics.fearGreed}`, detail: 'Market psychology score' },
        { title: 'Whale tracker', value: `${metrics.whaleAlerts24h} alerts`, detail: 'Large trade signals in 24h' },
        { title: 'Volume spikes', value: `${metrics.spikeCount24h} coins`, detail: 'Liquidity and volume surges' }
      ]
    : widgets

  const discoveryTrendGroups = useMemo(
    () => [
      {
        title: 'Top volume',
        tokens: discovery.mostBought.slice(0, 2).map((item) => ({
          ticker: item.ticker,
          name: item.label ?? item.ticker,
          change: item.priceChange24h ?? 0,
          volume: formatCompactCurrency(item.volume24h),
          liquidity: formatCompactCurrency(item.liquidity)
        }))
      },
      {
        title: 'Fastest growth',
        tokens: discovery.fastestGrowing.slice(0, 2).map((item) => ({
          ticker: item.ticker,
          name: item.label ?? item.ticker,
          change: item.priceChange24h ?? 0,
          volume: formatCompactCurrency(item.volume24h),
          liquidity: formatCompactCurrency(item.liquidity)
        }))
      }
    ],
    [discovery]
  )

  const displayedTrendGroups = discovery.mostBought.length || discovery.fastestGrowing.length ? discoveryTrendGroups : fallbackTrendGroups

  const activeDiscoveryItems = useMemo(() => {
    switch (activeFilter) {
      case 'Trending':
        return discovery.mostBought
      case 'New Pairs':
        return discovery.newLaunches
      case 'Gainers':
        return discovery.fastestGrowing
      case 'Volume':
        return discovery.whaleActivity
      default:
        return discovery.mostBought
    }
  }, [activeFilter, discovery])

  const filteredPairs = useMemo(() => {
    const source = activeDiscoveryItems.length > 0 ? activeDiscoveryItems : newPairs
    if (!search) return source
    const query = search.toLowerCase()

    return source.filter((pair) => {
      const label = 'label' in pair ? pair.label ?? pair.ticker : pair.name
      const ticker = 'ticker' in pair ? pair.ticker : ''
      const creator = 'creator' in pair ? pair.creator : ''
      return [label, ticker, creator].some((value) => value?.toLowerCase().includes(query))
    })
  }, [search, activeDiscoveryItems])

  const feedTitle =
    activeFilter === 'New Pairs'
      ? 'Fresh launch flow'
      : activeFilter === 'Trending'
      ? 'Volume movers'
      : activeFilter === 'Gainers'
      ? 'Momentum movers'
      : 'Whale alerts'

  return (
    <div className="min-h-screen bg-[#08080C] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
          <DiscoverySidebar />
          <div className="space-y-6">
            <div className="mb-6 rounded-[2rem] border border-white/10 bg-[#0B0F18]/90 p-5 shadow-panel backdrop-blur-xl lg:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-[#9D4EDD]/70">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-[#111827]/90 text-[#00E5FF]">A</span>
                Alpha feed
              </div>
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">Where traders find what to trade next.</h1>
              <p className="max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">Axiom-style market intelligence with fresh launch flow, trend heat, on-chain alerts, and ultra fast scanning for the next runner.</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1.3fr_0.9fr] lg:grid-cols-[1fr_0.75fr]">
              <label className="relative flex items-center rounded-full border border-white/10 bg-[#0D1120]/90 px-4 py-3 shadow-[0_0_30px_rgba(0,0,0,0.2)]">
                <span className="mr-3 text-slate-500">🔎</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tokens, pairs, wallets…"
                  className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
                />
              </label>
              <button className="rounded-full bg-[#0D1120]/90 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[#111827]">
                Wallet • PnL
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            {discoveryFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-3xl border px-4 py-3 text-sm font-semibold uppercase tracking-[0.22em] transition ${activeFilter === filter ? 'border-[#00E5FF] bg-[#0F172A]/80 text-white' : 'border-white/10 bg-[#0A101D]/90 text-slate-300 hover:border-[#00E5FF]/30 hover:text-white'}`}>
                {filter}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'New launches', value: discovery.newLaunches.length },
              { label: 'Top volume', value: discovery.mostBought.length },
              { label: 'Whale alerts', value: discovery.whaleActivity.length },
              { label: 'Hidden gems', value: discovery.hiddenGems.length }
            ].map((item) => (
              <div key={item.label} className="rounded-3xl border border-white/10 bg-[#0B1220]/90 p-5 text-sm text-slate-300">
                <p className="uppercase tracking-[0.26em] text-slate-500">{item.label}</p>
                <p className="mt-3 text-3xl font-semibold text-white">{loadingDiscovery ? '...' : item.value}</p>
              </div>
            ))}
          </div>

          {discoveryError ? (
            <div className="mt-4 rounded-3xl border border-[#FF6484]/20 bg-[#150B13]/95 px-4 py-3 text-sm text-[#FFB3C0]">
              {discoveryError}
            </div>
          ) : null}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.8fr_1.1fr_0.95fr]">
          <section className="space-y-6 rounded-[2rem] border border-white/10 bg-[#090C14]/90 p-6 shadow-panel backdrop-blur-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#00E5FF]/70">Live trading floor</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Realtime token stream</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {liveConnected ? `${liveTokens.length} active tokens streaming from the on-chain feed.` : liveError ?? 'Connecting to the live Helius/Alchemy stream…'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${liveConnected ? 'bg-[#00FF66]/10 text-[#00FF66]' : 'bg-[#64748b]/10 text-slate-400'}`}>
                  {liveConnected ? 'LIVE' : 'OFFLINE'}
                </span>
                <span className="rounded-full bg-[#0c1728]/95 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">{liveTokens.length} tokens</span>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {hydrated && liveTokens.length > 0
                ? liveTokens.map((token) => (
                    <div key={token.id} className="live-token-card rounded-3xl border border-white/10 bg-[#06101C]/95 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.2)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#0b1724]/95 text-sm font-bold text-[#00E5FF]">{token.ticker.slice(0, 4)}</div>
                          <div>
                            <p className="text-sm font-semibold text-white">{token.ticker}</p>
                            <p className="text-xs text-slate-500 truncate">{token.latestSignal || token.label}</p>
                          </div>
                        </div>
                        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] ${token.whaleActivity ? 'bg-[#00FF66]/15 text-[#00FF66]' : 'bg-[#7C3AED]/15 text-[#A78BFA]'}`}>
                          {token.provider}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 text-[11px] text-slate-400 sm:grid-cols-2">
                        <div>
                          <p className="uppercase tracking-[0.28em] text-slate-500">Market cap</p>
                          <p className="mt-1 text-sm text-white">{formatCompactCurrency(token.marketCap)}</p>
                        </div>
                        <div>
                          <p className="uppercase tracking-[0.28em] text-slate-500">Liquidity</p>
                          <p className="mt-1 text-sm text-white">{formatCompactCurrency(token.liquidity)}</p>
                        </div>
                        <div>
                          <p className="uppercase tracking-[0.28em] text-slate-500">Volume</p>
                          <p className="mt-1 text-sm text-white">{formatCompactCurrency(token.volume24h)}</p>
                        </div>
                        <div>
                          <p className="uppercase tracking-[0.28em] text-slate-500">Holders</p>
                          <p className="mt-1 text-sm text-white">{token.holderCount ?? '—'}</p>
                        </div>
                      </div>
                      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/5">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] via-[#22d3ee] to-[#38bdf8]" style={{ width: `${Math.min(100, token.activityScore)}%` }} />
                      </div>
                    </div>
                  ))
                : displayedTrendGroups.flatMap((group) => {
                    return group.tokens.map((token) => (
                      <CompactTokenCard key={`${group.title}-${token.ticker}`} token={token} />
                    ))
                  })}
            </div>
          </section>

          <section className="space-y-6 rounded-[2rem] border border-white/10 bg-[#090C14]/90 p-6 shadow-panel backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#00E5FF]/70">Live discovery feed</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">{feedTitle}</h2>
              </div>
              <span className="rounded-full bg-[#9D4EDD]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#9D4EDD]">Stream</span>
            </div>
            <div className="space-y-3">
              {filteredPairs.map((pair) => {
                const isLegacy = 'created' in pair
                const label = isLegacy ? pair.name : pair.label ?? pair.ticker
                const subtitle = isLegacy
                  ? `Created ${pair.created} · Creator ${pair.creator}`
                  : `${pair.riskLevel} · ${formatCompactCurrency(pair.volume24h)} volume`

                return (
                  <div key={pair.ticker} className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-[#061017]/95 p-4 transition hover:border-[#00E5FF]/30 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-white">{label} <span className="text-slate-500">{pair.ticker}</span></p>
                      <p className="text-xs text-slate-500">{subtitle}</p>
                    </div>
                    <div className="grid gap-2 text-right text-xs text-slate-400 sm:text-left sm:grid-cols-3">
                      <span>Liquidity {isLegacy ? pair.liquidity : formatCompactCurrency(pair.liquidity)}</span>
                      <span>{isLegacy ? `Early vol ${pair.volume}` : `24h ${formatCompactCurrency(pair.volume24h)}`}</span>
                      <button className="rounded-full bg-[#00FF66]/10 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.32em] text-[#00FF66] transition hover:bg-[#00FF66]/20">
                        Buy
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <aside className="space-y-6 rounded-[2rem] border border-white/10 bg-[#090C14]/90 p-6 shadow-panel backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#00E5FF]/70">Top tokens</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Structured ranking</h2>
              </div>
              <span className="rounded-full bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#00E5FF]">Stable</span>
            </div>
            <div className="space-y-4">
              {topTokens.map((token) => (
                <div key={token.ticker} className="rounded-3xl border border-white/10 bg-[#04101C]/95 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{token.ticker}</p>
                      <p className="text-xs text-slate-500">Market cap ranking</p>
                    </div>
                    <span className="rounded-2xl bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">{token.stability}%</span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm text-slate-400 sm:grid-cols-2">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Market Cap</p>
                      <p className="mt-1 font-semibold text-white">{token.marketCap}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Liquidity</p>
                      <p className="mt-1 font-semibold text-white">{token.liquidity}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Volume</p>
                      <p className="mt-1 font-semibold text-white">{token.volume}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Holders</p>
                      <p className="mt-1 font-semibold text-white">{token.holders}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
          <section className="rounded-[2rem] border border-white/10 bg-[#090C14]/90 p-6 shadow-panel backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#9D4EDD]/70">Live activity feed</p>
                <div className="mt-2 flex items-center gap-3">
                  <h2 className="text-2xl font-semibold text-white">Fast-moving market flow</h2>
                  <span className="live-badge">Live</span>
                </div>
              </div>
              <span className="rounded-full bg-[#00FF66]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#00FF66]">Pulse</span>
            </div>
            <div className="mt-5 space-y-3">
              {hydrated
                ? (liveFeed.length > 0 ? liveFeed : liveEvents.map((message, index) => ({ id: `fallback-${index}`, message, time: 'Now', tokenMint: null }))).map((event) => (
                    <div key={event.id} className="feed-entry entrance flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#05101C]/95 p-4 text-sm text-slate-300">
                      <span className="truncate">{event.message}</span>
                      <span className="rounded-full bg-[#111827]/90 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-slate-400">{event.time}</span>
                    </div>
                  ))
                : liveEvents.map((message, index) => (
                    <div key={`fallback-${index}`} className="feed-entry flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#05101C]/95 p-4 text-sm text-slate-300">
                      <span className="truncate">{message}</span>
                      <span className="rounded-full bg-[#111827]/90 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-slate-400">Now</span>
                    </div>
                  ))}
            </div>
          </section>

          <aside className="space-y-6">
            {metricsError ? (
              <div className="rounded-[2rem] border border-[#FF6484]/20 bg-[#150B13]/95 p-5 text-sm text-[#FFB3C0]">
                {metricsError}
              </div>
            ) : (
              dynamicWidgets.map((widget) => {
                const badge = widget.title === 'Fear/Greed' ? 'Psych' : widget.title === 'Smart money watchlist' ? 'Wallets' : widget.title === 'Trending on X' ? 'Social' : widget.title === 'Whale tracker' ? 'Whales' : 'Pulse'
                const isGauge = widget.title === 'Fear/Greed'

                return (
                  <div key={widget.title} className="widget-card rounded-[2rem] border border-white/10 bg-[#050A12]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.24)]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{widget.title}</p>
                      <span className="widget-pill">{badge}</span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-3xl font-semibold text-white">{widget.value}</p>
                        <p className="mt-1 text-sm text-slate-500">{widget.detail}</p>
                      </div>
                      {isGauge ? (
                        <div className="widget-gauge" aria-hidden="true">
                          <span>{widget.value}</span>
                        </div>
                      ) : (
                        <div className="widget-progress">
                          <div className="widget-progress-filled" style={{ width: `${Math.min(100, Number(widget.value.toString().replace(/\D/g, '')))}%` }} />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </aside>
        </div>
      </div>
    </div>
  </div>
</div>
  )
}
