import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'
import { getAblyRest } from '../../lib/ablyClient'
import { validateHeliusWebhook, parseHeliusTransaction, enrichHeliusPayloadWithSignals } from '../../lib/helius'
import { evaluateEventSignals } from '../../lib/detectionRules'
import { persistTokenAnalytics } from '../../lib/tokenPersistence'

export const config = {
  api: {
    bodyParser: false
  }
}

async function getRawBody(req: NextApiRequest) {
  const chunks: Uint8Array[] = []
  for await (const chunk of req as any) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end('Method Not Allowed')
  }

  const rawBody = await getRawBody(req)
  if (!rawBody) return res.status(400).json({ error: 'empty payload' })

  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch (error) {
    return res.status(400).json({ error: 'invalid json payload' })
  }

  if (!validateHeliusWebhook(req, rawBody)) {
    return res.status(401).json({ error: 'invalid webhook signature' })
  }

  const event = parseHeliusTransaction(payload)
  const signals = evaluateEventSignals(event)
  const enrichedPayload = enrichHeliusPayloadWithSignals(payload, signals)
  const tokenMint = enrichedPayload._memeTerminal?.tokenMint || null

  try {
    const supabase = createServerSupabase()
    const { data: insertedEvent, error: insertError } = await supabase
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
      .single()

    if (insertError) {
      console.error('supabase insert error', insertError)
      return res.status(500).json({ error: 'event storage failed' })
    }

    if (insertedEvent?.id && signals.length > 0) {
      const signalRows = signals.map((signal) => ({
        event_id: insertedEvent.id,
        token_mint: tokenMint,
        type: signal.type,
        title: signal.title,
        details: signal.details,
        confidence: signal.confidence,
        metadata: signal.metadata ?? {}
      }))
      const { error: signalError } = await supabase.from('signals').insert(signalRows)
      if (signalError) console.error('supabase signals insert error', signalError)
    }

    if (tokenMint) {
      try {
        await persistTokenAnalytics(supabase, enrichedPayload, tokenMint, signals)
      } catch (analyticsError) {
        console.error('Failed to persist token analytics', analyticsError)
      }
    }

    const ably = getAblyRest()
    await ably.channels.get('memes:events').publish('event', {
      signature: event.signature,
      slot: event.slot,
      blockTime: event.blockTime,
      signals,
      tokenMint: enrichedPayload._memeTerminal?.tokenMint || null
    })

    return res.status(200).json({ ok: true, signals })
  } catch (err) {
    console.error('helius webhook error', err)
    return res.status(500).json({ error: 'server error' })
  }
}
