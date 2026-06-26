import Link from 'next/link'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { supabaseBrowser } from '../lib/supabaseClient'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadSession() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      setUserEmail(session?.user?.email ?? null)
    }
    loadSession()

    const { data: listener } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null)
    })

    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    const { error } = await supabaseBrowser.auth.signInWithOtp({ email })
    setLoading(false)
    setMessage(error ? error.message : 'Check your email for a login link.')
  }

  const handleSignOut = async () => {
    await supabaseBrowser.auth.signOut()
    setUserEmail(null)
    setMessage('Signed out.')
  }

  return (
    <AppShell
      eyebrow="Account access"
      title="Command center login"
      description="Sign in to save watchlists, manage alerts, and keep your trading workspace synced across sessions."
      action={<Link className="secondary-button" href="/discovery">Back to discovery</Link>}
    >
      <section className="app-grid two">
        <article className="app-card">
          <span className="metric-label">Session</span>
          <div className="metric-value">{userEmail ? 'Active' : 'Signed out'}</div>
          <p className="metric-subtext">
            {userEmail ? `Signed in as ${userEmail}` : 'Use email magic link authentication to enter the terminal.'}
          </p>
          {userEmail ? (
            <div style={{ marginTop: 18, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="danger-button" onClick={handleSignOut}>Sign out</button>
              <Link className="secondary-button" href="/watchlist">Open watchlist</Link>
            </div>
          ) : null}
        </article>

        <article className="app-card">
          {!userEmail ? (
            <form className="app-form" onSubmit={handleLogin}>
              <label className="field">
                <span className="field-label">Email address</span>
                <input
                  className="field-input"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>
              <button className="primary-button" type="submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send login link'}
              </button>
            </form>
          ) : (
            <div className="empty-panel">
              You are ready to build a saved watchlist and custom alert stack.
            </div>
          )}
          {message ? <div className="status-message" style={{ marginTop: 16 }}>{message}</div> : null}
        </article>
      </section>
    </AppShell>
  )
}
