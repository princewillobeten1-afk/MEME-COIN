import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import AuthorityChart from '../../components/AuthorityChart'
import type { TokenOverview } from '../../lib/tokenMetrics'

type TokenDetailResponse = {
  overview: TokenOverview
  signals: Array<{ type: string; title: string; details: string; confidence: number }>
}

export default function TokenDetailPage() {
  const router = useRouter()
  const { mint } = router.query
  const [data, setData] = useState<TokenDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const id = Array.isArray(mint) ? mint[0] : mint
    if (!id) return
    async function fetchToken() {
      setLoading(true)
      const res = await fetch(`/api/token-detail?mint=${encodeURIComponent(String(id))}`)
      if (!res.ok) {
        const error = await res.json()
        setMessage(error.error || 'Unable to load token details')
        setLoading(false)
        return
      }
      setData(await res.json())
      setLoading(false)
    }
    fetchToken()
  }, [mint])

  const overview = data?.overview

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="eyebrow">Token details</div>
          <h1 className="hero-title">{overview?.label || overview?.tokenMint || 'Token details'}</h1>
          <p className="hero-copy">Live token intelligence, risk breakdown, whale flows, holder analytics, and signal evidence in one premium view.</p>
        </div>
        <div className="page-nav">
          <Link className="nav-pill" href="/">Home</Link>
          <Link className="nav-pill" href="/discovery">Discovery</Link>
          <Link className="nav-pill" href="/watchlist">Watchlist</Link>
        </div>
      </header>

      {loading ? (
        <div style={{ marginTop: 24, color: '#94a3b8' }}>Loading token insights…</div>
      ) : message ? (
        <div style={{ marginTop: 24, color: 'tomato' }}>{message}</div>
      ) : !overview ? (
        <div style={{ marginTop: 24, color: '#94a3b8' }}>No token details available.</div>
      ) : (
        <div style={{ marginTop: 24, display: 'grid', gap: 24 }}>
          <section className="content-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              <img src={overview.logoUrl} alt={overview.ticker} width={72} height={72} style={{ borderRadius: 18, background: '#111827' }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ color: '#7a8cb0', fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.18em' }}>{overview.chain}</div>
                <h2 style={{ margin: '8px 0 6px' }}>{overview.label || overview.tokenMint}</h2>
                <div style={{ color: '#91a4c1' }}>{overview.ticker} · {overview.tokenMint}</div>
              </div>
              <span className="status-pill" style={{ marginLeft: 'auto', background: overview.riskLevel === 'Safe' ? 'rgba(34,197,94,0.14)' : overview.riskLevel === 'Moderate Risk' ? 'rgba(245,158,11,0.14)' : overview.riskLevel === 'High Risk' ? 'rgba(239,68,68,0.14)' : 'rgba(185,28,28,0.14)', color: overview.riskLevel === 'Safe' ? '#22c55e' : overview.riskLevel === 'Moderate Risk' ? '#f59e0b' : overview.riskLevel === 'High Risk' ? '#ef4444' : '#b91c1c' }}>{overview.riskLevel}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, marginTop: 24 }}>
              <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ color: '#7a8cb0', marginBottom: 8 }}>24h Volume</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>${overview.volume24h.toLocaleString()}</div>
              </div>
              <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ color: '#7a8cb0', marginBottom: 8 }}>Owner concentration</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{overview.ownerConcentration.toFixed(1)}%</div>
              </div>
              <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ color: '#7a8cb0', marginBottom: 8 }}>Signal count</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{overview.signalCount}</div>
              </div>
              <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ color: '#7a8cb0', marginBottom: 8 }}>Whale moves</div>
                <div style={{ fontSize: 26, fontWeight: 700 }}>{overview.whaleActivity}</div>
              </div>
            </div>
          </section>

          <section className="content-grid">
            <article className="content-card">
              <h3 className="section-title">Risk breakdown</h3>
              <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ color: '#7a8cb0' }}>Risk score</div>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>{overview.riskScore}</div>
                </div>
                <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ color: '#7a8cb0' }}>Smart money score</div>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>{overview.smartMoneyScore}</div>
                </div>
                <div style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ color: '#7a8cb0' }}>Dev wallet risk</div>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>{overview.devWalletRisk ? 'Yes' : 'No'}</div>
                </div>
              </div>
            </article>

            <article className="content-card">
              <h3 className="section-title">Holder analytics</h3>
              <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Estimated holders</span>
                  <strong>{overview.holderCount ?? 'n/a'}</strong>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Token age</span>
                  <strong>{overview.tokenAgeDays} days</strong>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Bonding curve</span>
                  <strong>{overview.bondingCurve}%</strong>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Social score</span>
                  <strong>{overview.socialScore}</strong>
                </div>
              </div>
            </article>
          </section>

          <section className="content-grid">
            <article className="content-card">
              <h3 className="section-title">Whale & smart money timeline</h3>
              <div style={{ marginTop: 18 }}>
                <AuthorityChart title="Owner concentration trend" data={overview.sparkline} />
              </div>
              <div style={{ display: 'grid', gap: 12, marginTop: 18, color: '#94a3b8', fontSize: 13 }}>
                <div>Latest signal: {overview.latestSignal ?? 'None'}</div>
                <div>{overview.authorityRisk ? 'Authority risk flagged' : 'No recent authority risk'}</div>
                <div>{overview.verified ? 'Verified momentum profile' : 'Watch for possible manipulation'}</div>
              </div>
            </article>

            <article className="content-card">
              <h3 className="section-title">Signal details</h3>
              {data?.signals.length ? (
                <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                  {data.signals.map((signal) => (
                    <div key={signal.title} style={{ padding: 18, borderRadius: 20, background: 'rgba(255,255,255,0.03)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                        <strong>{signal.title}</strong>
                        <span style={{ color: '#7a8cb0' }}>{signal.confidence.toFixed(2)}</span>
                      </div>
                      <div style={{ marginTop: 10, color: '#94a3b8' }}>{signal.details}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: '#94a3b8', marginTop: 18 }}>No active signals recorded for this token.</div>
              )}
            </article>
          </section>

          <section className="content-grid">
            <article className="content-card">
              <h3 className="section-title">Wallet distribution</h3>
              <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0' }}>Top wallet concentration</span>
                  <div style={{ width: '100%', height: 12, borderRadius: 999, overflow: 'hidden', background: 'rgba(255,255,255,0.08)' }}>
                    <div style={{ width: `${Math.min(100, overview.ownerConcentration)}%`, height: '100%', background: 'linear-gradient(90deg, #7dd3fc, #818cf8)' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0' }}>Dev wallet risk</span>
                  <strong>{overview.devWalletRisk ? 'Confirmed' : 'Not detected'}</strong>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0' }}>Freeze / mint authority</span>
                  <strong>{overview.authorityRisk ? 'Potentially risky' : 'No authority concerns'}</strong>
                </div>
              </div>
            </article>

            <article className="content-card">
              <h3 className="section-title">Community sentiment</h3>
              <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0' }}>Social momentum</span>
                  <strong>{overview.socialScore}/100</strong>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0' }}>Trending signal</span>
                  <strong>{overview.whaleActivity > 2 ? 'High whale activity' : 'Moderate market attention'}</strong>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ color: '#7a8cb0' }}>Watchlist</span>
                  <strong>{overview.smartMoneyScore > 2 ? 'Smart money interest' : 'Quiet'}</strong>
                </div>
              </div>
            </article>
          </section>
        </div>
      )}
    </div>
  )
}
