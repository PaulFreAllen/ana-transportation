const IPV4_RE = /^(?:\d{1,3}\.){3}\d{1,3}$/
const IPV6_RE = /^[0-9a-fA-F:]{2,45}$/

export function isValidIp(value: string): boolean {
  if (!value) return false
  if (IPV4_RE.test(value)) {
    return value.split('.').every((oct) => {
      const n = Number(oct)
      return n >= 0 && n <= 255
    })
  }
  return value.includes(':') && IPV6_RE.test(value)
}

/**
 * Extract client IP from trusted platform proxy headers.
 *
 * Trusted proxy assumption:
 * - Behind Cloudflare / Supabase Edge Gateway, `cf-connecting-ip` is set by the edge.
 * - Otherwise, the rightmost entry in `x-forwarded-for` is appended by the trusted proxy
 *   (the leftmost entry is client-spoofable and must never be trusted).
 * - Fails closed (returns null) if no valid IP is present.
 */
export function extractVerifiedClientIp(headers: Headers): string | null {
  const cfIp = headers.get('cf-connecting-ip')?.trim() ?? ''
  if (isValidIp(cfIp)) return cfIp

  const xff = headers.get('x-forwarded-for')
  if (xff) {
    const parts = xff.split(',').map((s) => s.trim()).filter(Boolean)
    const rightmost = parts[parts.length - 1] ?? ''
    if (isValidIp(rightmost)) return rightmost
  }

  const realIp = headers.get('x-real-ip')?.trim() ?? ''
  if (isValidIp(realIp)) return realIp

  return null
}

export async function sha256Hex(input: string): Promise<string> {
  const raw = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', raw)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function makeRateLimitKey(
  namespace: string,
  identifier: string,
  salt: string,
): Promise<string> {
  return sha256Hex(`${salt}:${namespace}:${identifier}`)
}

export function parseAllowedOrigins(rawOrigins: string | undefined): string[] {
  if (!rawOrigins) return []
  return rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
}

export function buildCorsHeaders(
  requestOrigin: string | null,
  rawAllowedOrigins: string | undefined,
): { allowed: boolean; headers: Record<string, string> } {
  const allowlist = parseAllowedOrigins(rawAllowedOrigins)
  const baseHeaders: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    Vary: 'Origin',
  }

  // Never default to unrestricted '*' when ALLOWED_ORIGINS is unset
  if (allowlist.length === 0) {
    return { allowed: !requestOrigin, headers: baseHeaders }
  }

  if (allowlist.includes('*')) {
    return {
      allowed: true,
      headers: {
        ...baseHeaders,
        'Access-Control-Allow-Origin': '*',
      },
    }
  }

  if (!requestOrigin) {
    // Non-browser client (no Origin header)
    return { allowed: true, headers: baseHeaders }
  }

  if (allowlist.includes(requestOrigin)) {
    return {
      allowed: true,
      headers: {
        ...baseHeaders,
        'Access-Control-Allow-Origin': requestOrigin,
      },
    }
  }

  return { allowed: false, headers: baseHeaders }
}
