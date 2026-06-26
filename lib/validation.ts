import { NextApiResponse } from 'next'

export interface ValidationRule {
  field: string
  type: 'string' | 'number' | 'boolean' | 'uuid' | 'email' | 'array'
  required?: boolean
  min?: number
  max?: number
  pattern?: RegExp
  message?: string
}

/**
 * Validate request body against rules
 * Returns { valid: boolean, errors: string[] }
 */
export function validateInput(
  data: any,
  rules: ValidationRule[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  for (const rule of rules) {
    const value = data[rule.field]

    // Check required
    if (rule.required && (value === undefined || value === null || value === '')) {
      errors.push(`${rule.field} is required`)
      continue
    }

    if (value === undefined || value === null || value === '') {
      continue // Skip optional fields
    }

    // Type validation
    if (rule.type === 'string' && typeof value !== 'string') {
      errors.push(`${rule.field} must be a string`)
      continue
    }

    if (rule.type === 'number' && typeof value !== 'number') {
      errors.push(`${rule.field} must be a number`)
      continue
    }

    if (rule.type === 'boolean' && typeof value !== 'boolean') {
      errors.push(`${rule.field} must be a boolean`)
      continue
    }

    if (rule.type === 'array' && !Array.isArray(value)) {
      errors.push(`${rule.field} must be an array`)
      continue
    }

    if (rule.type === 'uuid' && !isValidUUID(value)) {
      errors.push(`${rule.field} must be a valid UUID`)
      continue
    }

    if (rule.type === 'email' && !isValidEmail(value)) {
      errors.push(`${rule.field} must be a valid email`)
      continue
    }

    // Length validation for strings
    if (typeof value === 'string') {
      if (rule.min && value.length < rule.min) {
        errors.push(
          `${rule.field} must be at least ${rule.min} characters`
        )
      }
      if (rule.max && value.length > rule.max) {
        errors.push(
          `${rule.field} must be at most ${rule.max} characters`
        )
      }
    }

    // Range validation for numbers
    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors.push(`${rule.field} must be at least ${rule.min}`)
      }
      if (rule.max !== undefined && value > rule.max) {
        errors.push(`${rule.field} must be at most ${rule.max}`)
      }
    }

    // Pattern validation
    if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
      errors.push(rule.message || `${rule.field} format is invalid`)
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Middleware to validate and respond with validation errors
 */
export function validateQueryParams(rules: ValidationRule[]) {
  return (req: any, res: NextApiResponse, next: () => void) => {
    const validation = validateInput(req.query, rules)

    if (!validation.valid) {
      return res.status(400).json({
        error: 'Validation error',
        details: validation.errors,
      })
    }

    next()
  }
}

/**
 * Middleware to validate and respond with validation errors
 */
export function validateBody(rules: ValidationRule[]) {
  return (req: any, res: NextApiResponse, next: () => void) => {
    const validation = validateInput(req.body, rules)

    if (!validation.valid) {
      return res.status(400).json({
        error: 'Validation error',
        details: validation.errors,
      })
    }

    next()
  }
}

/**
 * Sanitize string to prevent XSS
 */
export function sanitizeString(value: string): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

/**
 * Validate UUID format
 */
export function isValidUUID(value: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return uuidRegex.test(value)
}

/**
 * Validate email format
 */
export function isValidEmail(value: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(value)
}

/**
 * Validate Solana mint address format
 */
export function isValidMint(value: string): boolean {
  // Solana addresses are base58 encoded, 44 characters
  const base58Regex = /^[1-9A-HJ-NP-Z]{43,44}$/
  return base58Regex.test(value)
}

/**
 * Validate object has required keys
 */
export function hasRequiredKeys(obj: any, keys: string[]): boolean {
  return keys.every((key) => key in obj)
}
