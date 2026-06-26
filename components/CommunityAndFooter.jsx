import { useState, useEffect } from 'react'

const tokens = [
  { name: 'PEPE', hype: 92, volatility: 'Extreme' },
  { name: 'DOGE', hype: 88, volatility: 'High' },
  { name: 'BONK', hype: 85, volatility: 'Volatile' },
  { name: 'SHIB', hype: 79, volatility: 'Surging' },
  { name: 'FLUF', hype: 94, volatility: 'Frenzy' },
  { name: 'MOON', hype: 91, volatility: 'Rocket' }
]

const security = [
  { title: 'Audited Smart Contracts', detail: 'Verified by top Web3 auditors with multi-chain proofs.' },
  { title: 'Anti-Rug Systems', detail: 'Real-time rug detection and liquidity alert monitoring.' },
  { title: 'Liquidity Locks', detail: 'Locked capital and time-locked pools for safer launches.' }
]

export default function CommunityAndFooter() {
  const [scrollTokens, setScrollTokens] = useState(tokens)

  useEffect(() => {
    const ticker = setInterval(() => {
      setScrollTokens((current) => {
        const [first, ...rest] = current
        return [...rest, first]
      })
    }, 2800)
    return () => clearInterval(ticker)
  }, [])

  return (
    <section id="community" className="px-6 pb-24 sm:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="rounded-[2.5rem] border border-white/10 bg-[#060811]/95 p-6 shadow-panel">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-[#9D4EDD]/80">Token Discovery</p>
              <h2 className="mt-3 text-4xl font-bold text-white sm:text-5xl">Absurd hype, insane alpha, endless memecoin discovery.</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-slate-300">Scroll through live meme token pulses while filter engines surface the next 100x opportunities in real time.</p>
          </div>

          <div className="mt-8 overflow-hidden rounded-[2rem] border border-white/10 bg-[#070B13]/95 p-4">
            <div className="marquee -mx-4 overflow-hidden py-2">
              <div className="marquee-track flex gap-4">
                {scrollTokens.concat(scrollTokens).map((token, index) => (
                  <div key={`${token.name}-${index}`} className="min-w-[220px] rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span className="font-semibold text-white">{token.name}</span>
                      <span className="rounded-full bg-[#00FF66]/10 px-2 py-1 text-xs text-[#00FF66]">{token.hype}%</span>
                    </div>
                    <div className="mt-4 space-y-2">
                      <p className="text-sm text-slate-300">Volatility: <span className="text-[#9D4EDD]">{token.volatility}</span></p>
                      <div className="h-2 overflow-hidden rounded-full bg-white/5">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#00FF66] via-[#9D4EDD] to-[#00E5FF]" style={{ width: `${token.hype}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {security.map((item) => (
            <div key={item.title} className="rounded-[2rem] border border-white/10 bg-[#080B14]/95 p-6 shadow-[0_25px_75px_rgba(0,0,0,0.2)]">
              <h3 className="text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-[#04070D]/95 p-8 shadow-panel">
          <div className="starfield absolute inset-0 opacity-40" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#00E5FF]/10 to-transparent" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <p className="text-sm uppercase tracking-[0.3em] text-[#00E5FF]/70">Final CTA</p>
              <h2 className="text-5xl font-bold tracking-[-0.03em] text-white sm:text-6xl">Catch the Next 100x Before Everyone Else</h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-300">Join the invite-only memecoin terminal with alpha alerts, launchpad access, and a community built for fast, fearless trades.</p>
            </div>
            <div className="flex items-center justify-center">
              <button className="rounded-full bg-gradient-to-r from-[#00E5FF] via-[#9D4EDD] to-[#00FF66] px-8 py-5 text-sm font-bold uppercase tracking-[0.22em] text-[#040D15] shadow-glow transition hover:brightness-110">
                Create Free Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
