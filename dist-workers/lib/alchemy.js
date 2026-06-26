"use strict";
// Lightweight Alchemy adapter: parse incoming Alchemy payloads
// and normalize them to the same shape used elsewhere in the project.
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAlchemyTransaction = parseAlchemyTransaction;
exports.enrichAlchemyPayloadWithSignals = enrichAlchemyPayloadWithSignals;
function parseAlchemyTransaction(payload) {
    // Alchemy payload shapes may vary depending on subscription type.
    // This function defensively extracts common fields used by detectors.
    const signature = payload.signature || payload.hash || payload.transactionHash || null;
    const slot = payload.slot || payload.confirmation || null;
    const blockTime = payload.blockTime || payload.timestamp || null;
    // Try to find account keys and instructions in common locations
    const accountKeys = payload.transaction?.message?.accountKeys || payload.accountKeys || [];
    const instructions = payload.transaction?.message?.instructions || payload.instructions || [];
    const meta = payload.meta || payload.receipt || payload.transaction?.meta || {};
    // Token balances: try common fields used by other parsers
    const tokenBalances = meta?.postTokenBalances || meta?.tokenBalances || [];
    const preTokenBalances = meta?.preTokenBalances || [];
    return {
        signature,
        slot,
        blockTime,
        accountKeys,
        instructions,
        meta,
        tokenBalances,
        preTokenBalances
    };
}
function enrichAlchemyPayloadWithSignals(payload, signals) {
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
    const meta = payload.meta || payload.receipt || {};
    const post = meta?.postTokenBalances || meta?.tokenBalances || [];
    const pre = meta?.preTokenBalances || [];
    return post[0]?.mint || pre[0]?.mint || null;
}
