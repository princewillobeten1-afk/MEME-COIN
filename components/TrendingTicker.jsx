import { useState } from 'react'

const trendingCoins = [
  { ticker: 'DOGE', label: 'Dogecoin', change: 420.2, marketCap: '$26.4B', volume: '$3.8B' },
  { ticker: 'PEPE', label: 'Pepe', change: 812.5, marketCap: '$1.2B', volume: '$810M' },
  { ticker: 'SHIB', label: 'Shiba Inu', change: 184.9, marketCap: '$7.8B', volume: '$1.6B' },
  { ticker: 'BONK', label: 'Bonk', change: 298.1, marketCap: '$320M', volume: '$220M' }
]

const sparkPaths = [
  'M2 18 L8 11 L14 17 L20 8 L26 12 L32 6',
  'M2 20 L8 13 L14 16 L20 10 L26 14 L32 9',
  'M2 16 L8 10 L14 12 L20 7 L26 11 L32 8',
  'M2 19 L8 12 L14 15 L20 11 L26 16 L32 13'
]

export default function TrendingTicker() {
  const [coins] = useState(trendingCoins)

  return (
    <section id="trending" className="px-6 pb-16 sm:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[#9D4EDD]/80">Live Trending Coins</p>
            <h2 className="mt-3 max-w-2xl text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">Token heat mapped with on-chain pump signals.</h2>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[#00FF66] shadow-glow">Hot</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {coins.map((coin, index) => (
            <article key={coin.ticker} className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#090C14]/90 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.22)] transition duration-300 hover:shadow-glow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-[#00FF66]/10 text-2xl font-black text-[#00FF66] shadow-[0_0_25px_rgba(0,255,102,0.12)]">{coin.ticker.charAt(0)}</div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{coin.label}</h3>
                    <p className="text-sm text-slate-400">{coin.ticker}</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#00FF66]/10 px-3 py-1 text-sm font-semibold text-[#00FF66]">HOT</span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-3xl bg-[#02050B]/90 p-4">
                  <svg viewBox="0 0 34 24" className="h-16 w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d={sparkPaths[index]} stroke="#00FF66" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="32" cy="6" r="2.5" fill="#00FF66" />
                  </svg>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-white/5 p-4 text-sm text-slate-300">
                    <span className="block text-xs uppercase tracking-[0.22em] text-slate-500">Market Cap</span>
                    <span className="mt-3 block text-base font-semibold text-white">{coin.marketCap}</span>
                  </div>
                  <div className="rounded-3xl bg-white/5 p-4 text-sm text-slate-300">
                    <span className="block text-xs uppercase tracking-[0.22em] text-slate-500">Volume</span>
                    <span className="mt-3 block text-base font-semibold text-white">{coin.volume}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between text-sm text-slate-300">
                <span className="font-semibold text-[#00FF66]">+{coin.change}%</span>
                <span className="text-slate-500">24h</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
