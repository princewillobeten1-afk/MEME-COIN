import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  Clock,
  Eye,
  Flame,
  Gauge,
  LineChart,
  Search,
  ShieldCheck,
  Star,
  TrendingUp,
  Wallet,
  Waves,
  Zap
} from 'lucide-react'
import TerminalChart from '../components/TerminalChart'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useDiscoveryCatalog } from '../lib/marketQueries'
import { useMarketStore } from '../lib/marketStore'
import { supabaseBrowser } from '../lib/supabaseClient'
import type { TokenOverview } from '../lib/tokenMetrics'

type MarketTab = 'Discover' | 'New Launches' | 'Trending' | 'Whale Feed' | 'Smart Money' | 'Risk Alerts'
type TradeSide = 'buy' | 'sell'

const marketTabs: MarketTab[] = ['Discover', 'New Launches', 'Trending', 'Whale Feed', 'Smart Money', 'Risk Alerts']

const fallbackTokens: TokenOverview[] = [
  {
    tokenMint: 'demo-richguy',
    ticker: 'RICH',
    label: 'Rich Guy',
    logoUrl: 'https://avatars.dicebear.com/api/identicon/demo-richguy.svg',
    chain: 'Solana',
    price: 0.00042,
    marketCap: 160000,
    liquidity: 31500,
    volume24h: 66300,
    holderCount: 1480,
    tokenAgeDays: 0,
    bondingCurve: 67,
    priceChange24h: 18.2,
    riskLevel: 'Moderate Risk',
    riskScore: 42,
    whaleActivity: 4,
    smartMoneyScore: 3,
    verified: false,
    socialScore: 61,
    signalCount: 5,
    authorityRisk: true,
    ownerConcentration: 31.5,
    devWalletRisk: false,
    latestSignal: 'Whale entry detected',
    sparkline: [
      { timestamp: '1', value: 16 },
      { timestamp: '2', value: 19 },
      { timestamp: '3', value: 18 },
      { timestamp: '4', value: 24 },
      { timestamp: '5', value: 21 },
      { timestamp: '6', value: 29 }
    ],
    eventCount: 17,
    newLaunch: true
  },
  {
    tokenMint: 'demo-pbtc',
    ticker: 'PBTC',
    label: 'Purple Bitcoin',
    logoUrl: 'https://avatars.dicebear.com/api/identicon/demo-pbtc.svg',
    chain: 'Solana',
    price: 0.021,
    marketCap: 12700000,
    liquidity: 425000,
    volume24h: 6790,
    holderCount: 21200,
    tokenAgeDays: 360,
    bondingCurve: 100,
    priceChange24h: -4.74,
    riskLevel: 'Safe',
    riskScore: 12,
    whaleActivity: 1,
    smartMoneyScore: 1,
    verified: true,
    socialScore: 48,
    signalCount: 1,
    authorityRisk: false,
    ownerConcentration: 13,
    devWalletRisk: false,
    latestSignal: null,
    sparkline: [
      { timestamp: '1', value: 34 },
      { timestamp: '2', value: 33 },
      { timestamp: '3', value: 31 },
      { timestamp: '4', value: 28 },
      { timestamp: '5', value: 24 },
      { timestamp: '6', value: 23 }
    ],
    eventCount: 4,
    newLaunch: false
  }
]

const formatMoney = (value: number | null | undefined) => {
  if (!value) return '-'
  return '$' + new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(value)
}

const chartPoints = Array.from({ length: 44 }).map((_, index) => {
  const date = new Date(Date.UTC(2026, 4, 1 + index))
  return {
    time: date.toISOString().slice(0, 10),
    value: 42 + Math.sin(index / 2.2) * 8 + index * 1.18 + (index % 6) * 1.6
  }
})

function riskTone(riskLevel: TokenOverview['riskLevel']) {
  if (riskLevel === 'Likely Rug' || riskLevel === 'High Risk') return 'red'
  if (riskLevel === 'Moderate Risk') return 'orange'
  return 'green'
}

