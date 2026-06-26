import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'
import { buildTokenOverview, buildTokenOverviewFromMetricRow } from '../../lib/tokenMetrics'

function isMissingTableError(error: any) {
  return !!(
    error?.message?.includes('Could not find the table') ||
    error?.message?.includes('schema cache') ||
    error?.code === 'PGRST205'
  )
}

function buildFallbackOverview(tokenMint: string, metadata: any | null = null) {
  const label = metadata?.name || metadata?.symbol || tokenMint
  const ticker = metadata?.symbol || tokenMint.slice(0, 4).toUpperCase()
  const logoUrl = metadata?.logo_url || `https://avatars.dicebear.com/api/identicon/${encodeURIComponent(tokenMint)}.svg`

  return {
    tokenMint,
    label,
    ticker,
    logoUrl,
    chain: metadata?.chain || 'Solana',
    price: null,
    marketCap: null,
    liquidity: null,
    volume24h: 0,
    holderCount: null,
    tokenAgeDays: 0,
    bondingCurve: 0,
    priceChange24h: null,
    riskLevel: 'Safe',
    riskScore: 0,
    whaleActivity: 0,
    smartMoneyScore: 0,
    verified: false,
    socialScore: 0,
    signalCount: 0,
    authorityRisk: false,
    ownerConcentration: 0,
    devWalletRisk: false,
    latestSignal: null,
    sparkline: [{ timestamp: 'now', value: 0 }],
    eventCount: 0,
    newLaunch: false
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const tokenMint = (req.query.mint as string) || ''
  if (!tokenMint) {
    return res.status(400).json({ error: 'mint is required' })
  }

  const supabase = createServerSupabase()

  const [{ data: metricRow, error: metricError }, { data: metadataRow, error: metadataError }] = await Promise.all([
    supabase.from('token_metrics').select('*').eq('token_mint', tokenMint).maybeSingle(),
    supabase.from('token_metadata').select('*').eq('token_mint', tokenMint).maybeSingle()
  ])

  if (metricError && !isMissingTableError(metricError)) {
    return res.status(500).json({ error: metricError.message })
  }
  if (metadataError && !isMissingTableError(metadataError)) {
    return res.status(500).json({ error: metadataError.message })
  }

  const { data: history, error: historyError } = await supabase
    .from('token_history')
    .select('*')
    .eq('token_mint', tokenMint)
    .order('metric_date', { ascending: true })

  if (historyError && !isMissingTableError(historyError)) {
    return res.status(500).json({ error: historyError.message })
  }

  const { data: signals, error: signalsError } = await supabase
    .from('signals')
    .select('*')
    .eq('token_mint', tokenMint)
    .order('created_at', { ascending: false })
    .limit(50)

  if (signalsError && !isMissingTableError(signalsError)) {
    return res.status(500).json({ error: signalsError.message })
  }

  if (metricError || metadataError || historyError || signalsError) {
    console.warn('Token detail API: Supabase schema is not initialized. Returning fallback token overview.', metricError?.message ?? metadataError?.message ?? historyError?.message ?? signalsError?.message)
    return res.status(200).json({ overview: buildFallbackOverview(tokenMint, metadataRow ?? null), metadata: metadataRow ?? null, history: [], signals: [] })
  }

  if (!metricRow) {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, payload, created_at')
      .gte('created_at', since)
      .eq('token_mint', tokenMint)

    if (eventsError) {
      return res.status(500).json({ error: eventsError.message })
    }

    if (!events || events.length === 0) {
      return res.status(404).json({ error: 'Token not found or no events available for this mint' })
    }

    const overview = buildTokenOverview(tokenMint, metadataRow?.name || null, events, signals ?? [])
    return res.status(200).json({ overview, metadata: metadataRow ?? null, history: history ?? [], signals: signals ?? [] })
  }

  const overview = buildTokenOverviewFromMetricRow(metricRow, metadataRow ?? null)
  return res.status(200).json({ overview, metadata: metadataRow ?? null, history: history ?? [], signals: signals ?? [] })
}
