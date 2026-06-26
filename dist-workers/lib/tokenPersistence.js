"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.persistTokenAnalytics = persistTokenAnalytics;
const tokenMetrics_1 = require("./tokenMetrics");
async function persistTokenAnalytics(supabase, enrichedPayload, tokenMint, signals) {
    if (!tokenMint)
        return;
    const { data: eventsForToken, error: eventsError } = await supabase
        .from('events')
        .select('id, payload, created_at')
        .eq('token_mint', tokenMint);
    if (eventsError) {
        throw eventsError;
    }
    const { data: signalsForToken, error: signalsError } = await supabase
        .from('signals')
        .select('id, event_id, type, title, details, confidence, metadata, created_at')
        .eq('token_mint', tokenMint);
    if (signalsError) {
        throw signalsError;
    }
    const metadataRow = (0, tokenMetrics_1.buildTokenMetadataFromPayload)(enrichedPayload);
    if (metadataRow) {
        await supabase.from('token_metadata').upsert([metadataRow], { onConflict: 'token_mint' });
    }
    const metricsRow = (0, tokenMetrics_1.buildTokenMetricsRecord)(tokenMint, eventsForToken ?? [], signalsForToken ?? [], enrichedPayload?._memeTerminal ?? null);
    await supabase.from('token_metrics').upsert([metricsRow], { onConflict: 'token_mint' });
    const historyRow = (0, tokenMetrics_1.buildTokenHistoryRecord)(tokenMint, metricsRow);
    const { error: historyError } = await supabase.from('token_history').insert([historyRow]);
    if (historyError && !historyError.message?.includes('duplicate key value violates unique constraint')) {
        throw historyError;
    }
}
