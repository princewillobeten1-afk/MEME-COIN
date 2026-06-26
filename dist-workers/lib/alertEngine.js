"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateAlertCondition = evaluateAlertCondition;
function evaluateAlertCondition(alert, event) {
    const condition = alert.condition;
    const tokenMint = condition.tokenMint;
    const eventToken = event._memeTerminal?.tokenMint ?? event.payload?._memeTerminal?.tokenMint;
    if (tokenMint) {
        if (!eventToken) {
            return false;
        }
        if (tokenMint !== eventToken) {
            return false;
        }
    }
    const signals = event.signals ?? event._memeTerminal?.signals ?? [];
    if (condition.type === 'signal') {
        return signals.some((signal) => {
            return (signal.type === condition.signalType &&
                (condition.minConfidence == null || signal.confidence >= condition.minConfidence));
        });
    }
    if (condition.type === 'whale_transfer') {
        return signals.some((signal) => signal.type === 'whale-transfer');
    }
    if (condition.type === 'owner_authority') {
        return signals.some((signal) => signal.type === 'owner-authority-change' || signal.type === 'owner-drain');
    }
    if (condition.type === 'volume') {
        const volume = event._memeTerminal?.volume24h ?? 0;
        return condition.minVolume24h != null && volume >= condition.minVolume24h;
    }
    if (condition.type === 'owner_concentration') {
        const concentration = event._memeTerminal?.ownerConcentration ?? 0;
        return condition.maxOwnerConcentration != null && concentration >= condition.maxOwnerConcentration;
    }
    return false;
}
