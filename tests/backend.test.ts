import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { validateApplicationPayload } from '../supabase/functions/_shared/validation.ts'
import {
  formatApplicationMessage,
  TELEGRAM_MAX_MESSAGE_LENGTH,
} from '../supabase/functions/_shared/telegram.ts'
import {
  buildCorsHeaders,
  extractVerifiedClientIp,
  makeRateLimitKey,
} from '../supabase/functions/_shared/security.ts'

test('validates and sanitizes Company Driver payload', () => {
  const res = validateApplicationPayload({
    name: '  John   Doe\x00 ',
    phone: '+1 (555) 123-4567',
    email: '  JOHN.DOE@Example.COM ',
    type: 'driver',
    dtype: 'Solo',
    own: 'Yes',
    msg: 'Ready to start\r\nnext week',
    website: '',
  })
  assert.equal(res.kind, 'valid')
  assert.equal(res.data.full_name, 'John Doe')
  assert.equal(res.data.email, 'john.doe@example.com')
  assert.equal(res.data.application_type, 'company_driver')
  assert.equal(res.data.driver_type, 'Solo')
  assert.equal(res.data.owns_truck, true)
  assert.equal(res.data.truck_information, null)
  assert.equal(res.data.message, 'Ready to start\nnext week')
})

test('validates Owner-Operator payload', () => {
  const res = validateApplicationPayload({
    name: 'Jane Smith',
    phone: '5559876543',
    email: 'jane@trucking.io',
    type: 'owner',
    truck: '2022 Freightliner Cascadia, 53ft Dry Van',
    msg: '',
    website: '',
  })
  assert.equal(res.kind, 'valid')
  assert.equal(res.data.application_type, 'owner_operator')
  assert.equal(res.data.driver_type, null)
  assert.equal(res.data.owns_truck, null)
  assert.equal(res.data.truck_information, '2022 Freightliner Cascadia, 53ft Dry Van')
  assert.equal(res.data.message, null)
})

test('detects honeypot spam', () => {
  const res = validateApplicationPayload({
    name: 'Bot',
    phone: '5551112222',
    email: 'bot@example.com',
    type: 'driver',
    dtype: 'Team',
    own: 'No',
    website: 'https://spam.example',
  })
  assert.equal(res.kind, 'spam')
})

test('rejects invalid driver and owner payloads', () => {
  const invalidDriver = validateApplicationPayload({
    name: 'A',
    phone: '12345',
    email: 'not-an-email',
    type: 'driver',
    dtype: '',
    own: '',
  })
  assert.equal(invalidDriver.kind, 'invalid')
  assert.ok(invalidDriver.errors.name)
  assert.ok(invalidDriver.errors.phone)
  assert.ok(invalidDriver.errors.email)
  assert.ok(invalidDriver.errors.dtype)
  assert.ok(invalidDriver.errors.own)

  const invalidOwner = validateApplicationPayload({
    name: 'Jane Smith',
    phone: '5559876543',
    email: 'jane@trucking.io',
    type: 'owner',
    truck: 'ab',
  })
  assert.equal(invalidOwner.kind, 'invalid')
  assert.ok(invalidOwner.errors.truck)
})

test('extractVerifiedClientIp ignores spoofed leftmost X-Forwarded-For and fails closed', () => {
  // Spoofed leftmost IP + trusted rightmost proxy IP
  const h1 = new Headers({ 'x-forwarded-for': '1.2.3.4, 198.51.100.42' })
  assert.equal(extractVerifiedClientIp(h1), '198.51.100.42')

  // Cloudflare edge header takes precedence
  const h2 = new Headers({
    'cf-connecting-ip': '203.0.113.9',
    'x-forwarded-for': '1.2.3.4, 198.51.100.42',
  })
  assert.equal(extractVerifiedClientIp(h2), '203.0.113.9')

  // IPv6 support
  const h3 = new Headers({ 'cf-connecting-ip': '2001:db8::1' })
  assert.equal(extractVerifiedClientIp(h3), '2001:db8::1')

  // Missing or invalid IP fails closed (null)
  assert.equal(extractVerifiedClientIp(new Headers()), null)
  assert.equal(extractVerifiedClientIp(new Headers({ 'x-forwarded-for': 'not-an-ip' })), null)
})

