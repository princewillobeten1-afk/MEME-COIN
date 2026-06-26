"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const ws_1 = __importDefault(require("ws"));
const supabase_js_1 = require("@supabase/supabase-js");
const ablyClient_1 = require("../lib/ablyClient");
const helius_1 = require("../lib/helius");
const alchemy_1 = require("../lib/alchemy");
const detectionRules_1 = require("../lib/detectionRules");
const tokenPersistence_1 = require("../lib/tokenPersistence");
// Load .env.local into process.env when running standalone
try {
    const env = fs_1.default.readFileSync('.env.local', 'utf8');
    env.split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)$/);
        if (m) {
            const k = m[1].trim();
            let v = m[2].trim();
            if (v.startsWith('"') && v.endsWith('"'))
                v = v.slice(1, -1);
            if (!process.env[k])
                process.env[k] = v;
        }
    });
}
catch (e) {
    // ignore if file not present
}
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const HELIUS_API_KEY = process.env.HELIUS_API_KEY;
const PROVIDER = (process.env.INGEST_PROVIDER || 'helius').toLowerCase();
if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Missing required env vars: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
}
const supabase = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_KEY);
const ably = (0, ablyClient_1.getAblyRest)();
// Allow overriding the stream URL (useful for Alchemy or custom endpoints)
const streamUrl = process.env.STREAM_URL || (PROVIDER === 'helius' && HELIUS_API_KEY ? `wss://api.helius.xyz?api-key=${HELIUS_API_KEY}` : '');
if (!streamUrl) {
    throw new Error('STREAM_URL is not configured and no provider-specific URL could be derived');
}
const ws = new ws_1.default(streamUrl);
ws.on('open', () => {
    console.log('Helius stream connected');
    // Adjust subscription payload as needed for your Helius stream configuration.
    // For example, Helius may require a subscription event or explicit topics.
    ws.send(JSON.stringify({ type: 'subscribe', topic: 'transactions' }));
});
ws.on('message', async (data) => {
    try {
        const message = typeof data === 'string' ? data : data.toString('utf8');
        const payload = JSON.parse(message);
        if (!payload || !payload.signature)
            return;
        // Parse and enrich based on the configured provider
        const event = PROVIDER === 'alchemy' ? (0, alchemy_1.parseAlchemyTransaction)(payload) : (0, helius_1.parseHeliusTransaction)(payload);
        const signals = (0, detectionRules_1.evaluateEventSignals)(event);
        const enrichedPayload = PROVIDER === 'alchemy' ? (0, alchemy_1.enrichAlchemyPayloadWithSignals)(payload, signals) : (0, helius_1.enrichHeliusPayloadWithSignals)(payload, signals);
        const tokenMint = enrichedPayload._memeTerminal?.tokenMint || null;
        const { data: inserted, error: insertError } = await supabase
            .from('events')
            .insert([
            {
                payload: enrichedPayload,
                token_mint: tokenMint,
                token_name: enrichedPayload._memeTerminal?.name || enrichedPayload._memeTerminal?.tokenName || null,
                chain: 'Solana',
                signal_count: signals.length
            }
        ])
            .select('id')
            .single();
        if (insertError) {
            console.error('Failed to save event:', insertError);
            return;
        }
        if (inserted?.id && signals.length > 0) {
            const signalRows = signals.map((signal) => ({
                event_id: inserted.id,
                token_mint: tokenMint,
                type: signal.type,
                title: signal.title,
                details: signal.details,
                confidence: signal.confidence,
                metadata: signal.metadata || {}
            }));
            const { error: signalError } = await supabase.from('signals').insert(signalRows);
            if (signalError)
                console.error('Failed to save signals:', signalError);
        }
        if (tokenMint) {
            try {
                await (0, tokenPersistence_1.persistTokenAnalytics)(supabase, enrichedPayload, tokenMint, signals);
            }
            catch (analyticsError) {
                console.error('Failed to persist token analytics:', analyticsError);
            }
        }
        await ably.channels.get('memes:events').publish('event', {
            signature: event.signature,
            slot: event.slot,
            blockTime: event.blockTime,
            signals,
            tokenMint: enrichedPayload._memeTerminal?.tokenMint || null,
            provider: PROVIDER
        });
    }
    catch (error) {
        console.error('Helius stream message error', error);
    }
});
ws.on('close', () => {
    console.warn('Helius stream closed. Reconnect manually or restart worker.');
});
ws.on('error', (error) => {
    console.error('Helius stream error', error);
});
