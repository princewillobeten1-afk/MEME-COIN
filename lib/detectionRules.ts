export type RugSignalType =
  | 'liquidity-pull'
  | 'large-sell'
  | 'owner-drain'
  | 'suspicious-burn'
  | 'suspicious-close'
  | 'whale-swap'
  | 'whale-transfer'
  | 'mint-owner-concentration'
  | 'new-token-mint'
  | 'owner-authority-change'

export type RugSignal = {
  type: RugSignalType
  confidence: number
  title: string
  details: string
  metadata?: Record<string, any>
}

export type HeliusTransactionEvent = {
  signature: string
  slot: number
  blockTime: number
  accountKeys: string[]
  instructions: any[]
  meta: any
  tokenBalances: any[]
  preTokenBalances: any[]
}

const LIQUIDITY_PROGRAMS = [
  'Amm11111111111111111111111111111111111111',
  '4ckmDgGzYp2dUjQh9GTJ3xUR2C2X9xLQ11v1xG1gZph',
  '9WwK9Nhp3Hzm41F3JdB6sHjQyxJgL9rPjrjTsEyM4kHc'
]

const DEX_PROGRAMS = [
  'SwaPp9yP9XWD2bFSE7RHf1T7JQwW2T5MfVvX5W7G1Gq',
  'serumC1gW3GAv6D5vVJ4Zg7JHjzR9Xw1Tbnq3xQjA2W',
  'Port7RjK7n9J2q6vQ4KbE9ZfrE2T8kW9GbBvW1X3Cc'
]

export function evaluateEventSignals(event: HeliusTransactionEvent): RugSignal[] {
  const signals: RugSignal[] = []

  if (detectNewTokenMint(event)) {
    signals.push({
      type: 'new-token-mint',
      confidence: 0.6,
      title: 'New token mint detected',
      details: 'This transaction creates or initializes a new SPL token mint.',
      metadata: { mint: extractTokenMint(event) }
    })
  }

  if (detectLiquidityPull(event)) {
    signals.push({
      type: 'liquidity-pull',
      confidence: 0.88,
      title: 'Liquidity pull detected',
      details: 'A liquidity removal or pool close instruction was found in this transaction.',
      metadata: { programNames: LIQUIDITY_PROGRAMS }
    })
  }

  if (detectLargeSell(event)) {
    signals.push({
      type: 'large-sell',
      confidence: 0.82,
      title: 'Large sell detected',
      details: 'A large token transfer/swap was detected, which may indicate smart money dumping.',
      metadata: { amount: event.meta?.postTokenBalances?.[0]?.uiTokenAmount?.uiAmount }
    })
  }

  if (detectWhaleTransfer(event)) {
    signals.push({
      type: 'whale-transfer',
      confidence: 0.75,
      title: 'Whale transfer detected',
      details: 'A large SPL token or SOL transfer was observed, suggesting smart money movement.',
      metadata: { amount: getLargestTransfer(event) }
    })
  }

  if (detectOwnerDrain(event)) {
    signals.push({
      type: 'owner-drain',
      confidence: 0.78,
      title: 'Owner drain pattern detected',
      details: 'A single authority appears to move large token balances or drain a treasury account.',
      metadata: { owners: getLikelyOwners(event) }
    })
  }

  if (detectOwnerAuthorityChange(event)) {
    signals.push({
      type: 'owner-authority-change',
      confidence: 0.72,
      title: 'Authority change detected',
      details: 'A mint or account authority was changed, which can be a high-risk signal in new token launches.'
    })
  }

  if (detectMintOwnerConcentration(event)) {
    signals.push({
      type: 'mint-owner-concentration',
      confidence: 0.7,
      title: 'Mint owner concentration detected',
      details: 'A new mint has a centralized owner or authority, increasing rug potential.'
    })
  }

  if (detectSuspiciousBurnOrClose(event)) {
    signals.push({
      type: 'suspicious-close',
      confidence: 0.65,
      title: 'Suspicious burn/close detected',
      details: 'This transaction includes a burn, close account, or similar high-risk action.',
    })
  }

  return signals
}