export default function Terminal() {
  const [activeTab, setActiveTab] = useState<MarketTab>('Discover')
  const [tradeSide, setTradeSide] = useState<TradeSide>('buy')
  const [amount, setAmount] = useState('0.25')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [selectedMint, setSelectedMint] = useState<string | null>(null)
  const liveStatus = useMarketStore((state) => state.liveStatus)
  const events = useMarketStore((state) => state.events)
  const pushEvent = useMarketStore((state) => state.pushEvent)
  const setLiveStatus = useMarketStore((state) => state.setLiveStatus)
  const discoveryQuery = useDiscoveryCatalog()
  const discovery = discoveryQuery.data

  useEffect(() => {
    let mounted = true
    let client: any = null
    let channel: any = null

    async function init() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      if (mounted) setUserEmail(session?.user?.email ?? null)

      const ablyKey = process.env.NEXT_PUBLIC_ABLY_KEY
      if (!ablyKey) {
        setLiveStatus('offline')
        return
      }

      try {
        const { Realtime } = await import('ably')
        client = new Realtime(ablyKey)
        channel = client.channels.get('memes:events')
        channel.subscribe((msg: any) => {
          if (mounted) pushEvent(msg.data)
        })
        setLiveStatus('live')
      } catch {
        setLiveStatus('offline')
      }
    }

    init()

    return () => {
      mounted = false
      channel?.unsubscribe()
      client?.close()
    }
  }, [pushEvent, setLiveStatus])

  const tokenUniverse = useMemo(() => {
    if (!discovery) return fallbackTokens
    const source =
      activeTab === 'New Launches' ? discovery.newLaunches :
      activeTab === 'Trending' ? discovery.fastestGrowing :
      activeTab === 'Whale Feed' ? discovery.whaleActivity :
      activeTab === 'Smart Money' ? discovery.hiddenGems :
      activeTab === 'Risk Alerts' ? discovery.highRisk :
      [...discovery.mostBought, ...discovery.fastestGrowing, ...discovery.newLaunches, ...discovery.whaleActivity]

    const unique = source.filter((token, index, list) => list.findIndex((item) => item.tokenMint === token.tokenMint) === index)
    return unique.length ? unique : fallbackTokens
  }, [activeTab, discovery])

  const selectedToken = useMemo(() => {
    return tokenUniverse.find((token) => token.tokenMint === selectedMint) ?? tokenUniverse[0] ?? fallbackTokens[0]
  }, [selectedMint, tokenUniverse])

  const liveFeed = useMemo(() => {
    const liveEvents = events.slice(0, 8).map((event, index) => {
      const signals = event.signals ?? event._memeTerminal?.signals ?? []
      return {
        id: `live-${index}`,
        title: signals[0]?.title ?? 'Live transaction',
        detail: event.signature ? `${event.signature.slice(0, 12)}...` : selectedToken.ticker,
        tone: signals.length ? 'orange' : 'blue'
      }
    })

    if (liveEvents.length) return liveEvents
    return [
      { id: 'fallback-1', title: 'Whale buy detected', detail: `${selectedToken.ticker} / ${formatMoney(selectedToken.volume24h)}`, tone: 'green' },
      { id: 'fallback-2', title: 'Risk scan complete', detail: selectedToken.riskLevel, tone: riskTone(selectedToken.riskLevel) },
      { id: 'fallback-3', title: 'Smart-money watch', detail: `${selectedToken.smartMoneyScore} tracked entries`, tone: 'blue' }
    ]
  }, [events, selectedToken])

  return (
    <div className="trading-terminal">
      <header className="trading-topbar">
        <Link href="/" className="trading-brand">
          <span>V</span>
          <strong>VYRAL</strong>
        </Link>
        <nav>
          {marketTabs.map((tab) => (
            <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>
              {tab}
            </button>
          ))}
        </nav>
        <div className="trading-top-actions">
          <button><Search size={18} /> Search</button>
          <button><Bell size={18} /></button>
          <Link href={userEmail ? '/watchlist' : '/login'}><Wallet size={18} /> {userEmail ? 'Wallet' : 'Connect'}</Link>
        </div>
      </header>

      <main className="trading-workspace">
        <aside className="token-browser">
          <div className="panel-title">
            <div>
              <span>Market discovery</span>
              <h2>{activeTab}</h2>
            </div>
            <Badge tone={liveStatus === 'live' ? 'green' : 'muted'}>{liveStatus}</Badge>
          </div>

          <div className="token-browser-search">
            <Search size={17} />
            <input placeholder="Search token, mint, wallet..." />
          </div>

          <div className="token-list">
            {tokenUniverse.map((token, index) => (
              <motion.button
                key={token.tokenMint}
                className={`token-row ${selectedToken.tokenMint === token.tokenMint ? 'active' : ''}`}
                onClick={() => setSelectedMint(token.tokenMint)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.025 }}
              >
                <img src={token.logoUrl} alt={token.ticker} />
                <div>
                  <strong>{token.ticker}</strong>
                  <span>{token.label || token.tokenMint}</span>
                </div>
                <div>
                  <strong className={(token.priceChange24h ?? 0) >= 0 ? 'gain' : 'loss'}>
                    {(token.priceChange24h ?? 0) >= 0 ? '+' : ''}{(token.priceChange24h ?? 0).toFixed(1)}%
                  </strong>
                  <span>{formatMoney(token.volume24h)}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </aside>

        <section className="chart-workbench">
          <div className="selected-token-header">
            <div className="selected-token-main">
              <img src={selectedToken.logoUrl} alt={selectedToken.ticker} />
              <div>
                <div className="token-title-line">
                  <h1>{selectedToken.ticker}</h1>
                  <span>{selectedToken.label}</span>
                  <Badge tone={riskTone(selectedToken.riskLevel)}>{selectedToken.riskLevel}</Badge>
                </div>
                <p>{selectedToken.tokenMint}</p>
              </div>
            </div>
            <div className="selected-token-actions">
              <button><Star size={17} /> Watch</button>
              <Link href={`/token/${selectedToken.tokenMint}`}><Eye size={17} /> Details</Link>
            </div>
          </div>

          <div className="market-stat-grid">
            <div><span>Market Cap</span><strong>{formatMoney(selectedToken.marketCap)}</strong></div>
            <div><span>Liquidity</span><strong>{formatMoney(selectedToken.liquidity)}</strong></div>
            <div><span>24h Volume</span><strong>{formatMoney(selectedToken.volume24h)}</strong></div>
            <div><span>Holders</span><strong>{selectedToken.holderCount ?? '-'}</strong></div>
            <div><span>Bonding Curve</span><strong>{selectedToken.bondingCurve}%</strong></div>
          </div>

          <div className="chart-panel">
            <div className="chart-toolbar">
              <div>
                <Badge tone="blue"><LineChart size={13} /> Price Chart</Badge>
                <Badge tone="muted">1m</Badge>
                <Badge tone="muted">5m</Badge>
                <Badge tone="green">1h</Badge>
                <Badge tone="muted">24h</Badge>
              </div>
              <span className={(selectedToken.priceChange24h ?? 0) >= 0 ? 'gain' : 'loss'}>
                {(selectedToken.priceChange24h ?? 0) >= 0 ? '+' : ''}{(selectedToken.priceChange24h ?? 0).toFixed(2)}%
              </span>
            </div>
            <TerminalChart points={chartPoints} />
          </div>

          <div className="live-feed-panel">
            <div className="panel-title compact">
              <div>
                <span>Live market feed</span>
                <h2>Real-time activity</h2>
              </div>
              <Waves size={18} />
            </div>
            <div className="feed-grid">
              {liveFeed.map((item) => (
                <div key={item.id} className="feed-card">
                  <Badge tone={item.tone as any}>{item.title}</Badge>
                  <strong>{item.detail}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="trade-sidebar">
          <section className="trade-card">
            <div className="trade-toggle">
              <button className={tradeSide === 'buy' ? 'active' : ''} onClick={() => setTradeSide('buy')}>Buy</button>
              <button className={tradeSide === 'sell' ? 'active' : ''} onClick={() => setTradeSide('sell')}>Sell</button>
            </div>

            <label>
              <span>Amount SOL</span>
              <input value={amount} onChange={(event) => setAmount(event.target.value)} />
            </label>

            <div className="amount-presets">
              {['0.1', '0.25', '0.5', '1'].map((preset) => (
                <button key={preset} onClick={() => setAmount(preset)}>{preset} SOL</button>
              ))}
            </div>

            <div className="trade-summary">
              <div><span>Slippage</span><strong>2.5%</strong></div>
              <div><span>Est. received</span><strong>{selectedToken.ticker}</strong></div>
              <div><span>Route</span><strong>Best available</strong></div>
            </div>

            <Button asChild className="trade-submit">
              <Link href={userEmail ? '/watchlist' : '/login'}>{userEmail ? `${tradeSide === 'buy' ? 'Buy' : 'Sell'} ${selectedToken.ticker}` : 'Connect Wallet'}</Link>
            </Button>
          </section>

          <section className="risk-card">
            <div className="panel-title compact">
              <div>
                <span>Risk engine</span>
                <h2>Token safety</h2>
              </div>
              <AlertTriangle size={18} />
            </div>
            <div className="risk-score">
              <strong>{selectedToken.riskScore}</strong>
              <span>{selectedToken.riskLevel}</span>
            </div>
            <div className="risk-checks">
              <div><ShieldCheck size={16} /><span>Owner concentration</span><strong>{selectedToken.ownerConcentration.toFixed(1)}%</strong></div>
              <div><Gauge size={16} /><span>Authority risk</span><strong>{selectedToken.authorityRisk ? 'Flagged' : 'Clear'}</strong></div>
              <div><Zap size={16} /><span>Smart money</span><strong>{selectedToken.smartMoneyScore}</strong></div>
              <div><Flame size={16} /><span>Whale activity</span><strong>{selectedToken.whaleActivity}</strong></div>
            </div>
          </section>

          <section className="quick-actions-card">
            <Link href="/alerts"><Bell size={17} /> Create alert</Link>
            <Link href="/watchlist"><Star size={17} /> Add watchlist</Link>
            <Link href="/wallet-behavior"><TrendingUp size={17} /> Wallet behavior</Link>
            <Link href="/authority-history"><Clock size={17} /> Authority history</Link>
          </section>
        </aside>
      </main>
    </div>
  )
}
