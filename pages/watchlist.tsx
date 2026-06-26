import Link from 'next/link'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { supabaseBrowser } from '../lib/supabaseClient'

type WatchlistItem = {
  id: string
  token_mint: string
  label: string | null
  created_at: string
}

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([])
  const [tokenMint, setTokenMint] = useState('')
  const [label, setLabel] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    async function loadSession() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      const user = session?.user
      if (!user) return
      setUserId(user.id)
      await refreshWatchlist(user.id)
    }

    loadSession()

    const { data: listener } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      setUserId(user?.id ?? null)
      if (user) refreshWatchlist(user.id)
      else setItems([])
    })

    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  const refreshWatchlist = async (user_id: string) => {
    const { data, error } = await supabaseBrowser
      .from('watchlists')
      .select('*')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
      return
    }
    setItems((data as WatchlistItem[] | null) ?? [])
  }

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!userId) {
      setMessage('Please sign in first.')
      return
    }

    setLoading(true)
    const { error } = await supabaseBrowser.from('watchlists').insert([
      {
        user_id: userId,
        token_mint: tokenMint.trim(),
        label: label.trim() || null
      }
    ])
    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setTokenMint('')
    setLabel('')
    setMessage('Watchlist item added.')
    refreshWatchlist(userId)
  }

  const handleRemove = async (id: string) => {
    if (!userId) return
    const { error } = await supabaseBrowser.from('watchlists').delete().match({ id, user_id: userId })
    if (error) {
      setMessage(error.message)
      return
    }
    refreshWatchlist(userId)
  }

  return (
    <AppShell
      eyebrow="Personal radar"
      title="Watchlist"
      description="Pin the token mints you care about and let the terminal focus risk, wallet, and market analytics around them."
      action={<Link className="secondary-button" href="/login">Account</Link>}
    >
      <section className="app-grid two">
        <article className="app-card">
          <form className="app-form" onSubmit={handleAdd}>
            <label className="field">
              <span className="field-label">Token mint address</span>
              <input
                className="field-input"
                value={tokenMint}
                onChange={(event) => setTokenMint(event.target.value)}
                placeholder="Enter token mint"
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Label</span>
              <input
                className="field-input"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Optional token name"
              />
            </label>
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Add token'}
            </button>
            {message ? <div className="status-message">{message}</div> : null}
          </form>
        </article>

        <article className="app-card">
          <div className="app-grid metrics">
            <div className="metric-card">
              <span className="metric-label">Tracked tokens</span>
              <div className="metric-value">{items.length}</div>
              <p className="metric-subtext">Active watchlist targets</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Status</span>
              <div className="metric-value">{userId ? 'Synced' : 'Locked'}</div>
              <p className="metric-subtext">{userId ? 'Saved in Supabase' : 'Sign in to save tokens'}</p>
            </div>
          </div>

          <div className="data-list" style={{ marginTop: 18 }}>
            {!userId ? (
              <div className="empty-panel">Please sign in to manage your watchlist.</div>
            ) : items.length === 0 ? (
              <div className="empty-panel">No watchlist items yet. Add a mint to begin tracking flow.</div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="data-row">
                  <div>
                    <h3>{item.label ?? item.token_mint}</h3>
                    <p>{item.token_mint}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <Link className="secondary-button" href={`/token/${item.token_mint}`}>Open</Link>
                    <button className="danger-button" onClick={() => handleRemove(item.id)}>Remove</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>
    </AppShell>
  )
}
