// Iraqi mobile numbers are 11 digits locally: 077/078/075/079 + 8 more digits.
// In international form that becomes +964 followed by the number minus its leading 0.
const PHONE_LOCAL = /^(077|078|075|079)\d{8}$/
const PHONE_INTL = /^\+964(77|78|75|79)\d{8}$/

/**
 * Validates and normalizes an Iraqi WhatsApp number into the digits-only
 * international format wa.me expects (no "+", no leading "0"), e.g.
 * "9647712345678". Returns null if the input doesn't match a valid
 * Iraqi mobile pattern.
 */
export function normalizeIraqiPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s-]/g, '')

  if (PHONE_LOCAL.test(cleaned)) {
    return `964${cleaned.slice(1)}`
  }

  if (PHONE_INTL.test(cleaned)) {
    return cleaned.slice(1)
  }

  return null
}

export function isValidIraqiPhone(raw: string): boolean {
  return normalizeIraqiPhone(raw) !== null
}

/**
 * Basic defense-in-depth sanitization for free-text fields before they are
 * sent to Supabase. The Supabase JS client already uses parameterized
 * queries (no string concatenation into SQL), so this guards primarily
 * against stray markup being stored/rendered, not SQL injection.
 */
export function sanitizeText(input: string, maxLength = 500): string {
  return input.replace(/[<>]/g, '').trim().slice(0, maxLength)
}
