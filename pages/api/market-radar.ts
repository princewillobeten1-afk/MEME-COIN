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

  const metrics = [] as any[]
  const now = Math.floor(Date.now() / 1000)
  const since = new Date((now - 24 * 60 * 60) * 1000).toISOString()

  for (const item of watchlist ?? []) {
    const tokenMint = item.token_mint
    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('payload')
      .gte('created_at', since)
      .filter('payload', 'contains', { _memeTerminal: { tokenMint } })

    if (eventsError) {
      return res.status(500).json({ error: eventsError.message })
    }

    const signalRes = await supabase
      .from('signals')
      .select('*', { count: 'exact', head: true })
      .contains('metadata', { mint: tokenMint })

    const signalCount = signalRes.count ?? 0
    const latestSignalRows = await supabase
      .from('signals')
      .select('title')
      .contains('metadata', { mint: tokenMint })
      .order('created_at', { ascending: false })
      .limit(1)

    metrics.push({
      tokenMint,
      volume24h: calculate24hVolume(events ?? [], tokenMint),
      ownerConcentration: events?.[0]?.payload ? calculateOwnerConcentration(events[0].payload, tokenMint) : 0,
      signalCount,
      lastSignal: latestSignalRows.data?.[0]?.title ?? null,
      ownerAuthorityRisk: deriveOwnerAuthorityRisk(events?.[0]?.payload?._memeTerminal?.signals ?? [])
    })
  }

  return res.status(200).json(metrics)
}
