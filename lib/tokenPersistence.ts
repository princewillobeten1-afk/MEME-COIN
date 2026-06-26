import type { SupabaseClient } from '@supabase/supabase-js'
import { buildTokenHistoryRecord, buildTokenMetadataFromPayload, buildTokenMetricsRecord } from './tokenMetrics'

export async function persistTokenAnalytics(supabase: SupabaseClient, enrichedPayload: any, tokenMint: string, signals: any[]) {
  if (!tokenMint) return

  const { data: eventsForToken, error: eventsError } = await supabase
    .from('events')
    .select('id, payload, created_at')
    .eq('token_mint', tokenMint)

  if (eventsError) {
    throw eventsError
  }

  const { data: signalsForToken, error: signalsError } = await supabase
    .from('signals')
    .select('id, event_id, type, title, details, confidence, metadata, created_at')
    .eq('token_mint', tokenMint)

  if (signalsError) {
    throw signalsError
  }

  const metadataRow = buildTokenMetadataFromPayload(enrichedPayload)
  if (metadataRow) {
    await supabase.from('token_metadata').upsert([metadataRow], { onConflict: 'token_mint' })
  }

  const metricsRow = buildTokenMetricsRecord(tokenMint, eventsForToken ?? [], signalsForToken ?? [], enrichedPayload?._memeTerminal ?? null)
  await supabase.from('token_metrics').upsert([metricsRow], { onConflict: 'token_mint' })

  const historyRow = buildTokenHistoryRecord(tokenMint, metricsRow)
  const { error: historyError } = await supabase.from('token_history').insert([historyRow])
  if (historyError && !historyError.message?.includes('duplicate key value violates unique constraint')) {
    throw historyError
  }
}
