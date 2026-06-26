import Link from 'next/link'

const navLinks = [
  { label: 'Terminal', href: '/terminal' },
  { label: 'Discovery', href: '/terminal' },
  { label: 'Watchlist', href: '/watchlist' },
  { label: 'Alerts', href: '/alerts' }
]

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#08080C]/80 backdrop-blur-2xl shadow-panel">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-[0_0_30px_rgba(157,78,221,0.16)]">
            <span className="text-lg font-black tracking-[0.35em] text-[#00E5FF]">V</span>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">MOONLAB</p>
            <h1 className="text-lg font-semibold text-white">VYRAL</h1>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a key={link.label} href={link.href} className="text-sm font-medium text-slate-300 transition hover:text-electricBlue">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/terminal" className="rounded-full border border-[#9D4EDD]/20 bg-[#0D0E15]/90 px-5 py-3 text-sm font-semibold uppercase tracking-[0.24em] text-white shadow-purpleGlow transition duration-300 hover:border-[#00E5FF]/40 hover:shadow-[0_0_25px_rgba(0,229,255,0.6)]">
            Sign In
          </Link>
        </div>
      </div>
    </header>
  )
}
