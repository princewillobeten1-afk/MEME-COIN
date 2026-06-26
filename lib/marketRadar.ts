import type { HeliusTransactionEvent } from './detectionRules'

export type MarketRadarMetric = {
  tokenMint: string
  volume24h: number
  ownerConcentration: number
  signalCount: number
  lastSignal: string | null
  ownerAuthorityRisk: boolean
}

export function extractTokenMintFromPayload(payload: any): string | null {
  return payload?._memeTerminal?.tokenMint || payload?.meta?.postTokenBalances?.[0]?.mint || payload?.meta?.preTokenBalances?.[0]?.mint || null
}

export function calculate24hVolume(events: any[], tokenMint: string): number {
  let total = 0
  for (const event of events) {
    const payload = event.payload
    if (!payload) continue
    const transferAmount = extractTokenTransferAmount(payload, tokenMint)
    total += transferAmount
  }
  return total
}

function extractTokenTransferAmount(payload: any, tokenMint: string): number {
  const instructions = payload.transaction?.message?.instructions ?? []
  let total = 0
  for (const inst of instructions) {
    const parsed = inst.parsed
    if (!parsed || !parsed.info) continue
    const info = parsed.info
    const amount = parseInt(info.amount ?? info.tokenAmount?.amount ?? '0', 10) || 0
    const mint = info.mint || info.tokenAmount?.mint || extractTokenMintFromPayload(payload)
    if (mint === tokenMint) {
      total += amount
    }
  }
  return total
}

export function calculateOwnerConcentration(payload: any, tokenMint: string): number {
  const balances = payload?.meta?.postTokenBalances ?? []
    .filter((balance: any) => balance.mint === tokenMint)
    .map((balance: any) => balance.uiTokenAmount?.uiAmount || 0)

  if (balances.length === 0) return 0

  const total = balances.reduce((sum: number, v: number) => sum + v, 0)
  const maxBalance = Math.max(...balances)
  return total > 0 ? (maxBalance / total) * 100 : 0
}

export function deriveOwnerAuthorityRisk(signals: any[]): boolean {
  return signals.some((signal) => signal.type === 'owner-authority-change' || signal.type === 'mint-owner-concentration' || signal.type === 'owner-drain')
}
