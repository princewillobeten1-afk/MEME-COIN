import { useState } from 'react'

const activityFeed = [
  '0x91A... bought $PEPE - $48K',
  '0x5C3... sold $DOGE - $12K',
  '0xF1E... added $BONK to position - $8.2K',
  '0x7B8... flipped $SHIB for +72% profit',
  '0xD4A... queued limit buy on $PEPE'
]

export default function DashboardPreview() {
  const [feed] = useState(activityFeed)

  return (
    <section className="px-6 pb-16 sm:px-10 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-[3rem] border border-white/10 bg-[#07080E]/90 shadow-panel">
          <div className="grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
            <div className="relative overflow-hidden bg-[#04050A] p-6 sm:p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(0,229,255,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(157,78,221,0.12),_transparent_35%)]" />
              <div className="relative flex items-center justify-between gap-4 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Pro Chart</p>
                  <h3 className="mt-3 text-2xl font-semibold text-white">Candlestick Terminal</h3>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-[#00FF66]">
                  $MOON / 1m
                </div>
              </div>
              <div className="relative h-[320px] overflow-hidden rounded-[2rem] border border-white/10 bg-[#0A0D18]/90 p-5">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#00FF66] via-transparent to-transparent opacity-40" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
                <div className="absolute inset-y-0 left-1/3 w-px bg-white/10" />
                <div className="absolute inset-y-0 left-2/3 w-px bg-white/10" />
                <div className="relative flex h-full items-end justify-between gap-3">
                  {Array.from({ length: 12 }).map((_, index) => {
                    const height = 40 + Math.round(Math.abs(Math.sin(index * 1.2)) * 140)
                    const isRise = index % 3 !== 0
                    return (
                      <div key={index} className="flex h-full flex-col justify-end gap-2">
                        <div style={{ height: `${height}px` }} className={`mx-auto w-5 rounded-2xl ${isRise ? 'bg-[#00FF66]' : 'bg-[#9D4EDD]'}`} />
                        <span className="h-1 w-5 rounded-full bg-white/10" />
                      </div>
                    )
                  })}
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-between px-4 text-xs uppercase tracking-[0.25em] text-slate-500">
                  <span>Support</span>
                  <span>Resistance</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 bg-[#0B0E18]/95 p-6 sm:p-8">
              <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Execution Panel</p>
                <div className="mt-5 grid gap-4">
                  <div className="rounded-3xl border border-white/10 bg-[#06080F]/95 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>Focus token</span>
                      <span className="text-white">$DOGE</span>
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-white">38.4K</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-[#06080F]/95 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>Target token</span>
                      <span className="text-white">$PEPE</span>
                    </div>
                    <p className="mt-3 text-3xl font-semibold text-white">11.2M</p>
                  </div>
                </div>
                <div className="mt-6 grid gap-3">
                  <button className="rounded-3xl bg-[#00FF66] px-5 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-slate-950 shadow-glow transition hover:bg-[#00ff6e]/90">Track Entry</button>
                  <button className="rounded-3xl bg-[#8B1E3F] px-5 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_25px_rgba(139,30,63,0.25)] transition hover:bg-[#a53855]">Flag Risk</button>
                </div>
              </div>

              <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#08101F]/95 p-5">
                <div className="flex items-center justify-between text-sm uppercase tracking-[0.3em] text-slate-500">
                  <span>Live flow</span>
                  <span className="rounded-full bg-[#9D4EDD]/10 px-3 py-1 text-[#9D4EDD]">Pulse</span>
                </div>
                <div className="mt-5 space-y-3 text-sm text-slate-300">
                  {feed.map((entry, index) => (
                    <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm">
                      {entry}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
