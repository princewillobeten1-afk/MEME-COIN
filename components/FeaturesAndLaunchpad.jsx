import { useState } from 'react'

const benefits = [
  { title: 'Ultra Fast Trades ⚡', description: 'Execute memecoin swaps with near-instant settlement and razor-thin spreads.' },
  { title: 'Meme Radar 🔥', description: 'Auto-scan viral pools, trend anomalies, and idea momentum across Web3.' },
  { title: 'Community Driven 👥', description: 'Join raid squads, stake hype pools, and earn alpha from active groups.' },
  { title: 'Smart Alerts 🚨', description: 'Get notified on pumps, whale buys, and liquidity squeezes before they spike.' }
]

const leaderboard = [
  { player: 'Moon Hunter', badge: '🥇 Moon Hunter', streak: '14 days', profit: '+842%' },
  { player: 'Pepe King', badge: '🥈 Pepe King', streak: '9 days', profit: '+412%' },
  { player: 'Chart Wizard', badge: '🥉 Chart Wizard', streak: '7 days', profit: '+298%' }
]

export default function FeaturesAndLaunchpad() {
  const [projectName, setProjectName] = useState('PEPE RALLY')
  const [ticker, setTicker] = useState('PEPE')
  const [logo, setLogo] = useState('https://via.placeholder.com/48')

  return (
    <section id="launchpad" className="px-6 pb-16 sm:px-10 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-8">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[#9D4EDD]/80">Why Degens Love Us</p>
            <h2 className="mt-3 text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">Built for fast-moving memecoin traders.</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {benefits.map((feature) => (
              <article key={feature.title} className="rounded-[2rem] border border-white/10 bg-[#070A12]/95 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
                <p className="text-lg font-semibold text-white">{feature.title}</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div className="rounded-[2.5rem] border border-white/10 bg-[#0A0D18]/95 p-6 shadow-panel">
            <div className="flex items-center justify-between gap-4 text-slate-300">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Meme Launchpad</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Launch Instantly</h3>
              </div>
              <div className="rounded-full bg-[#00FF66]/10 px-3 py-1 text-sm font-semibold text-[#00FF66]">Alpha Ready</div>
            </div>

            <div className="mt-6 space-y-5">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <label className="text-xs uppercase tracking-[0.25em] text-slate-400">Upload Logo</label>
                <div className="mt-4 flex items-center gap-4 rounded-3xl border border-white/10 bg-[#05070E]/90 p-4">
                  <img src={logo} alt="Project logo" className="h-12 w-12 rounded-3xl object-cover" />
                  <div className="space-y-1 text-sm text-slate-300">
                    <p>Drop your logo here</p>
                    <p className="text-xs text-slate-500">PNG, SVG, GIF</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <label className="block rounded-3xl border border-white/10 bg-[#05070E]/90 p-4">
                  <span className="text-xs uppercase tracking-[0.25em] text-slate-400">Project name</span>
                  <input value={projectName} onChange={(event) => setProjectName(event.target.value)} className="mt-3 w-full bg-transparent text-lg font-semibold text-white outline-none placeholder:text-slate-500" placeholder="Enter project name" />
                </label>
                <label className="block rounded-3xl border border-white/10 bg-[#05070E]/90 p-4">
                  <span className="text-xs uppercase tracking-[0.25em] text-slate-400">Add ticker</span>
                  <input value={ticker} onChange={(event) => setTicker(event.target.value)} className="mt-3 w-full bg-transparent text-lg font-semibold text-white outline-none placeholder:text-slate-500" placeholder="$PEPE" />
                </label>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-[#061021]/95 p-5 text-sm text-slate-300">
                <p className="text-sm font-semibold text-white">Launch countdown</p>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center text-white">
                  {['02d', '14h', '09m'].map((value, index) => (
                    <div key={index} className="rounded-3xl bg-white/5 p-4">
                      <p className="text-2xl font-semibold">{value}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.25em] text-slate-500">{index === 0 ? 'Days' : index === 1 ? 'Hours' : 'Minutes'}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full rounded-full bg-[#00FF66] px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-slate-950 shadow-glow transition hover:bg-[#9dff88]/90">Launch Instantly 🚀</button>
            </div>
          </div>

          <div className="rounded-[2.5rem] border border-white/10 bg-[#080B14]/95 p-6 shadow-panel">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-500">
              <span>Top Traders</span>
              <span>Daily streaks</span>
            </div>
            <div className="mt-6 space-y-4">
              {leaderboard.map((item) => (
                <div key={item.player} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold text-white">{item.player}</p>
                      <p className="text-sm text-slate-400">{item.badge}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-semibold text-[#00FF66]">{item.profit}</p>
                      <p className="text-sm text-slate-400">{item.streak}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
