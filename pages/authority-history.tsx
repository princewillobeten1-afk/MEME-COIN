import Link from 'next/link'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { MultiLineAuthorityChart } from '../components/MultiLineAuthorityChart'
import { supabaseBrowser } from '../lib/supabaseClient'

type TokenHistory = {
  tokenMint: string
  history: { day: string; value: number }[]
}

type Response = {
  tokens: TokenHistory[]
  days: string[]
}

export default function AuthorityHistoryPage() {
  const [data, setData] = useState<Response | null>(null)
  const [loading, setLoading] = useState(true)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      setUserEmail(session?.user?.email ?? null)
      if (!session?.user?.id) {
        setLoading(false)
        return
      }

      const response = await fetch(`/api/authority-history?userId=${session.user.id}`)
      const payload = await response.json()
      setData(payload)
      setLoading(false)
    }
    load()
  }, [])

  const totalEvents = data?.tokens.reduce((sum, token) => sum + token.history.reduce((inner, item) => inner + item.value, 0), 0) ?? 0

  return (
    <AppShell
      eyebrow="Authority history"
      title="Ownership risk timeline"
      description="Track authority changes and drain-style signals over time so suspicious token control patterns are easier to spot."
      action={<Link className="secondary-button" href="/wallet-behavior">Wallet behavior</Link>}
    >
      {loading ? (
        <div className="empty-panel">Loading authority history...</div>
      ) : !userEmail ? (
        <div className="empty-panel">Please sign in to see your authority history.</div>
      ) : data?.tokens.length ? (
        <>
          <section className="app-grid metrics">
            <div className="metric-card">
              <span className="metric-label">Tracked tokens</span>
              <div className="metric-value">{data.tokens.length}</div>
              <p className="metric-subtext">Watchlist coverage</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Authority events</span>
              <div className="metric-value">{totalEvents}</div>
              <p className="metric-subtext">Past 30 day signal count</p>
            </div>
          </section>

          <section className="app-card">
            <h2 style={{ marginTop: 0 }}>Authority risk trends</h2>
            <p className="metric-subtext">Each line is a watched token mint showing owner authority and drain signal counts over the past 30 days.</p>
            <MultiLineAuthorityChart
              series={data.tokens.map((token) => ({
                label: token.tokenMint,
                color: '',
                data: token.history
              }))}
            />
          </section>

          <section className="app-card">
            <div className="data-list">
              {data.tokens.map((token) => (
                <div key={token.tokenMint} className="data-row">
                  <div>
                    <h3>{token.tokenMint}</h3>
                    <p>Total authority events: {token.history.reduce((sum, item) => sum + item.value, 0)}</p>
                  </div>
                  <Link className="secondary-button" href={`/token/${token.tokenMint}`}>Open token</Link>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="empty-panel">No authority signal history found for your watchlist. Add tokens and wait for data ingestion.</div>
      )}
    </AppShell>
  )
}
