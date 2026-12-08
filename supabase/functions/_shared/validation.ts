export interface ValidatedApplication {
  full_name: string
  phone: string
  email: string
  application_type: 'company_driver' | 'owner_operator'
  driver_type: 'Solo' | 'Team' | null
  owns_truck: boolean | null
  truck_information: string | null
  message: string | null
}

export type ValidationResult =
  | { kind: 'spam' }
  | { kind: 'invalid'; errors: Record<string, string> }
  | { kind: 'valid'; data: ValidatedApplication }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Strip control characters and normalize whitespace. */
export function sanitizeString(value: unknown, maxLen: number, allowNewlines = false): string {
  if (typeof value !== 'string') return ''
  // Remove null bytes and ASCII control characters (optionally keep \n)
  const cleaned = allowNewlines
    ? value.replace(/\r\n?/g, '\n').replace(/[\x00-\x09\x0B-\x1F\x7F]/g, '')
    : value.replace(/[\x00-\x1F\x7F]/g, ' ').replace(/\s+/g, ' ')
  return cleaned.trim().slice(0, maxLen)
}

export function validateApplicationPayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { kind: 'invalid', errors: { form: 'Invalid request payload.' } }
  }

  const body = raw as Record<string, unknown>

  // Honeypot check: bots often populate hidden website/url fields
  const honeypot = sanitizeString(body.website ?? body.company_website, 200)
  if (honeypot.length > 0) {
    return { kind: 'spam' }
  }

  const fullName = sanitizeString(body.name, 120)
  const phone = sanitizeString(body.phone, 32)
  const email = sanitizeString(body.email, 254).toLowerCase()
  const rawType = sanitizeString(body.type, 32)
  const dtype = sanitizeString(body.dtype, 16)
  const own = sanitizeString(body.own, 8)
  const truck = sanitizeString(body.truck, 500)
  const msg = sanitizeString(body.msg, 2000, true)

  const errors: Record<string, string> = {}

  if (fullName.length < 2) {
    errors.name = 'Enter your full name.'
  }

  const digits = phone.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Enter a phone number with at least 10 digits.'
  }

  if (!EMAIL_RE.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (rawType !== 'driver' && rawType !== 'owner') {
    errors.type = 'Choose Company Driver or Owner-Operator.'
  }

  if (rawType === 'driver') {
    if (dtype !== 'Solo' && dtype !== 'Team') {
      errors.dtype = 'Choose Solo or Team.'
    }
    if (own !== 'Yes' && own !== 'No') {
      errors.own = 'Select Yes or No.'
    }
  }

  if (rawType === 'owner' && truck.length < 3) {
    errors.truck = 'Describe your truck (year, make, model, trailer type).'
  }

  if (Object.keys(errors).length > 0) {
    return { kind: 'invalid', errors }
  }

  const isDriver = rawType === 'driver'
  return {
    kind: 'valid',
    data: {
      full_name: fullName,
      phone,
      email,
      application_type: isDriver ? 'company_driver' : 'owner_operator',
      driver_type: isDriver ? (dtype as 'Solo' | 'Team') : null,
      owns_truck: isDriver ? own === 'Yes' : null,
      truck_information: isDriver ? null : truck,
      message: msg.length > 0 ? msg : null,
    },
  }
}
