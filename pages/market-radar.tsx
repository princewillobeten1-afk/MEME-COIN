import Link from 'next/link'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { supabaseBrowser } from '../lib/supabaseClient'

type RadarMetrics = {
  tokenMint: string
  volume24h: number
  ownerConcentration: number
  ownerAuthorityRisk?: boolean
  signalCount: number
  lastSignal: string | null
}

export default function MarketRadarPage() {
  const [metrics, setMetrics] = useState<RadarMetrics[]>([])
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      setUserEmail(session?.user?.email ?? null)
      if (!session?.user) return
      await loadMarketRadar(session.user.id)
    }

    init()
  }, [])

  async function loadMarketRadar(userId: string) {
    const response = await fetch(`/api/market-radar?userId=${encodeURIComponent(userId)}`)
    if (!response.ok) {
      const error = await response.json()
      setMessage(error.error ?? 'Unable to load market radar metrics')
      return
    }

    const data = await response.json()
    setMetrics(data)
  }

  const totalVolume = metrics.reduce((sum, item) => sum + item.volume24h, 0)
  const riskCount = metrics.filter((item) => item.ownerAuthorityRisk).length
  const signalCount = metrics.reduce((sum, item) => sum + item.signalCount, 0)

  return (
    <AppShell
      eyebrow="Market radar"
      title="Watchlist intelligence"
      description="A focused scanner for volume, owner concentration, authority risk, and recent signals across your saved tokens."
      action={<Link className="secondary-button" href="/watchlist">Manage watchlist</Link>}
    >
      {message ? <div className="status-message">{message}</div> : null}

      {!userEmail ? (
        <div className="empty-panel">Please sign in to view your market radar.</div>
      ) : (
        <>
          <section className="app-grid metrics">
            <div className="metric-card">
              <span className="metric-label">Tracked volume</span>
              <div className="metric-value">${totalVolume.toLocaleString()}</div>
              <p className="metric-subtext">Combined 24h flow</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Risk flags</span>
              <div className="metric-value">{riskCount}</div>
              <p className="metric-subtext">Authority concerns</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Signals</span>
              <div className="metric-value">{signalCount}</div>
              <p className="metric-subtext">Recent watchlist alerts</p>
            </div>
          </section>

          <section className="app-card">
            <div className="data-list">
              {metrics.length === 0 ? (
                <div className="empty-panel">Your watchlist is empty or market data has not arrived yet.</div>
              ) : (
                metrics.map((item) => (
                  <div key={item.tokenMint} className="data-row">
                    <div>
                      <h3>{item.tokenMint}</h3>
                      <p>Owner concentration: {item.ownerConcentration.toFixed(1)}%</p>
                      <p>{item.lastSignal ? `Last signal: ${item.lastSignal}` : 'No recent signals.'}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="metric-label">24h Volume</span>
                      <div className="metric-value">${item.volume24h.toLocaleString()}</div>
                      {item.ownerAuthorityRisk ? <div className="risk-note">Authority risk detected</div> : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </AppShell>
  )
}
