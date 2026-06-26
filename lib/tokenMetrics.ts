import { calculate24hVolume, calculateOwnerConcentration, deriveOwnerAuthorityRisk } from './marketRadar'

export type TokenMetadataRow = {
  token_mint: string
  symbol: string | null
  name: string | null
  logo_url: string | null
  chain: string
  is_verified: boolean
  project_url: string | null
  twitter_handle: string | null
  telegram_group: string | null
  discord_url: string | null
  created_at?: string
  updated_at?: string
}

export type TokenMetricsRow = {
  token_mint: string
  price: number | null
  price_change_24h: number | null
  market_cap: number | null
  liquidity: number | null
  volume_24h: number
  holder_count: number | null
  owner_concentration: number | null
  bonding_curve_pct: number | null
  risk_score: number
  risk_level: 'Safe' | 'Moderate Risk' | 'High Risk' | 'Likely Rug'
  whale_activity_score: number
  smart_money_score: number
  dev_wallet_risk: boolean
  authority_risk: boolean
  social_score: number
  signal_count: number
  updated_at?: string
}

export type TokenHistoryRow = {
  token_mint: string
  metric_date: string
  price?: number | null
  volume_24h?: number | null
  holder_count?: number | null
  owner_concentration?: number | null
  risk_score?: number | null
  created_at?: string
}

export type TokenOverview = {
  tokenMint: string
  label: string | null
  ticker: string
  logoUrl: string
  chain: string
  price: number | null
  marketCap: number | null
  liquidity: number | null
  volume24h: number
  holderCount: number | null
  tokenAgeDays: number
  bondingCurve: number
  priceChange24h: number | null
  riskLevel: 'Safe' | 'Moderate Risk' | 'High Risk' | 'Likely Rug'
  riskScore: number
  whaleActivity: number
  smartMoneyScore: number
  verified: boolean
  socialScore: number
  signalCount: number
  authorityRisk: boolean
  ownerConcentration: number
  devWalletRisk: boolean
  latestSignal: string | null
  sparkline: Array<{ timestamp: string; value: number }>
  eventCount: number
  newLaunch: boolean
}

function scoreSignal(signal: any) {
  switch (signal.type) {
    case 'owner-drain':
      return 35
    case 'liquidity-pull':
      return 30
    case 'owner-authority-change':
      return 25
    case 'suspicious-close':
      return 25
    case 'mint-owner-concentration':
      return 20
    case 'large-sell':
      return 15
    case 'whale-transfer':
      return 12
    case 'new-token-mint':
      return 8
    default:
      return 10
  }
}

function deriveRiskLevel(score: number) {
  if (score >= 80) return 'Likely Rug'
  if (score >= 55) return 'High Risk'
  if (score >= 30) return 'Moderate Risk'
  return 'Safe'
}

function buildTicker(label: string | null, tokenMint: string) {
  if (label) {
    return label
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 4)
      .toUpperCase()
  }
  return tokenMint.slice(0, 4).toUpperCase()
}

function buildLogoUrl(tokenMint: string) {
  return `https://avatars.dicebear.com/api/identicon/${encodeURIComponent(tokenMint)}.svg`
}

function buildSparkline(events: any[], tokenMint: string) {
  const points = events.slice(-6).map((event, index) => {
    const value = calculateOwnerConcentration(event.payload, tokenMint)
    return {
      timestamp: new Date(event.created_at).toLocaleDateString(),
      value: Number(value.toFixed(1))
    }
  })
  if (points.length === 0) {
    return [{ timestamp: 'now', value: 0 }]
  }
  return points
}

export function buildTokenMetadataFromPayload(payload: any): TokenMetadataRow | null {
  const tokenMint = payload?._memeTerminal?.tokenMint || payload?.meta?.postTokenBalances?.[0]?.mint || payload?.meta?.preTokenBalances?.[0]?.mint
  if (!tokenMint) return null

  const metadata = payload?._memeTerminal ?? {}
  return {
    token_mint: tokenMint,
    symbol: metadata.symbol || metadata.ticker || null,
    name: metadata.name || metadata.tokenName || null,
    logo_url: metadata.logoUrl || metadata.logo_url || buildLogoUrl(tokenMint),
    chain: 'Solana',
    is_verified: metadata.isVerified ?? false,
    project_url: metadata.projectUrl || metadata.website || null,
    twitter_handle: metadata.twitter || null,
    telegram_group: metadata.telegram || null,
    discord_url: metadata.discord || null,
    updated_at: new Date().toISOString()
  }
}

