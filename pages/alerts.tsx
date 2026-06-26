import Link from 'next/link'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { supabaseBrowser } from '../lib/supabaseClient'

type AlertRow = {
  id: string
  name: string
  condition: {
    type: 'signal' | 'whale_transfer' | 'owner_authority' | 'volume' | 'owner_concentration'
    tokenMint?: string
    signalType?: string
    minConfidence?: number
    minVolume24h?: number
    maxOwnerConcentration?: number
  }
  is_active: boolean
}

type ConditionType = 'signal' | 'whale_transfer' | 'owner_authority' | 'volume' | 'owner_concentration'

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRow[]>([])
  const [name, setName] = useState('')
  const [type, setType] = useState<ConditionType>('signal')
  const [signalType, setSignalType] = useState('liquidity-pull')
  const [minConfidence, setMinConfidence] = useState(0.7)
  const [tokenMint, setTokenMint] = useState('')
  const [minVolume24h, setMinVolume24h] = useState(1000000)
  const [maxOwnerConcentration, setMaxOwnerConcentration] = useState(80)
  const [message, setMessage] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const {
        data: { session }
      } = await supabaseBrowser.auth.getSession()
      setUserEmail(session?.user?.email ?? null)
      if (session?.user) await fetchAlerts()
    }
    load()
  }, [])

  const fetchAlerts = async () => {
    const { data, error } = await supabaseBrowser.from('alerts').select('*').order('created_at', { ascending: false })
    if (error) {
      setMessage(error.message || 'Unable to load alerts. Make sure the alert schema is initialized.')
      return
    }
    setAlerts((data as AlertRow[] | null) ?? [])
  }

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault()
    setMessage(null)
    const condition = {
      type,
      tokenMint: tokenMint || undefined,
      signalType: type === 'signal' ? signalType : undefined,
      minConfidence: type === 'signal' ? minConfidence : undefined,
      minVolume24h: type === 'volume' ? minVolume24h : undefined,
      maxOwnerConcentration: type === 'owner_concentration' ? maxOwnerConcentration : undefined
    }

    const { error } = await supabaseBrowser.from('alerts').insert([{ name, condition, is_active: true }])
    if (error) {
      setMessage(error.message)
      return
    }

    setName('')
    setTokenMint('')
    setMessage('Alert saved.')
    fetchAlerts()
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabaseBrowser.from('alerts').delete().eq('id', id)
    if (error) {
      setMessage(error.message)
      return
    }
    fetchAlerts()
  }

  const handleToggle = async (alert: AlertRow) => {
    const { error } = await supabaseBrowser.from('alerts').update({ is_active: !alert.is_active }).eq('id', alert.id)
    if (error) {
      setMessage(error.message)
      return
    }
    fetchAlerts()
  }

  return (
    <AppShell
      eyebrow="Signal automation"
      title="Alerts"
      description="Create focused triggers for rug signals, whale movement, volume spikes, and owner concentration before the crowd reacts."
      action={<Link className="secondary-button" href="/market-radar">Market radar</Link>}
    >
      {!userEmail ? (
        <div className="empty-panel">Please sign in to manage alert rules.</div>
      ) : (
        <section className="app-grid two">
          <article className="app-card">
            <form className="app-form" onSubmit={handleSave}>
              <label className="field">
                <span className="field-label">Alert name</span>
                <input className="field-input" value={name} onChange={(event) => setName(event.target.value)} required />
              </label>

              <label className="field">
                <span className="field-label">Condition type</span>
                <select className="field-select" value={type} onChange={(event) => setType(event.target.value as ConditionType)}>
                  <option value="signal">Rug signal</option>
                  <option value="whale_transfer">Whale transfer</option>
                  <option value="owner_authority">Owner authority risk</option>
                  <option value="volume">Volume threshold</option>
                  <option value="owner_concentration">Owner concentration</option>
                </select>
              </label>

              <label className="field">
                <span className="field-label">Token mint</span>
                <input className="field-input" value={tokenMint} onChange={(event) => setTokenMint(event.target.value)} placeholder="Optional mint address" />
              </label>

              {type === 'signal' ? (
                <>
                  <label className="field">
                    <span className="field-label">Signal type</span>
                    <select className="field-select" value={signalType} onChange={(event) => setSignalType(event.target.value)}>
                      <option value="liquidity-pull">Liquidity pull</option>
                      <option value="large-sell">Large sell</option>
                      <option value="whale-transfer">Whale transfer</option>
                      <option value="owner-authority-change">Owner authority change</option>
                      <option value="mint-owner-concentration">Mint owner concentration</option>
                    </select>
                  </label>
                  <label className="field">
                    <span className="field-label">Minimum confidence</span>
                    <input className="field-input" type="number" min="0" max="1" step="0.1" value={minConfidence} onChange={(event) => setMinConfidence(parseFloat(event.target.value))} />
                  </label>
                </>
              ) : null}

              {type === 'volume' ? (
                <label className="field">
                  <span className="field-label">Minimum 24h volume</span>
                  <input className="field-input" type="number" min="0" value={minVolume24h} onChange={(event) => setMinVolume24h(parseInt(event.target.value, 10))} />
                </label>
              ) : null}

              {type === 'owner_concentration' ? (
                <label className="field">
                  <span className="field-label">Maximum owner concentration</span>
                  <input className="field-input" type="number" min="0" max="100" value={maxOwnerConcentration} onChange={(event) => setMaxOwnerConcentration(parseInt(event.target.value, 10))} />
                </label>
              ) : null}

              <button className="primary-button" type="submit">Save alert</button>
              {message ? <div className="status-message">{message}</div> : null}
            </form>
          </article>

          <article className="app-card">
            <div className="app-grid metrics">
              <div className="metric-card">
                <span className="metric-label">Active alerts</span>
                <div className="metric-value">{alerts.filter((alert) => alert.is_active).length}</div>
                <p className="metric-subtext">Currently watching live flow</p>
              </div>
              <div className="metric-card">
                <span className="metric-label">Saved rules</span>
                <div className="metric-value">{alerts.length}</div>
                <p className="metric-subtext">Signal automations</p>
              </div>
            </div>

            <div className="data-list" style={{ marginTop: 18 }}>
              {alerts.length === 0 ? (
                <div className="empty-panel">No alerts yet. Create one to begin monitoring live risk conditions.</div>
              ) : (
                alerts.map((alert) => (
                  <div key={alert.id} className="data-row">
                    <div>
                      <h3>{alert.name}</h3>
                      <p>{JSON.stringify(alert.condition)}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <button className="secondary-button" onClick={() => handleToggle(alert)}>{alert.is_active ? 'Disable' : 'Enable'}</button>
                      <button className="danger-button" onClick={() => handleDelete(alert.id)}>Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>
        </section>
      )}
    </AppShell>
  )
}
