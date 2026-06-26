import Link from 'next/link'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import AuthorityChart from '../components/AuthorityChart'
import { supabaseBrowser } from '../lib/supabaseClient'

type WalletBehaviorMetric = {
  tokenMint: string
  label: string | null
  tokenAgeDays: number
  transferCount: number
  volume24h: number
  whaleTransfers: number
  smartMoneySignals: number
  ownerConcentration: number
  authorityRisk: boolean
  chartData: Array<{ timestamp: string; value: number }>
}

export default function WalletBehaviorPage() {
  const [metrics, setMetrics] = useState<WalletBehaviorMetric[]>([])
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      setUserEmail(session?.user?.email ?? null)
      if (!session?.user) return
      await loadWalletBehavior(session.user.id)
    }
    init()
  }, [])

  async function loadWalletBehavior(userId: string) {
    const response = await fetch(`/api/wallet-behavior?userId=${encodeURIComponent(userId)}`)
    if (!response.ok) {
      const error = await response.json()
      setMessage(error.error ?? 'Failed to load wallet behavior metrics')
      return
    }

    const data = await response.json()
    setMetrics(data)
  }

  const whaleTransfers = metrics.reduce((sum, item) => sum + item.whaleTransfers, 0)
  const smartSignals = metrics.reduce((sum, item) => sum + item.smartMoneySignals, 0)

  return (
    <AppShell
      eyebrow="Wallet behavior"
      title="Smart money flow"
      description="Analyze age, transfer count, whale activity, and authority risk across the tokens you are tracking."
      action={<Link className="secondary-button" href="/authority-history">Authority history</Link>}
    >
      {message ? <div className="status-message">{message}</div> : null}

      {!userEmail ? (
        <div className="empty-panel">Please sign in to view wallet behavior metrics.</div>
      ) : metrics.length === 0 ? (
        <div className="empty-panel">No watchlist tokens or events found yet.</div>
      ) : (
        <>
          <section className="app-grid metrics">
            <div className="metric-card">
              <span className="metric-label">Whale transfers</span>
              <div className="metric-value">{whaleTransfers}</div>
              <p className="metric-subtext">Large movement signals</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Smart signals</span>
              <div className="metric-value">{smartSignals}</div>
              <p className="metric-subtext">Accumulation and exit cues</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Tracked tokens</span>
              <div className="metric-value">{metrics.length}</div>
              <p className="metric-subtext">Watchlist coverage</p>
            </div>
          </section>

          <section className="app-grid">
            {metrics.map((item) => (
              <article key={item.tokenMint} className="app-card">
                <div className="data-row">
                  <div>
                    <h3>{item.label || item.tokenMint}</h3>
                    <p>Token age: {item.tokenAgeDays} days</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="metric-label">Smart money signals</span>
                    <div className="metric-value">{item.smartMoneySignals}</div>
                  </div>
                </div>

                <div className="app-grid metrics" style={{ marginTop: 16 }}>
                  <div className="metric-card"><span className="metric-label">Transfers</span><div className="metric-value">{item.transferCount}</div></div>
                  <div className="metric-card"><span className="metric-label">24h volume</span><div className="metric-value">${item.volume24h.toLocaleString()}</div></div>
                  <div className="metric-card"><span className="metric-label">Owner concentration</span><div className="metric-value">{item.ownerConcentration.toFixed(1)}%</div></div>
                  <div className="metric-card"><span className="metric-label">Whale transfers</span><div className="metric-value">{item.whaleTransfers}</div></div>
                </div>

                <div style={{ marginTop: 18 }}>
                  <AuthorityChart title="Owner concentration history" data={item.chartData} />
                </div>
                {item.authorityRisk ? <div className="risk-note" style={{ marginTop: 16 }}>Owner authority risk detected.</div> : null}
              </article>
            ))}
          </section>
        </>
      )}
    </AppShell>
  )
}