export function buildTokenMetricsRecord(tokenMint: string, events: any[], signals: any[], metadata: any = null): TokenMetricsRow {
  const latestEvent = events[events.length - 1] ?? events[0]
  const latestPayload = latestEvent?.payload ?? {}
  const tokenData = metadata || latestPayload?._memeTerminal || {}
  const ownerConcentration = events.length > 0 ? calculateOwnerConcentration(latestPayload, tokenMint) : 0
  const volume24h = calculate24hVolume(events, tokenMint)
  const authorityRisk = deriveOwnerAuthorityRisk(signals)
  const devWalletRisk = signals.some((signal) => ['owner-drain', 'owner-authority-change', 'mint-owner-concentration'].includes(signal.type))
  const signalCount = signals.length
  const whaleActivityScore = signals.filter((signal) => ['whale-transfer', 'large-sell', 'whale-swap'].includes(signal.type)).length
  const smartMoneyScore = signals.filter((signal) => ['new-token-mint', 'whale-transfer', 'large-sell'].includes(signal.type)).length
  const socialScore = Math.min(100, 30 + whaleActivityScore * 10 + smartMoneyScore * 8)
  const riskScore = signals.reduce((sum, signal) => sum + scoreSignal(signal), 0) + Math.round(ownerConcentration / 3) + (authorityRisk ? 12 : 0)
  const riskLevel = deriveRiskLevel(riskScore)

  return {
    token_mint: tokenMint,
    price: tokenData.price ?? null,
    price_change_24h: tokenData.priceChange24h ?? null,
    market_cap: tokenData.marketCap ?? null,
    liquidity: tokenData.liquidity ?? null,
    volume_24h: volume24h,
    holder_count: tokenData.holderCount ?? null,
    owner_concentration: ownerConcentration,
    bonding_curve_pct: tokenData.bondingCurve ?? null,
    risk_score: riskScore,
    risk_level: riskLevel,
    whale_activity_score: whaleActivityScore,
    smart_money_score: smartMoneyScore,
    dev_wallet_risk: devWalletRisk,
    authority_risk: authorityRisk,
    social_score: socialScore,
    signal_count: signalCount,
    updated_at: new Date().toISOString()
  }
}

export function buildTokenHistoryRecord(tokenMint: string, metrics: TokenMetricsRow): TokenHistoryRow {
  return {
    token_mint: tokenMint,
    metric_date: new Date().toISOString().split('T')[0],
    price: metrics.price,
    volume_24h: metrics.volume_24h,
    holder_count: metrics.holder_count ?? undefined,
    owner_concentration: metrics.owner_concentration ?? undefined,
    risk_score: metrics.risk_score,
    created_at: new Date().toISOString()
  }
}

export function buildTokenOverview(tokenMint: string, label: string | null, events: any[], signals: any[]): TokenOverview {
  const now = Date.now()
  const firstSeen = events.reduce((min: number, event: any) => {
    const current = new Date(event.created_at).getTime()
    return Math.min(min, current)
  }, now)
  const tokenAgeDays = firstSeen === now ? 0 : Math.max(0, Math.floor((now - firstSeen) / (1000 * 60 * 60 * 24)))
  const volume24h = calculate24hVolume(events, tokenMint)
  const ownerConcentration = events[0]?.payload ? calculateOwnerConcentration(events[0].payload, tokenMint) : 0
  const authorityRisk = deriveOwnerAuthorityRisk(signals)
  const devWalletRisk = signals.some((signal) => ['owner-drain', 'owner-authority-change', 'mint-owner-concentration'].includes(signal.type))
  const signalCount = signals.length
  const whaleActivity = signals.filter((signal) => ['whale-transfer', 'large-sell', 'whale-swap'].includes(signal.type)).length
  const smartMoneyScore = signals.filter((signal) => ['new-token-mint', 'whale-transfer', 'large-sell'].includes(signal.type)).length
  const riskScore = signals.reduce((sum, signal) => sum + scoreSignal(signal), 0) + Math.round(ownerConcentration / 3) + (authorityRisk ? 12 : 0)
  const riskLevel = deriveRiskLevel(riskScore)
  const bondingCurve = Math.min(100, Math.max(5, Math.round(volume24h / 1_000_000 + ownerConcentration / 4 + signalCount * 4)))
  const socialScore = Math.min(100, 30 + whaleActivity * 10 + smartMoneyScore * 8)
  const latestSignal = signals[signals.length - 1]?.title ?? null
  const marketCap = events[0]?.payload?._memeTerminal?.marketCap ?? null
  const liquidity = events[0]?.payload?._memeTerminal?.liquidity ?? null
  const holderCount = events[0]?.payload?._memeTerminal?.holderCount ?? null
  const priceChange24h = events[0]?.payload?._memeTerminal?.priceChange24h ?? null

  return {
    tokenMint,
    label,
    ticker: buildTicker(label, tokenMint),
    logoUrl: `https://avatars.dicebear.com/api/identicon/${encodeURIComponent(tokenMint)}.svg`,
    chain: 'Solana',
    price: events[0]?.payload?._memeTerminal?.price ?? null,
    marketCap,
    liquidity,
    volume24h,
    holderCount,
    tokenAgeDays,
    bondingCurve,
    priceChange24h,
    riskLevel,
    riskScore,
    whaleActivity,
    smartMoneyScore,
    verified: riskLevel === 'Safe' && socialScore > 35,
    socialScore,
    signalCount,
    authorityRisk,
    ownerConcentration,
    devWalletRisk,
    latestSignal,
    sparkline: buildSparkline(events, tokenMint),
    eventCount: events.length,
    newLaunch: signals.some((signal) => signal.type === 'new-token-mint')
  }
}

