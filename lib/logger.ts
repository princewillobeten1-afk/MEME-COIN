import { NextApiRequest, NextApiResponse } from 'next'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVELS: { [key in LogLevel]: number } = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const LOG_COLORS = {
  debug: '\x1b[36m', // Cyan
  info: '\x1b[32m', // Green
  warn: '\x1b[33m', // Yellow
  error: '\x1b[31m', // Red
  reset: '\x1b[0m',
}

export class Logger {
  private level: LogLevel
  private context: string

  constructor(context: string = 'App', level?: LogLevel) {
    this.context = context
    this.level = (level || process.env.LOG_LEVEL || 'info') as LogLevel
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] >= LOG_LEVELS[this.level]
  }

  private formatMessage(level: LogLevel, message: string, data?: any): string {
    const timestamp = new Date().toISOString()
    const color = LOG_COLORS[level]
    const reset = LOG_COLORS.reset

    let output = `${color}[${timestamp}] [${this.context}] [${level.toUpperCase()}]${reset} ${message}`

    if (data) {
      try {
        output += ` ${JSON.stringify(data, null, 2)}`
      } catch {
        output += ` ${String(data)}`
      }
    }

    return output
  }

  debug(message: string, data?: any) {
    if (this.shouldLog('debug')) {
      console.log(this.formatMessage('debug', message, data))
    }
  }

  info(message: string, data?: any) {
    if (this.shouldLog('info')) {
      console.log(this.formatMessage('info', message, data))
    }
  }

  warn(message: string, data?: any) {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message, data))
    }
  }

  error(message: string, data?: any) {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage('error', message, data))
    }
  }
}

/**
 * Create logger instance with context
 */
export function createLogger(context: string): Logger {
  return new Logger(context)
}

/**
 * Log HTTP request/response
 */
export function logRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  logger: Logger
) {
  const method = req.method
  const path = req.url
  const statusCode = res.statusCode

  logger.info(`${method} ${path}`, {
    statusCode,
    ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
  })
}

/**
 * Log API error with context
 */
export function logError(
  error: any,
  context: string,
  logger: Logger,
  additionalData?: any
) {
  const message = error?.message || String(error)
  const stack = error?.stack

  logger.error(`${context}: ${message}`, {
    stack,
    ...additionalData,
  })
}

/**
 * Middleware to log all requests
 */
export function withRequestLogging(logger: Logger) {
  return (req: NextApiRequest, res: NextApiResponse, next: () => void) => {
    const start = Date.now()

    // Intercept res.end to log after response
    const originalEnd = res.end as any

    ;(res as any).end = function (...args: any[]) {
      const duration = Date.now() - start
      logger.info(`${req.method} ${req.url}`, {
        statusCode: res.statusCode,
        duration: `${duration}ms`,
      })
      return originalEnd.apply(this, args)
    }

    next()
  }
}
