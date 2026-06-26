import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'

function isMissingTableError(error: any) {
  return !!(
    error?.message?.includes('Could not find the table') ||
    error?.message?.includes('schema cache') ||
    error?.code === 'PGRST205'
  )
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createServerSupabase()
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

  try {
    const latestRes = await supabase
      .from('signals')
      .select('id,title,type,details,created_at,metadata')
      .order('created_at', { ascending: false })
      .limit(10)

    if (latestRes.error && !isMissingTableError(latestRes.error)) {
      return res.status(500).json({ error: latestRes.error.message })
    }

    const latestSignals = latestRes.data ?? []

    const countQuery = async (predicate: (query: any) => any) => {
      const { count, error } = await predicate(
        supabase.from('signals').select('id', { count: 'exact', head: true })
      )
      if (error && !isMissingTableError(error)) {
        throw error
      }
      return count ?? 0
    }

    const totalSignals24h = await countQuery((query) => query.gte('created_at', since))
    const whaleAlerts24h = await countQuery((query) => query.in('type', ['whale-transfer', 'large-sell', 'whale-swap']).gte('created_at', since))
    const newLaunches24h = await countQuery((query) => query.eq('type', 'new-token-mint').gte('created_at', since))
    const riskSignals24h = await countQuery((query) => query.in('type', ['owner-drain', 'owner-authority-change', 'mint-owner-concentration']).gte('created_at', since))
    const spikeCount24h = await countQuery((query) => query.in('type', ['liquidity-pull', 'volume-spike', 'large-buy']).gte('created_at', since))

    const smartMoneyWallets = new Set(
      latestSignals
        .map((signal: any) => signal.metadata?.wallet)
        .filter((wallet: any) => typeof wallet === 'string')
    ).size

    const twitterMentions = Math.max(8, Math.min(24, whaleAlerts24h + (latestSignals.length ?? 0)))
    const fearGreed = Math.max(10, Math.min(90, 60 + whaleAlerts24h - riskSignals24h))

    return res.status(200).json({
      latestSignals,
      totalSignals24h,
      whaleAlerts24h,
      newLaunches24h,
      riskSignals24h,
      spikeCount24h,
      smartMoneyWallets,
      twitterMentions,
      fearGreed
    })
  } catch (error: any) {
    if (isMissingTableError(error)) {
      return res.status(200).json({
        latestSignals: [],
        totalSignals24h: 0,
        whaleAlerts24h: 0,
        newLaunches24h: 0,
        riskSignals24h: 0,
        spikeCount24h: 0,
        smartMoneyWallets: 0,
        twitterMentions: 0,
        fearGreed: 50
      })
    }
    return res.status(500).json({ error: error?.message ?? 'Unable to load discovery metrics' })
  }
}
