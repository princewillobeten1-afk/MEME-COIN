import React from 'react'

type Props = {
  token: {
    ticker: string
    name: string
    change: number
    volume: string
    liquidity: string
  }
}

export default function CompactTokenCard({ token }: Props) {
  const positive = token.change >= 0
  return (
    <div className="compact-token-card group flex items-center gap-3 rounded-xl border border-white/6 bg-[#041018]/90 p-3 transition hover:shadow-lg">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1520]/90 text-sm font-semibold text-[#00E5FF]">{token.ticker.charAt(0)}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <div className="truncate">
            <div className="text-sm font-semibold text-white">{token.ticker} <span className="text-xs text-slate-500">{token.name}</span></div>
          </div>
          <div className="text-right">
            <div className={`text-sm font-semibold ${positive ? 'text-[#00FF66]' : 'text-[#FF6B6B]'}`}>{positive ? `+${token.change}%` : `${token.change}%`}</div>
            <div className="text-[11px] text-slate-500">24h</div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="h-6 w-20 overflow-hidden rounded-md bg-gradient-to-r from-[#001318] via-[#02101a] to-[#00070a]">
            <div className="h-full bg-[#00FF66]/20" style={{ width: `${Math.min(100, Math.abs(token.change))}%` }} />
          </div>
          <div className="text-[11px] text-slate-400">Vol {token.volume}</div>
        </div>
      </div>
    </div>
  )
}
