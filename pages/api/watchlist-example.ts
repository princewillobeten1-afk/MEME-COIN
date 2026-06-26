import { NextApiRequest, NextApiResponse } from 'next'
import { createLogger } from '@/lib/logger'
import { authenticateRequest, AuthenticatedRequest } from '@/lib/auth'
import { validateInput } from '@/lib/validation'
import { getClientIP, getRateLimitInfo } from '@/lib/rateLimiter'
import { respondSuccess, respondError, handleError } from '@/lib/errorHandler'
import { createClient } from '@supabase/supabase-js'

const logger = createLogger('WatchlistAPI')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

/**
 * GET /api/watchlist - Get user's watchlist
 * POST /api/watchlist - Create watchlist
 * DELETE /api/watchlist - Delete watchlist
 * 
 * Example of best practices:
 * ✅ Authentication required
 * ✅ Input validation
 * ✅ Rate limiting
 * ✅ Error handling
 * ✅ Structured logging
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  const auth = await authenticateRequest(req)
  if (!auth) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = auth.userId

  // Apply rate limiting
  const clientIP = getClientIP(req as any)
  const rateLimit = getRateLimitInfo(clientIP)
  if (rateLimit && rateLimit.count > 30) {
    return res.status(429).json({ error: 'Rate limit exceeded' })
  }

  // Log request
  logger.info(`${req.method} /api/watchlist`, { userId })

  try {
    if (req.method === 'GET') {
      return await handleGet(req, res, userId)
    } else if (req.method === 'POST') {
      return await handlePost(req, res, userId)
    } else if (req.method === 'DELETE') {
      return await handleDelete(req, res, userId)
    } else {
      return respondError(res, 405, 'Method not allowed')
    }
  } catch (error) {
    handleError(error, res, logger, `${req.method} /api/watchlist`)
  }
}

export default handler


/**
 * GET - Retrieve user's watchlists
 * Query: ?id={watchlistId} (optional, get specific watchlist)
 */
async function handleGet(
  req: AuthenticatedRequest,
  res: NextApiResponse,
  userId: string
) {
  try {
    const { id } = req.query

    // Validate optional watchlist ID
    if (id) {
      const validation = validateInput({ id }, [{ field: 'id', type: 'uuid', required: true }])
      if (!validation.valid) {
        return respondError(res, 400, 'Validation error', validation.errors)
      }
    }

    let data: any
    let error: any

    if (id) {
      // Fetch specific watchlist
      const result = await supabase
        .from('watchlists')
        .select('*')
        .eq('user_id', userId)
        .eq('id', id as string)
        .single()

      data = result.data
      error = result.error
    } else {
      // Fetch all watchlists
      const result = await supabase
        .from('watchlists')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      data = result.data
      error = result.error
    }

    if (error) {
      logger.error('Database error', { error, userId })
      throw error
    }

    if (id && !data) {
      return respondError(res, 404, 'Watchlist not found')
    }

    logger.info('Watchlists retrieved', {
      userId,
      count: Array.isArray(data) ? data.length : 1,
    })

    return respondSuccess(res, data)
  } catch (error) {
    throw error
  }
}

/**
 * POST - Create new watchlist
 * Body: { name, description?, mints?: string[], isPublic?: boolean }
 */
async function handlePost(
  req: AuthenticatedRequest,
  res: NextApiResponse,
  userId: string
) {
  try {
    const { name, description, mints, isPublic } = req.body

    // Validate input
    const validation = validateInput(req.body, [
      { field: 'name', type: 'string', required: true, min: 1, max: 256 },
      { field: 'description', type: 'string', max: 1000 },
      { field: 'mints', type: 'array' },
      { field: 'isPublic', type: 'boolean' },
    ])

    if (!validation.valid) {
      return respondError(res, 400, 'Validation error', validation.errors)
    }

    // Validate each mint is solana address format
    if (mints && Array.isArray(mints)) {
      const invalidMints = mints.filter((m) => !isValidSolanaMint(m))
      if (invalidMints.length > 0) {
        return respondError(res, 400, 'Invalid mint addresses', { invalidMints })
      }
    }

    // Insert watchlist
    const { data, error } = await supabase
      .from('watchlists')
      .insert({
        user_id: userId,
        name,
        description: description || null,
        mints: mints || [],
        is_public: isPublic || false,
      })
      .select()
      .single()

    if (error) {
      logger.error('Insert error', { error, userId })
      throw error
    }

    logger.info('Watchlist created', {
      userId,
      watchlistId: data.id,
      mintCount: mints?.length || 0,
    })

    return respondSuccess(res, data, 201)
  } catch (error) {
    throw error
  }
}

/**
 * DELETE - Remove watchlist
 * Query: ?id={watchlistId}
 */
async function handleDelete(
  req: AuthenticatedRequest,
  res: NextApiResponse,
  userId: string
) {
  try {
    const { id } = req.query

    // Validate watchlist ID
    const validation = validateInput({ id }, [{ field: 'id', type: 'uuid', required: true }])
    if (!validation.valid) {
      return respondError(res, 400, 'Validation error', validation.errors)
    }

    // Verify ownership before deleting
    const { data: watchlist, error: fetchError } = await supabase
      .from('watchlists')
      .select('user_id')
      .eq('id', id as string)
      .single()

    if (fetchError || !watchlist) {
      return respondError(res, 404, 'Watchlist not found')
    }

    if (watchlist.user_id !== userId) {
      return respondError(res, 403, 'Not authorized to delete this watchlist')
    }

    // Delete watchlist
    const { error } = await supabase.from('watchlists').delete().eq('id', id as string)

    if (error) {
      logger.error('Delete error', { error, userId })
      throw error
    }

    logger.info('Watchlist deleted', { userId, watchlistId: id })

    return respondSuccess(res, { success: true })
  } catch (error) {
    throw error
  }
}

/**
 * Validate Solana mint format (base58, 43-44 characters)
 */
function isValidSolanaMint(mint: string): boolean {
  const base58Regex = /^[1-9A-HJ-NP-Z]{43,44}$/
  return base58Regex.test(mint)
}
