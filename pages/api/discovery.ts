import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'
import { buildTokenOverviewFromMetricRow, deriveDiscoveryCatalog } from '../../lib/tokenMetrics'

const emptyDiscovery = {
  mostBought: [],
  fastestGrowing: [],
  whaleActivity: [],
  newLaunches: [],
  highRisk: [],
  hiddenGems: []
}

function isMissingTableError(error: any) {
  return !!(
    error?.message?.includes('Could not find the table') ||
    error?.message?.includes('schema cache') ||
    error?.code === 'PGRST205'
  )
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createServerSupabase()

  const { data: metrics, error: metricsError } = await supabase.from('token_metrics').select('*')
  if (metricsError && !isMissingTableError(metricsError)) {
    return res.status(500).json({ error: metricsError.message })
  }

  const { data: metadata, error: metadataError } = await supabase.from('token_metadata').select('*')
  if (metadataError && !isMissingTableError(metadataError)) {
    return res.status(500).json({ error: metadataError.message })
  }

  if (metricsError || metadataError) {
    console.warn('Discovery API: Supabase schema is not initialized. Returning an empty discovery catalog.', metricsError?.message ?? metadataError?.message)
    return res.status(200).json(emptyDiscovery)
  }

  const metadataMap = new Map<string, any>((metadata ?? []).map((item: any) => [item.token_mint, item]))
  const overviews = (metrics ?? []).map((metric: any) => buildTokenOverviewFromMetricRow(metric, metadataMap.get(metric.token_mint) ?? null))

  const discovery = deriveDiscoveryCatalog(overviews)
  return res.status(200).json(discovery)
}
