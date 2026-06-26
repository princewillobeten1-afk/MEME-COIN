import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'
import { getAblyRest } from '../../lib/ablyClient'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end('Method Not Allowed')
  }

  const payload = req.body

  // Basic validation — in production verify Helius/QuickNode signature
  if (!payload) return res.status(400).json({ error: 'empty payload' })

  try {
    // Persist event to Supabase (server)
    const supabase = createServerSupabase()
    const { data, error } = await supabase.from('events').insert([{ payload }])
    if (error) console.error('supabase insert error', error)

    // Publish to Ably channel for realtime frontend
    const ably = getAblyRest()
    await ably.channels.get('memes:events').publish('event', payload)

    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'server error' })
  }
}
