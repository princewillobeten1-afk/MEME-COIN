import Link from 'next/link'

type SidebarItem = {
  label: string
  href: string
  icon: string
  active?: boolean
}

const navItems: SidebarItem[] = [
  { label: 'Discover', href: '/discovery', icon: 'M12 2a10 10 0 100 20 10 10 0 000-20z' },
  { label: 'Watchlist', href: '/watchlist', icon: 'M6 5h12l2 3v11a2 2 0 01-2 2H6a2 2 0 01-2-2V8l2-3z' },
  { label: 'Wallet Tracker', href: '/wallet-behavior', icon: 'M4 7h16v4H4V7zm0 6h16v5H4v-5z' },
  { label: 'Twitter Monitor', href: '/market-radar', icon: 'M5 8c3 0 5-2 5-2s2 2 5 2c0 5-5 10-5 10S5 13 5 8z' },
  { label: 'New Pairs', href: '/discovery', icon: 'M8 7l4-4 4 4m-4-4v14' },
  { label: 'Perpetuals', href: '#', icon: 'M6 8a6 6 0 1112 0 6 6 0 01-12 0z' },
  { label: 'Portfolio', href: '/terminal', icon: 'M5 11h14v6H5v-6zm0-4h9v2H5V7z' },
  { label: 'Rewards', href: '/alerts', icon: 'M12 5v14m7-7H5' },
  { label: 'Alerts', href: '/alerts', icon: 'M12 4a8 8 0 00-8 8v4h16v-4a8 8 0 00-8-8z' }
]

export default function DiscoverySidebar() {
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-6 space-y-5 rounded-[2rem] border border-white/10 bg-[#070B13]/95 p-4 shadow-panel backdrop-blur-xl">
        <div className="rounded-[1.75rem] border border-white/10 bg-[#0D1120]/90 p-4 text-sm text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <p className="text-[10px] uppercase tracking-[0.32em] text-slate-500">Navigation</p>
          <h2 className="mt-3 text-lg font-semibold text-white">Alpha control</h2>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = item.href === '/discovery'
            return (
              <Link key={item.label} href={item.href} className={`group flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#0C1C2A]/95 text-white ring-1 ring-[#00E5FF]/15 shadow-[0_0_25px_rgba(0,255,222,0.12)]'
                  : 'border border-white/5 bg-white/3 text-slate-300 hover:bg-[#09111B]/95 hover:text-white hover:shadow-[0_0_20px_rgba(0,255,222,0.1)]'
              }`}>
                <span className={`grid h-11 w-11 place-items-center rounded-2xl border ${
                  isActive ? 'border-[#00E5FF]/20 bg-[#0F172A]/90 text-[#00E5FF]' : 'border-white/10 bg-[#0B1220]/80 text-[#7DD3FC]'
                }`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d={item.icon} />
                  </svg>
                </span>
                <span className="flex-1 text-left leading-tight">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="rounded-3xl border border-white/10 bg-[#08101D]/90 p-4 text-sm text-slate-300">
          <p className="uppercase tracking-[0.28em] text-slate-500">Quick scan</p>
          <p className="mt-3 text-sm leading-6 text-slate-400">Pin the section you want active and keep the feed synced.</p>
        </div>
      </div>
    </aside>
  )
}
