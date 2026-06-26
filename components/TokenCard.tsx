import Link from 'next/link'
import type { TokenOverview } from '../lib/tokenMetrics'

type Props = {
  token: TokenOverview
  detailPath?: string
}

const riskColors: Record<string, string> = {
  Safe: '#22c55e',
  'Moderate Risk': '#f59e0b',
  'High Risk': '#ef4444',
  'Likely Rug': '#b91c1c'
}

const formatNumber = (value: number | null | undefined) => {
  if (value === null || value === undefined) return '-'
  if (Math.abs(value) > 999999999) return `$${(value / 1_000_000_000).toFixed(1)}B`
  if (Math.abs(value) > 999999) return `$${(value / 1_000_000).toFixed(1)}M`
  if (Math.abs(value) > 999) return `$${(value / 1_000).toFixed(1)}K`
  return `$${value.toLocaleString()}`
}

const getChangeClass = (change: number | null | undefined) => {
  if (change === null || change === undefined) return 'flat'
  return change > 0 ? 'gain' : change < 0 ? 'loss' : 'flat'
}

export function TokenCard({ token, detailPath }: Props) {
  const priceChange = token.priceChange24h ?? 0
  const changeClass = getChangeClass(token.priceChange24h)
  const sparkline = token.sparkline || [{ timestamp: 'now', value: 0 }]
  const points = sparkline
    .map((point, index) => `${(index / Math.max(sparkline.length - 1, 1)) * 100},${50 - Math.min(Math.max(point.value, 0), 48)}`)
    .join(' ')

  return (
    <article className="token-card glow-card">
      <div className="token-card-header">
        <div className="token-card-title">
          <img src={token.logoUrl} alt={token.ticker} width={48} height={48} />
          <div className="token-badge">
            <strong>{token.label || token.tokenMint}</strong>
            <span>{token.ticker} / {token.chain}</span>
          </div>
        </div>
        <div className="token-card-status">
          <span className="risk-badge" style={{ background: `${riskColors[token.riskLevel]}22`, color: riskColors[token.riskLevel] }}>{token.riskLevel}</span>
          <span className={`price-change ${changeClass}`}>{priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%</span>
        </div>
      </div>

      <div className="token-card-grid">
        <div>
          <span>Market cap</span>
          <strong>{formatNumber(token.marketCap)}</strong>
        </div>
        <div>
          <span>Liquidity</span>
          <strong>{formatNumber(token.liquidity)}</strong>
        </div>
        <div>
          <span>Volume</span>
          <strong>{formatNumber(token.volume24h)}</strong>
        </div>
        <div>
          <span>Holders</span>
          <strong>{token.holderCount ?? '-'}</strong>
        </div>
        <div>
          <span>Bonding curve</span>
          <strong>{token.bondingCurve}%</strong>
        </div>
        <div>
          <span>Age</span>
          <strong>{token.tokenAgeDays}d</strong>
        </div>
      </div>

      <div className="sparkline-wrap">
        <div className="sparkline-meta">
          <span className="sparkline-label">Momentum</span>
          <span className="sparkline-status">{token.whaleActivity} whale score / {token.smartMoneyScore} smart score</span>
        </div>
        <svg viewBox="0 0 100 50" width="100%" height="60" className="sparkline-chart">
          <polyline fill="none" stroke="url(#sparkGradient)" strokeWidth="2" points={points} />
          <defs>
            <linearGradient id="sparkGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="token-card-footer">
        <span className="mini-chip">Risk {token.riskScore}</span>
        <span className="mini-chip">Whale {token.whaleActivity}</span>
        <span className="mini-chip">Smart {token.smartMoneyScore}</span>
        <span className="mini-chip">Signals {token.signalCount}</span>
      </div>

      {detailPath ? (
        <Link className="token-card-cta" href={detailPath}>
          View token details
        </Link>
      ) : null}
    </article>
  )
}
