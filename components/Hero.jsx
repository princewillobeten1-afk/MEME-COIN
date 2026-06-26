import Link from 'next/link'

const floatingCards = [
  { ticker: 'DOGE', label: 'Dogecoin', change: '+320.4%' },
  { ticker: 'PEPE', label: 'Pepe', change: '+512.0%' },
  { ticker: 'BONK', label: 'Bonk', change: '+78.9%' }
]

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-6 py-16 sm:px-10 lg:px-12">
      <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,_rgba(0,229,255,0.14),_transparent_34%),linear-gradient(180deg,_rgba(157,78,221,0.08),_transparent_85%)] blur-3xl" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-6">
          <p className="inline-flex rounded-full bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.4em] text-[#9D4EDD] shadow-[0_0_30px_rgba(157,78,221,0.12)]">
            Live memecoin intelligence
          </p>
          <h2 className="text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl font-display">
            Trade Memes <span className="bg-gradient-to-r from-[#00FF66] via-[#9D4EDD] to-[#00E5FF] bg-clip-text text-transparent">Before They Moon</span>
          </h2>
          <p className="max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Discover fast-moving Solana memecoins in real time with whale flow, rug-risk signals, watchlists, and pro-level scanning built for alpha hunters.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/terminal" className="inline-flex items-center justify-center rounded-full bg-[#00FF66]/10 px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#00FF66] shadow-[0_0_25px_rgba(0,255,102,0.18)] transition hover:bg-[#00FF66]/20">
              Sign In
            </Link>
            <Link href="/terminal" className="inline-flex items-center justify-center rounded-full border border-[#9D4EDD]/40 bg-transparent px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_30px_rgba(157,78,221,0.12)] transition hover:border-[#00E5FF]/60 hover:text-electricBlue">
              Enter Terminal
            </Link>
          </div>
        </div>

        <div className="relative flex w-full max-w-xl items-center justify-center">
          <div className="absolute inset-0 rounded-[3rem] bg-[#0A0C14] bg-gradient-to-br from-[#090A0F]/80 via-[#10131F]/80 to-[#0A0C14]/70 shadow-panel ring-1 ring-white/10" />
          <div className="relative grid w-full gap-5 p-6 sm:p-8">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-[0_25px_70px_rgba(0,0,0,0.25)] backdrop-blur-md">
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span className="font-semibold text-white">Market Pulse</span>
                <span className="rounded-full bg-[#00FF66]/10 px-3 py-1 text-[#00FF66]">LIVE</span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {floatingCards.map((card) => (
                  <div key={card.ticker} className="rounded-3xl bg-[#11151F]/90 p-4 text-white ring-1 ring-white/10">
                    <div className="flex items-center justify-between text-sm uppercase tracking-[0.2em] text-slate-400">
                      <span>{card.ticker}</span>
                      <span className="text-[#00FF66]">{card.change}</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-300">{card.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#05060A]/95 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.15)]">
              <div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-[#00E5FF]/10 blur-3xl" />
              <div className="absolute -right-12 bottom-8 h-40 w-40 rounded-full bg-[#9D4EDD]/10 blur-3xl" />
              <div className="flex items-center justify-between gap-4 text-white">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Alpha Watchlist</p>
                  <h3 className="mt-3 text-2xl font-semibold">Meme Radar</h3>
                </div>
                <div className="rounded-2xl border border-[#00FF66]/20 bg-[#0A0C12]/80 px-3 py-2 text-xs uppercase text-[#00FF66]">Hype</div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {['DEX Volume', 'Sentiment', 'Whale Score'].map((label, index) => (
                  <div key={label} className="rounded-3xl bg-[#11131D]/95 p-4 text-sm text-slate-300">
                    <p className="font-semibold text-white">{label}</p>
                    <p className="mt-3 text-xs text-slate-400">{86 + index * 4}% strength</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-12 top-1/2 h-80 w-80 rounded-full bg-[#00FF66]/5 blur-3xl" />
        </div>
      </div>
    </section>
  )
}
