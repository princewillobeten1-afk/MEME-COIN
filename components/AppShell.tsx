import Link from 'next/link'
import { useRouter } from 'next/router'
import { ReactNode } from 'react'

type AppShellProps = {
  eyebrow?: string
  title: string
  description?: string
  children: ReactNode
  action?: ReactNode
}

const navItems = [
  { label: 'Terminal', href: '/terminal', marker: '01' },
  { label: 'Discovery', href: '/discovery', marker: '02' },
  { label: 'Watchlist', href: '/watchlist', marker: '03' },
  { label: 'Alerts', href: '/alerts', marker: '04' },
  { label: 'Radar', href: '/market-radar', marker: '05' },
  { label: 'Wallets', href: '/wallet-behavior', marker: '06' }
]

export default function AppShell({ eyebrow = 'VYRAL terminal', title, description, children, action }: AppShellProps) {
  const router = useRouter()

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link href="/discovery" className="app-brand">
          <span className="app-brand-mark">V</span>
          <span>
            <span className="app-brand-kicker">Moonlab</span>
            <strong>VYRAL</strong>
          </span>
        </Link>

        <nav className="app-nav">
          {navItems.map((item) => {
            const isActive = router.pathname === item.href || router.pathname.startsWith(`${item.href}/`)
            return (
              <Link key={item.href} href={item.href} className={`app-nav-link ${isActive ? 'active' : ''}`}>
                <span>{item.marker}</span>
                <strong>{item.label}</strong>
              </Link>
            )
          })}
        </nav>

        <div className="app-sidebar-panel">
          <span>Edge queue</span>
          <strong>Live risk, whale flow, and launch momentum in one workspace.</strong>
          <div className="app-signal-stack">
            <small>Realtime</small>
            <small>Risk Engine</small>
            <small>Wallet Flow</small>
          </div>
        </div>
      </aside>

      <main className="app-main">
        <div className="app-top-strip">
          <div className="app-status-pill">
            <span className="status-dot" />
            Market engine online
          </div>
          <div className="app-command-bar">Search tokens, wallets, signals...</div>
          <Link href="/login" className="app-user-chip">Account</Link>
        </div>

        <header className="app-page-header">
          <div>
            <p className="app-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            {description ? <p>{description}</p> : null}
          </div>
          {action ? <div className="app-header-action">{action}</div> : null}
        </header>

        {children}
      </main>
    </div>
  )
}
