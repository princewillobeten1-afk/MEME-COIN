import type { NextApiRequest } from 'next'
import { createHmac, timingSafeEqual } from 'crypto'
import type { RugSignal, HeliusTransactionEvent } from './detectionRules'

export function validateHeliusWebhook(req: NextApiRequest, rawBody: string): boolean {
  const secret = process.env.HELIUS_WEBHOOK_SECRET
  if (!secret) {
    console.warn('HELIUS_WEBHOOK_SECRET is not configured')
    return false
  }

  const signature = req.headers['x-helius-signature']
  if (typeof signature !== 'string' || signature.length === 0) return false

  const computed = createHmac('sha256', secret).update(rawBody).digest('hex')
  try {
    return timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(signature, 'hex'))
  } catch {
    return false
  }
}

export function parseHeliusTransaction(payload: any): HeliusTransactionEvent {
  const event: HeliusTransactionEvent = {
    signature: payload.signature,
    slot: payload.slot,
    blockTime: payload.blockTime,
    accountKeys: payload.transaction?.message?.accountKeys ?? [],
    instructions: payload.transaction?.message?.instructions ?? [],
    meta: payload.meta ?? {},
    tokenBalances: payload.meta?.postTokenBalances ?? [],
    preTokenBalances: payload.meta?.preTokenBalances ?? []
  }
  return event
}

export function enrichHeliusPayloadWithSignals(payload: any, signals: RugSignal[]) {
  const tokenMint = extractTokenMint(payload)
  return {
    ...payload,
    _memeTerminal: {
      signals,
      tokenMint,
      receivedAt: new Date().toISOString()
    }
  }
}

function extractTokenMint(payload: any) {
  const post = payload.meta?.postTokenBalances ?? []
  const pre = payload.meta?.preTokenBalances ?? []
  return post[0]?.mint || pre[0]?.mint || null
}
