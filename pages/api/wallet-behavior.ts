import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'
import { calculate24hVolume, calculateOwnerConcentration, deriveOwnerAuthorityRisk } from '../../lib/marketRadar'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const userId = req.query.userId as string
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' })
  }

  const supabase = createServerSupabase()
  const { data: watchlist, error: watchlistError } = await supabase
    .from('watchlists')
    .select('*')
    .eq('user_id', userId)

  if (watchlistError) {
    return res.status(500).json({ error: watchlistError.message })
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const metrics = [] as any[]

  for (const item of watchlist ?? []) {
    const tokenMint = item.token_mint

    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('payload, created_at')
      .gte('created_at', since)
      .contains('payload', { _memeTerminal: { tokenMint } })

    if (eventsError) {
      return res.status(500).json({ error: eventsError.message })
    }

    const firstSeen = events?.reduce((min, event) => {
      const time = new Date(event.created_at).getTime()
      return time < min ? time : min
    }, Date.now()) ?? Date.now()

    const volume24h = calculate24hVolume(events ?? [], tokenMint)
    const ownerConcentration = events?.[0]?.payload ? calculateOwnerConcentration(events[0].payload, tokenMint) : 0
    const whaleTransfers = events?.filter((event) => event.payload?._memeTerminal?.signals?.some((signal: any) => signal.type === 'whale-transfer')).length ?? 0
    const smartMoneySignals = events?.filter((event) => event.payload?._memeTerminal?.signals?.some((signal: any) => signal.type === 'large-sell' || signal.type === 'whale-transfer')).length ?? 0
    const authorityRisk = events?.[0]?.payload ? deriveOwnerAuthorityRisk(events[0].payload._memeTerminal?.signals ?? []) : false
    const chartData = (events ?? [])
      .slice(-6)
      .map((event) => ({
        timestamp: new Date(event.created_at).toLocaleDateString(),
        value: calculateOwnerConcentration(event.payload, tokenMint)
      }))

    metrics.push({
      tokenMint,
      label: item.label,
      tokenAgeDays: Math.max(0, Math.floor((Date.now() - firstSeen) / (1000 * 60 * 60 * 24))),
      transferCount: events?.length ?? 0,
      volume24h,
      whaleTransfers,
      smartMoneySignals,
      ownerConcentration,
      authorityRisk,
      chartData
    })
  }

  return res.status(200).json(metrics)
}