export const evaluateRugSignals = evaluateEventSignals

function getAmount(info: any) {
  if (!info) return 0
  const amount = info.amount ?? info.tokenAmount?.amount ?? info.lamports ?? '0'
  return parseInt(amount, 10) || 0
}

function getLargestTransfer(event: HeliusTransactionEvent) {
  let largest = 0
  event.instructions.forEach((instruction) => {
    const amount = getAmount(instruction.parsed?.info)
    if (amount > largest) largest = amount
  })
  return largest
}

function extractTokenMint(event: HeliusTransactionEvent) {
  return event.tokenBalances[0]?.mint || event.preTokenBalances[0]?.mint || null
}

function getLikelyOwners(event: HeliusTransactionEvent) {
  return event.accountKeys.slice(0, 3)
}

function detectNewTokenMint(event: HeliusTransactionEvent) {
  return event.instructions.some((instruction) => {
    const parsed = instruction.parsed
    return parsed?.type === 'initializeMint' || parsed?.type === 'createMint' || parsed?.type === 'mintTo'
  })
}

function detectLiquidityPull(event: HeliusTransactionEvent) {
  return event.instructions.some((instruction) => {
    const programId = instruction.programId || instruction.programIdIndex
    const parsed = instruction.parsed
    const type = parsed?.type
    return (
      LIQUIDITY_PROGRAMS.includes(programId) ||
      DEX_PROGRAMS.includes(programId) ||
      type === 'withdrawLiquidity' ||
      type === 'removeLiquidity' ||
      type === 'closeAccount' ||
      type === 'burn' ||
      type === 'redeem'
    )
  })
}

function detectLargeSell(event: HeliusTransactionEvent) {
  return event.instructions.some((instruction) => {
    const parsed = instruction.parsed
    const info = parsed?.info
    const amount = getAmount(info)
    return (
      (parsed?.type === 'transfer' && amount > 2_000_000_000) ||
      (parsed?.type === 'swap' && amount > 1_500_000_000) ||
      (parsed?.type === 'transferChecked' && amount > 2_000_000_000)
    )
  })
}

function detectWhaleTransfer(event: HeliusTransactionEvent) {
  return event.instructions.some((instruction) => {
    const parsed = instruction.parsed
    const amount = getAmount(parsed?.info)
    return (
      (parsed?.type === 'transfer' && amount > 5_000_000_000) ||
      (parsed?.type === 'swap' && amount > 3_000_000_000)
    )
  })
}

function detectOwnerDrain(event: HeliusTransactionEvent) {
  const ownerCandidates = getLikelyOwners(event)
  return event.instructions.some((instruction) => {
    const parsed = instruction.parsed
    const info = parsed?.info
    if (!info) return false
    const amount = getAmount(info)
    return (
      ownerCandidates.includes(info.authority || info.source || info.owner) &&
      amount > 2_500_000_000 &&
      ['transfer', 'transferChecked', 'closeAccount'].includes(parsed.type)
    )
  })
}

function detectOwnerAuthorityChange(event: HeliusTransactionEvent) {
  return event.instructions.some((instruction) => {
    const parsed = instruction.parsed
    return parsed?.type === 'setAuthority' || parsed?.type === 'authorize' || parsed?.type === 'setAuthorityChecked'
  })
}

function detectMintOwnerConcentration(event: HeliusTransactionEvent) {
  const mint = extractTokenMint(event)
  return !!mint && !!event.meta?.postTokenBalances?.some((balance: any) => balance.mint === mint && balance.uiTokenAmount?.uiAmount > 0 && balance.uiTokenAmount?.uiAmount < 100)
}

function detectSuspiciousBurnOrClose(event: HeliusTransactionEvent) {
  return event.instructions.some((instruction) => {
    const parsed = instruction.parsed
    return parsed?.type === 'burn' || parsed?.type === 'closeAccount' || parsed?.type === 'closeAccountWithBalance'
  })
}
