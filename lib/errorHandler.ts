import { NextApiResponse } from 'next'
import { Logger } from './logger'

export class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export const ErrorCodes = {
  // Client errors (4xx)
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,

  // Server errors (5xx)
  INTERNAL_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  SERVICE_UNAVAILABLE: 503,
}

export const ErrorMessages = {
  INVALID_INPUT: 'Invalid input provided',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  DATABASE_ERROR: 'Database error',
  EXTERNAL_API_ERROR: 'External API error',
  RATE_LIMITED: 'Too many requests',
  INTERNAL_ERROR: 'Internal server error',
}

/**
 * Handle API errors and send standardized response
 */
export function handleError(
  error: any,
  res: NextApiResponse,
  logger?: Logger,
  context?: string
) {
  if (logger && context) {
    logger.error(`${context}:`, error)
  }

  // Handle APIError instances
  if (error instanceof APIError) {
    return res.status(error.statusCode).json({
      error: error.message,
      details: error.details,
    })
  }

  // Handle database errors
  if (error?.code === '42P01') {
    // Table doesn't exist
    return res.status(500).json({
      error: 'Database schema error',
      message: 'Required tables not found. Run `npm run init-db`',
    })
  }

  if (error?.code?.startsWith('42')) {
    // PostgreSQL syntax/permission error
    return res.status(500).json({
      error: ErrorMessages.DATABASE_ERROR,
      message: process.env.NODE_ENV === 'development' ? error.message : undefined,
    })
  }

  // Handle validation errors
  if (error?.details) {
    return res.status(400).json({
      error: ErrorMessages.INVALID_INPUT,
      details: error.details,
    })
  }

  // Default: 500 server error
  return res.status(500).json({
    error: ErrorMessages.INTERNAL_ERROR,
    message: process.env.NODE_ENV === 'development' ? error?.message : undefined,
  })
}

/**
 * Wrapper to safely execute async API handlers with error handling
 */
export function withErrorHandling(
  handler: (req: any, res: NextApiResponse) => Promise<void>,
  logger?: Logger
) {
  return async (req: any, res: NextApiResponse) => {
    try {
      return await handler(req, res)
    } catch (error) {
      const context = `${req.method} ${req.url}`
      handleError(error, res, logger, context)
    }
  }
}

/**
 * Throw formatted API error
 */
export function throwError(
  statusCode: number,
  message: string,
  details?: any
): never {
  throw new APIError(statusCode, message, details)
}

/**
 * Validate required fields and throw error if missing
 */
export function requireFields(
  obj: any,
  fields: string[],
  message: string = 'Missing required fields'
) {
  const missing = fields.filter((field) => !(field in obj))
  if (missing.length > 0) {
    throwError(400, message, { missing })
  }
}

/**
 * Respond with success JSON
 */
export function respondSuccess(
  res: NextApiResponse,
  data: any,
  statusCode: number = 200
) {
  return res.status(statusCode).json({
    success: true,
    data,
  })
}

/**
 * Respond with error JSON
 */
export function respondError(
  res: NextApiResponse,
  statusCode: number,
  message: string,
  details?: any
) {
  return res.status(statusCode).json({
    success: false,
    error: message,
    details,
  })
}

/**
 * Respond with paginated data
 */
export function respondPaginated(
  res: NextApiResponse,
  data: any[],
  page: number,
  pageSize: number,
  total: number
) {
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      page,
      pageSize,
      total,
      pages: Math.ceil(total / pageSize),
    },
  })
}
