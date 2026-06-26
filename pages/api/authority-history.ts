import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'

function formatDay(date: Date) {
  return date.toISOString().split('T')[0]
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const userId = req.query.userId as string
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' })
  }

  const supabase = createServerSupabase()
  const { data: watchlist, error: watchlistError } = await supabase.from('watchlists').select('*').eq('user_id', userId)
  if (watchlistError) {
    return res.status(500).json({ error: watchlistError.message })
  }

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const history: Record<string, Record<string, number>> = {}

  for (const item of watchlist ?? []) {
    const tokenMint = item.token_mint
    if (!tokenMint) continue

    const { data: signals, error: signalsError } = await supabase
      .from('signals')
      .select('type, created_at')
      .contains('metadata', { mint: tokenMint })
      .gte('created_at', since.toISOString())
      .in('type', ['owner-authority-change', 'owner-drain', 'mint-owner-concentration'])

    if (signalsError) {
      return res.status(500).json({ error: signalsError.message })
    }

    const tokenHistory = {} as Record<string, number>
    for (const signal of signals ?? []) {
      const day = formatDay(new Date(signal.created_at))
      tokenHistory[day] = (tokenHistory[day] ?? 0) + 1
    }

    history[tokenMint] = tokenHistory
  }

  const allDays = Array.from(
    new Set(
      Object.values(history).flatMap((tokenHistory) => Object.keys(tokenHistory))
    )
  ).sort()

  const result = Object.entries(history).map(([tokenMint, tokenHistory]) => ({
    tokenMint,
    history: allDays.map((day) => ({ day, value: tokenHistory[day] ?? 0 }))
  }))

  return res.status(200).json({ tokens: result, days: allDays })
}