test('makeRateLimitKey produces salted SHA-256 hex digest', async () => {
  const k1 = await makeRateLimitKey('email', 'driver@example.com', 'salt-a')
  const k2 = await makeRateLimitKey('email', 'driver@example.com', 'salt-b')
  assert.match(k1, /^[0-9a-f]{64}$/)
  assert.notEqual(k1, k2)
  assert.ok(!k1.includes('driver@example.com'))
})

test('buildCorsHeaders supports comma-separated ALLOWED_ORIGINS and Vary: Origin', () => {
  const allowlist = 'https://anatransportation.com, http://localhost:5173'

  const prod = buildCorsHeaders('https://anatransportation.com', allowlist)
  assert.equal(prod.allowed, true)
  assert.equal(prod.headers['Access-Control-Allow-Origin'], 'https://anatransportation.com')
  assert.equal(prod.headers.Vary, 'Origin')

  const local = buildCorsHeaders('http://localhost:5173', allowlist)
  assert.equal(local.allowed, true)
  assert.equal(local.headers['Access-Control-Allow-Origin'], 'http://localhost:5173')

  const evil = buildCorsHeaders('https://evil.example', allowlist)
  assert.equal(evil.allowed, false)
  assert.equal(evil.headers['Access-Control-Allow-Origin'], undefined)

  // Unset ALLOWED_ORIGINS must not default to '*' for browser origins
  const unsetBrowser = buildCorsHeaders('https://anatransportation.com', undefined)
  assert.equal(unsetBrowser.allowed, false)
  assert.equal(unsetBrowser.headers['Access-Control-Allow-Origin'], undefined)
})

test('formatApplicationMessage escapes HTML and enforces Telegram 4096-char limit', () => {
  const formatted = formatApplicationMessage({
    id: '11111111-1111-1111-1111-111111111111',
    full_name: 'John <script>alert(1)</script>',
    phone: '+1 555 123 4567',
    email: 'john@example.com',
    application_type: 'company_driver',
    driver_type: 'Solo',
    owns_truck: true,
    truck_information: null,
    message: '&'.repeat(2000),
    status: 'New',
    telegram_retry_count: 0,
    created_at: '2026-12-08T12:00:00.000Z',
  })
  assert.ok(formatted.length <= TELEGRAM_MAX_MESSAGE_LENGTH)
  assert.ok(formatted.includes('John &lt;script&gt;alert(1)&lt;/script&gt;'))
  assert.ok(formatted.includes('<b>Owns Truck:</b> Yes'))
  assert.ok(!/&(?:a|am|l|g)\.\.\./.test(formatted))
})

test('SQL migrations preserve original schema and enforce locking/search_path/permissions', () => {
  const m1 = readFileSync(
    resolve('supabase/migrations/202612080001_create_applications_and_rate_limits.sql'),
    'utf8',
  )
  const m2 = readFileSync(
    resolve('supabase/migrations/202612080002_harden_rate_limits_and_retries.sql'),
    'utf8',
  )

  assert.ok(m1.includes('create table if not exists public.applications'))
  assert.ok(m2.includes('set search_path = public'))
  assert.ok(m2.includes('for update skip locked'))
  assert.ok(
    m2.includes(
      'revoke all on function public.claim_telegram_retries(integer, integer, integer) from public, anon, authenticated;',
    ),
  )
  assert.ok(
    m2.includes(
      'grant execute on function public.claim_telegram_retries(integer, integer, integer) to service_role;',
    ),
  )
  assert.ok(
    m2.includes(
      'revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;',
    ),
  )
})
