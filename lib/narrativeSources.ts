const THEME_PATTERNS = {
  ai: /\b(ai|agent|bot|autonomous|llm|machine learning|ml|automation)\b/i,
  politics: /\b(politic|vote|maga|gov|senate|campaign|policy|liberal|conservative|dc|trump|biden)\b/i,
  social: /\b(social|community|twitter|x account|telegram|viral|meme)\b/i
} as const

type NarrativeThemeKey = keyof typeof THEME_PATTERNS

export type SocialNarrativeSummary = {
  twitter: {
    mentions: number
    themes: Record<NarrativeThemeKey, number>
    topHashtags: string[]
  }
  telegram: {
    mentions: number
    themes: Record<NarrativeThemeKey, number>
    messages: number
  }
  sourceNote: string
}

function normalizeText(text: string) {
  return text.replace(/\s+/g, ' ').trim()
}

function countThemes(text: string) {
  const counts: Record<NarrativeThemeKey, number> = { ai: 0, politics: 0, social: 0 }
  const normalized = normalizeText(text)
  Object.entries(THEME_PATTERNS).forEach(([theme, pattern]) => {
    const key = theme as NarrativeThemeKey
    if (pattern.test(normalized)) counts[key] += 1
  })
  return counts
}

function extractHashtags(text: string) {
  return Array.from(new Set((text.match(/#\w+/g) || []).map((tag) => tag.toLowerCase())))
}

async function fetchTwitterSignals(): Promise<SocialNarrativeSummary['twitter']> {
  const bearer = process.env.TWITTER_BEARER_TOKEN || process.env.X_BEARER_TOKEN
  if (!bearer) {
    return { mentions: 0, themes: { ai: 0, politics: 0, social: 0 }, topHashtags: [] }
  }

  const query = encodeURIComponent('(solana OR memecoin OR ai OR bot OR autonomous OR llm OR political OR campaign OR meme) lang:en -is:retweet')
  const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&tweet.fields=text,created_at&max_results=30`

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${bearer}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      return { mentions: 0, themes: { ai: 0, politics: 0, social: 0 }, topHashtags: [] }
    }

    const payload = await response.json()
    const tweets = Array.isArray(payload.data) ? payload.data : []
    const themeCounts = { ai: 0, politics: 0, social: 0 }
    const hashtags: string[] = []

    tweets.forEach((tweet: any) => {
      const text = String(tweet.text || '')
      const counts = countThemes(text)
      Object.entries(counts).forEach(([key, value]) => {
        const themeKey = key as NarrativeThemeKey
        themeCounts[themeKey] += value
      })
      extractHashtags(text).forEach((tag) => {
        if (hashtags.length < 10) hashtags.push(tag)
      })
    })

    return {
      mentions: tweets.length,
      themes: themeCounts,
      topHashtags: Array.from(new Set(hashtags)).slice(0, 6)
    }
  } catch {
    return { mentions: 0, themes: { ai: 0, politics: 0, social: 0 }, topHashtags: [] }
  }
}

async function fetchTelegramSignals(): Promise<SocialNarrativeSummary['telegram']> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) {
    return { mentions: 0, themes: { ai: 0, politics: 0, social: 0 }, messages: 0 }
  }

  try {
    const url = `https://api.telegram.org/bot${botToken}/getUpdates?limit=25`
    const response = await fetch(url)
    if (!response.ok) {
      return { mentions: 0, themes: { ai: 0, politics: 0, social: 0 }, messages: 0 }
    }

    const payload = await response.json()
    const updates = Array.isArray(payload.result) ? payload.result : []
    const themeCounts = { ai: 0, politics: 0, social: 0 }
    let messageCount = 0

    updates.forEach((update: any) => {
      const text = String(update.message?.text || update.channel_post?.text || '')
      if (!text) return
      messageCount += 1
      const counts = countThemes(text)
      Object.entries(counts).forEach(([key, value]) => {
        const themeKey = key as NarrativeThemeKey
        themeCounts[themeKey] += value
      })
    })

    return {
      mentions: messageCount,
      themes: themeCounts,
      messages: messageCount
    }
  } catch {
    return { mentions: 0, themes: { ai: 0, politics: 0, social: 0 }, messages: 0 }
  }
}

export async function fetchSocialNarrativeSignals(): Promise<SocialNarrativeSummary> {
  const [twitter, telegram] = await Promise.all([fetchTwitterSignals(), fetchTelegramSignals()])
  const sources = []
  if (twitter.mentions > 0) sources.push('Twitter/X')
  if (telegram.messages > 0) sources.push('Telegram')
  const sourceNote = sources.length > 0 ? sources.join(' · ') : 'No external social sources configured or available.'

  return {
    twitter,
    telegram,
    sourceNote
  }
}
