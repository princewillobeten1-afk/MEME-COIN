import type { NextApiRequest, NextApiResponse } from 'next'
import { createServerSupabase } from '../../lib/supabaseClient'
import { fetchSocialNarrativeSignals } from '../../lib/narrativeSources'

const defaultThemes = [
  {
    key: 'ai-agent-coins',
    title: 'AI agent coins',
    summary: 'Tokens linked to bot-driven narratives, AI tooling, and autonomous launch chatter.',
    traction: 0,
    source: 'On-chain momentum',
    momentum: 'Emerging',
    evidence: []
  },
  {
    key: 'political-memes',
    title: 'Political memes',
    summary: 'Narratives centered on politics, campaigns, and culture that could lead narrative-driven volume.',
    traction: 0,
    source: 'On-chain momentum',
    momentum: 'Emerging',
    evidence: []
  },
  {
    key: 'whale-driven-narratives',
    title: 'Whale-driven narratives',
    summary: 'Large wallet flow is shaping emerging themes and signaling early pressure before price moves.',
    traction: 0,
    source: 'On-chain whale signals',
    momentum: 'Low',
    evidence: []
  },
  {
    key: 'social-signal-pulse',
    title: 'Social signal pulse',
    summary: 'Narrative clusters that are gaining early traction in chatter and on-chain activity.',
    traction: 0,
    source: 'Synthesized social + on-chain',
    momentum: 'Quiet',
    evidence: []
  }
]

function isMissingTableError(error: any) {
  return !!(
    error?.message?.includes('Could not find the table') ||
    error?.message?.includes('schema cache') ||
    error?.code === 'PGRST205'
  )
}

function buildMomentum(value: number, thresholds: number[]) {
  if (value >= thresholds[1]) return 'High'
  if (value >= thresholds[0]) return 'Moderate'
  if (value > 0) return 'Emerging'
  return 'Quiet'
}

function normalizeText(value: string | null | undefined) {
  return String(value || '').trim()
}

function matchesPattern(value: string, pattern: RegExp) {
  return pattern.test(normalizeText(value))
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const supabase = createServerSupabase()

  const [{ data: metadata, error: metadataError }, { data: recentSignals, error: recentSignalsError }] = await Promise.all([
    supabase.from('token_metadata').select('*'),
    supabase.from('signals').select('type,metadata,created_at').gte('created_at', new Date(Date.now() - 1000 * 60 * 60).toISOString())
  ])

  if ((metadataError && !isMissingTableError(metadataError)) || (recentSignalsError && !isMissingTableError(recentSignalsError))) {
    return res.status(500).json({ error: metadataError?.message || recentSignalsError?.message })
  }

  const socialSummary = await fetchSocialNarrativeSignals()

  if (metadataError || recentSignalsError) {
    return res.status(200).json({ themes: defaultThemes, socialSummary, sourceNote: 'Supabase schema or signal tables are not initialized.' })
  }

  const allMetadata = metadata ?? []
  const aiPattern = /\b(ai|agent|bot|autonomous|llm|machine learning|ml|automation|genai|openai)\b/i
  const politicsPattern = /\b(politic|vote|maga|gov|senate|campaign|policy|liberal|conservative|dc|trump|biden)\b/i
  const socialPattern = /\b(social|community|twitter|x account|telegram|viral|meme|discord)\b/i

  const aiTokens = allMetadata.filter((item: any) => aiPattern.test(`${item.name || ''} ${item.symbol || ''} ${item.twitter_handle || ''} ${item.telegram_group || ''}`))
  const politicsTokens = allMetadata.filter((item: any) => politicsPattern.test(`${item.name || ''} ${item.symbol || ''} ${item.twitter_handle || ''} ${item.telegram_group || ''}`))
  const socialTokens = allMetadata.filter((item: any) => socialPattern.test(`${item.name || ''} ${item.symbol || ''} ${item.twitter_handle || ''} ${item.telegram_group || ''}`))

  const whaleSignalCount = (recentSignals ?? []).filter((signal: any) => ['whale-transfer', 'large-sell', 'whale-swap'].includes(signal.type)).length
  const tokenSignalCount = (recentSignals ?? []).filter((signal: any) => ['new-token-mint', 'owner-authority-change', 'mint-owner-concentration', 'owner-drain'].includes(signal.type)).length

  const twitterThemes = socialSummary.twitter.themes
  const telegramThemes = socialSummary.telegram.themes

  const themes = [
    {
      key: 'ai-agent-coins',
      title: 'AI agent coins',
      summary: 'Tokens linked to bot-driven narratives, AI tooling, and autonomous launch chatter.',
      traction: aiTokens.length + (twitterThemes.ai ?? 0) + (telegramThemes.ai ?? 0),
      source: [socialSummary.twitter.mentions > 0 ? 'Twitter/X' : null, socialSummary.telegram.messages > 0 ? 'Telegram' : null, 'On-chain'].filter(Boolean).join(' · '),
      momentum: buildMomentum(aiTokens.length + (twitterThemes.ai ?? 0) + (telegramThemes.ai ?? 0), [2, 5]),
      evidence: [
        aiTokens.slice(0, 3).map((row: any) => row.symbol || row.name).filter(Boolean).join(', '),
        ...(socialSummary.twitter.topHashtags.length ? [`#${socialSummary.twitter.topHashtags.join(' #')}`] : [])
      ].filter(Boolean)
    },
    {
      key: 'political-memes',
      title: 'Political memes',
      summary: 'Narratives centered on politics, campaigns, and culture that could lead narrative-driven volume.',
      traction: politicsTokens.length + (twitterThemes.politics ?? 0) + (telegramThemes.politics ?? 0),
      source: [socialSummary.twitter.mentions > 0 ? 'Twitter/X' : null, socialSummary.telegram.messages > 0 ? 'Telegram' : null, 'On-chain'].filter(Boolean).join(' · '),
      momentum: buildMomentum(politicsTokens.length + (twitterThemes.politics ?? 0) + (telegramThemes.politics ?? 0), [1, 4]),
      evidence: [
        politicsTokens.slice(0, 3).map((row: any) => row.symbol || row.name).filter(Boolean).join(', '),
        ...(socialSummary.twitter.topHashtags.length ? [`#${socialSummary.twitter.topHashtags.join(' #')}`] : [])
      ].filter(Boolean)
    },
    {
      key: 'whale-driven-narratives',
      title: 'Whale-driven narratives',
      summary: 'Large wallet flow is shaping emerging themes and signaling early pressure before price moves.',
      traction: whaleSignalCount,
      source: 'On-chain whale signals',
      momentum: buildMomentum(whaleSignalCount, [3, 8]),
      evidence: [`${whaleSignalCount} whale signals in the last hour`, `${tokenSignalCount} token risk signals`].filter(Boolean)
    },
    {
      key: 'social-signal-pulse',
      title: 'Social signal pulse',
      summary: 'Narrative clusters that are gaining early traction in chatter and on-chain activity.',
      traction: socialSummary.twitter.mentions + socialSummary.telegram.messages,
      source: socialSummary.sourceNote,
      momentum: buildMomentum(socialSummary.twitter.mentions + socialSummary.telegram.messages, [3, 7]),
      evidence: [
        socialSummary.twitter.topHashtags.length ? `Twitter: ${socialSummary.twitter.topHashtags.join(', ')}` : null,
        `Telegram messages: ${socialSummary.telegram.messages}`
      ].filter(Boolean)
    }
  ]

  return res.status(200).json({ themes, socialSummary, onChainSummary: { aiTokens: aiTokens.length, politicsTokens: politicsTokens.length, whaleSignalCount } })
}
