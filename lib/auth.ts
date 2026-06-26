import { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

export interface AuthenticatedRequest extends NextApiRequest {
  userId?: string
  email?: string
}

/**
 * Middleware to verify JWT token from Authorization header
 * Extracts userId and email from token and adds to request object
 */
export async function authenticateRequest(
  req: AuthenticatedRequest
): Promise<{ userId: string; email: string } | null> {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.slice(7)

    // Verify token with Supabase
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token)

    if (error || !user) {
      return null
    }

    req.userId = user.id
    req.email = user.email

    return { userId: user.id, email: user.email || '' }
  } catch (err) {
    console.error('Auth error:', err)
    return null
  }
}

/**
 * Middleware wrapper for protected API routes
 * Returns 401 if no valid auth token provided
 */
export function withAuth(
  handler: (
    req: AuthenticatedRequest,
    res: NextApiResponse
  ) => Promise<void> | void
) {
  return async (req: AuthenticatedRequest, res: NextApiResponse) => {
    const auth = await authenticateRequest(req)

    if (!auth) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or missing authentication token',
      })
    }

    return handler(req, res)
  }
}

/**
 * Middleware wrapper for webhook validation
 * Verifies HMAC signature from header
 */
export function withWebhookValidation(
  handler: (
    req: NextApiRequest,
    res: NextApiResponse
  ) => Promise<void> | void,
  secretHeader: string = 'x-webhook-signature'
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const signature = req.headers[secretHeader] as string
    const secret = process.env.WEBHOOK_SIGNING_SECRET

    if (!signature || !secret) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing webhook signature or secret',
      })
    }

    // Validate HMAC signature
    const crypto = require('crypto')
    const bodyString = JSON.stringify(req.body)
    const hash = crypto
      .createHmac('sha256', secret)
      .update(bodyString)
      .digest('hex')

    // Timing-safe comparison
    if (!crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signature))) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid webhook signature',
      })
    }

    return handler(req, res)
  }
}

/**
 * Extract and validate userId from query, with fallback to auth token
 * For backward compatibility during migration to full auth
 */
export async function getUserId(req: AuthenticatedRequest): Promise<string | null> {
  // First try authenticated user from token
  const auth = await authenticateRequest(req)
  if (auth?.userId) {
    return auth.userId
  }

  // Fallback to query parameter (deprecated, less secure)
  const userId = req.query.userId as string
  if (userId && isValidUUID(userId)) {
    return userId
  }

  return null
}

/**
 * Validate UUID format
 */
export function isValidUUID(value: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return uuidRegex.test(value)
}
