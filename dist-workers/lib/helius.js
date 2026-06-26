"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateHeliusWebhook = validateHeliusWebhook;
exports.parseHeliusTransaction = parseHeliusTransaction;
exports.enrichHeliusPayloadWithSignals = enrichHeliusPayloadWithSignals;
const crypto_1 = require("crypto");
function validateHeliusWebhook(req, rawBody) {
    const secret = process.env.HELIUS_WEBHOOK_SECRET;
    if (!secret) {
        console.warn('HELIUS_WEBHOOK_SECRET is not configured');
        return false;
    }
    const signature = req.headers['x-helius-signature'];
    if (typeof signature !== 'string' || signature.length === 0)
        return false;
    const computed = (0, crypto_1.createHmac)('sha256', secret).update(rawBody).digest('hex');
    try {
        return (0, crypto_1.timingSafeEqual)(Buffer.from(computed, 'hex'), Buffer.from(signature, 'hex'));
    }
    catch {
        return false;
    }
}
function parseHeliusTransaction(payload) {
    const event = {
        signature: payload.signature,
        slot: payload.slot,
        blockTime: payload.blockTime,
        accountKeys: payload.transaction?.message?.accountKeys ?? [],
        instructions: payload.transaction?.message?.instructions ?? [],
        meta: payload.meta ?? {},
        tokenBalances: payload.meta?.postTokenBalances ?? [],
        preTokenBalances: payload.meta?.preTokenBalances ?? []
    };
    return event;
}
function enrichHeliusPayloadWithSignals(payload, signals) {
    const tokenMint = extractTokenMint(payload);
    return {
        ...payload,
        _memeTerminal: {
            signals,
            tokenMint,
            receivedAt: new Date().toISOString()
        }
    };
}
function extractTokenMint(payload) {
    const post = payload.meta?.postTokenBalances ?? [];
    const pre = payload.meta?.preTokenBalances ?? [];
    return post[0]?.mint || pre[0]?.mint || null;
}
