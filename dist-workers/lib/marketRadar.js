"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractTokenMintFromPayload = extractTokenMintFromPayload;
exports.calculate24hVolume = calculate24hVolume;
exports.calculateOwnerConcentration = calculateOwnerConcentration;
exports.deriveOwnerAuthorityRisk = deriveOwnerAuthorityRisk;
function extractTokenMintFromPayload(payload) {
    return payload?._memeTerminal?.tokenMint || payload?.meta?.postTokenBalances?.[0]?.mint || payload?.meta?.preTokenBalances?.[0]?.mint || null;
}
function calculate24hVolume(events, tokenMint) {
    let total = 0;
    for (const event of events) {
        const payload = event.payload;
        if (!payload)
            continue;
        const transferAmount = extractTokenTransferAmount(payload, tokenMint);
        total += transferAmount;
    }
    return total;
}
function extractTokenTransferAmount(payload, tokenMint) {
    const instructions = payload.transaction?.message?.instructions ?? [];
    let total = 0;
    for (const inst of instructions) {
        const parsed = inst.parsed;
        if (!parsed || !parsed.info)
            continue;
        const info = parsed.info;
        const amount = parseInt(info.amount ?? info.tokenAmount?.amount ?? '0', 10) || 0;
        const mint = info.mint || info.tokenAmount?.mint || extractTokenMintFromPayload(payload);
        if (mint === tokenMint) {
            total += amount;
        }
    }
    return total;
}
function calculateOwnerConcentration(payload, tokenMint) {
    const balances = payload?.meta?.postTokenBalances ?? []
        .filter((balance) => balance.mint === tokenMint)
        .map((balance) => balance.uiTokenAmount?.uiAmount || 0);
    if (balances.length === 0)
        return 0;
    const total = balances.reduce((sum, v) => sum + v, 0);
    const maxBalance = Math.max(...balances);
    return total > 0 ? (maxBalance / total) * 100 : 0;
}
function deriveOwnerAuthorityRisk(signals) {
    return signals.some((signal) => signal.type === 'owner-authority-change' || signal.type === 'mint-owner-concentration' || signal.type === 'owner-drain');
}
