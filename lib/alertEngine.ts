import type { RugSignal } from './detectionRules'

type AlertCondition = {
  type: 'signal' | 'whale_transfer' | 'owner_authority' | 'volume' | 'owner_concentration'
  tokenMint?: string
  signalType?: string
  minConfidence?: number
  minVolume24h?: number
  maxOwnerConcentration?: number
}

export type AlertDefinition = {
  id: string
  user_id: string
  name: string
  condition: AlertCondition
  is_active: boolean
}

export function evaluateAlertCondition(alert: AlertDefinition, event: any): boolean {
  const condition = alert.condition
  const tokenMint = condition.tokenMint
  const eventToken = event._memeTerminal?.tokenMint ?? event.payload?._memeTerminal?.tokenMint

  if (tokenMint) {
    if (!eventToken) {
      return false
    }
    if (tokenMint !== eventToken) {
      return false
    }
  }

  const signals: RugSignal[] = event.signals ?? event._memeTerminal?.signals ?? []

  if (condition.type === 'signal') {
    return signals.some((signal) => {
      return (
        signal.type === condition.signalType &&
        (condition.minConfidence == null || signal.confidence >= condition.minConfidence)
      )
    })
  }

  if (condition.type === 'whale_transfer') {
    return signals.some((signal) => signal.type === 'whale-transfer')
  }

  if (condition.type === 'owner_authority') {
    return signals.some((signal) => signal.type === 'owner-authority-change' || signal.type === 'owner-drain')
  }

  if (condition.type === 'volume') {
    const volume = event._memeTerminal?.volume24h ?? 0
    return condition.minVolume24h != null && volume >= condition.minVolume24h
  }

  if (condition.type === 'owner_concentration') {
    const concentration = event._memeTerminal?.ownerConcentration ?? 0
    return condition.maxOwnerConcentration != null && concentration >= condition.maxOwnerConcentration
  }

  return false
}