export function buildTokenOverviewFromMetricRow(metricRow: any, metadata: any | null): TokenOverview {
  const tokenMint = metricRow.token_mint
  const label = metadata?.name || metadata?.symbol || tokenMint
  const ticker = metadata?.symbol || buildTicker(label, tokenMint)
  const logoUrl = metadata?.logo_url || buildLogoUrl(tokenMint)
  const ownerConcentration = metricRow.owner_concentration ?? 0
  const whaleActivity = metricRow.whale_activity_score
  const smartMoneyScore = metricRow.smart_money_score
  const socialScore = metricRow.social_score

  return {
    tokenMint,
    label,
    ticker,
    logoUrl,
    chain: metadata?.chain || 'Solana',
    price: metricRow.price,
    marketCap: metricRow.market_cap,
    liquidity: metricRow.liquidity,
    volume24h: metricRow.volume_24h,
    holderCount: metricRow.holder_count,
    tokenAgeDays: 0,
    bondingCurve: metricRow.bonding_curve_pct ?? 0,
    priceChange24h: metricRow.price_change_24h,
    riskLevel: metricRow.risk_level,
    riskScore: metricRow.risk_score,
    whaleActivity,
    smartMoneyScore,
    verified: metricRow.risk_level === 'Safe' && socialScore > 35,
    socialScore,
    signalCount: metricRow.signal_count,
    authorityRisk: metricRow.authority_risk,
    ownerConcentration,
    devWalletRisk: metricRow.dev_wallet_risk,
    latestSignal: null,
    sparkline: [{ timestamp: 'now', value: ownerConcentration }],
    eventCount: 0,
    newLaunch: metricRow.signal_count > 0
  }
}

export function deriveDiscoveryCatalog(overviews: TokenOverview[]) {
  const mostBought = [...overviews].sort((a, b) => b.volume24h - a.volume24h).slice(0, 8)
  const whaleActivity = [...overviews].sort((a, b) => b.whaleActivity - a.whaleActivity).slice(0, 8)
  const fastestGrowing = [...overviews]
    .sort((a, b) => (b.eventCount / Math.max(1, b.tokenAgeDays + 1)) - (a.eventCount / Math.max(1, a.tokenAgeDays + 1)))
    .slice(0, 8)
  const newLaunches = [...overviews].filter((item) => item.newLaunch).slice(0, 8)
  const highRisk = [...overviews].filter((item) => item.riskLevel === 'High Risk' || item.riskLevel === 'Likely Rug').slice(0, 8)
  const hiddenGems = [...overviews]
    .filter((item) => item.riskLevel === 'Safe' && item.whaleActivity > 0)
    .sort((a, b) => b.socialScore - a.socialScore)
    .slice(0, 8)

  return {
    mostBought,
    fastestGrowing,
    whaleActivity,
    newLaunches,
    highRisk,
    hiddenGems
  }
}

export function buildTokenOverviewFromPayload(tokenMint: string, label: string | null, events: any[], signals: any[]) {
  return buildTokenOverview(tokenMint, label, events, signals)
}
