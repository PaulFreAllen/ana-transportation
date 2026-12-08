import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { buildCorsHeaders, extractVerifiedClientIp, makeRateLimitKey } from '../_shared/security.ts'
import { deliverAndRecordTelegram, type ApplicationRecord } from '../_shared/telegram.ts'
import { validateApplicationPayload } from '../_shared/validation.ts'

const MAX_BODY_BYTES = 32_768
const IP_RATE_LIMIT_MAX = 5
const IP_RATE_LIMIT_WINDOW_SECONDS = 900 // 15 minutes
const EMAIL_RATE_LIMIT_MAX = 3
const EMAIL_RATE_LIMIT_WINDOW_SECONDS = 3600 // 1 hour

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  corsHeaders: Record<string, string>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
      ...extraHeaders,
    },
  })
}

Deno.serve(async (req: Request) => {
  const rawAllowedOrigins =
    Deno.env.get('ALLOWED_ORIGINS') ?? Deno.env.get('ALLOWED_ORIGIN')
  const cors = buildCorsHeaders(req.headers.get('origin'), rawAllowedOrigins)

  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: cors.allowed ? 204 : 403,
      headers: cors.headers,
    })
  }

  if (!cors.allowed) {
    return jsonResponse(403, { ok: false, error: 'Origin not allowed.' }, cors.headers)
  }

  if (req.method !== 'POST') {
    return jsonResponse(405, { ok: false, error: 'Method not allowed.' }, cors.headers)
  }

  const contentType = req.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(415, { ok: false, error: 'Content-Type must be application/json.' }, cors.headers)
  }

  const rawBody = await req.text()
  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse(413, { ok: false, error: 'Request payload is too large.' }, cors.headers)
  }

  let parsedBody: unknown
  try {
    parsedBody = JSON.parse(rawBody)
  } catch {
    return jsonResponse(400, { ok: false, error: 'Invalid JSON payload.' }, cors.headers)
  }

  const validation = validateApplicationPayload(parsedBody)
  if (validation.kind === 'spam') {
    // Silent success for honeypot-triggered submissions so bots do not retry
    return jsonResponse(201, { ok: true, message: 'Application received.' }, cors.headers)
  }

  if (validation.kind === 'invalid') {
    return jsonResponse(
      400,
      { ok: false, error: 'Please check the highlighted fields.', errors: validation.errors },
      cors.headers,
    )
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim()
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim()
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    return jsonResponse(500, { ok: false, error: 'Server configuration error.' }, cors.headers)
  }

  const clientIp = extractVerifiedClientIp(req.headers)
  if (!clientIp) {
    return jsonResponse(400, { ok: false, error: 'Unable to verify client address.' }, cors.headers)
  }

  const rateLimitSalt = Deno.env.get('RATE_LIMIT_SALT')?.trim() || serviceRoleKey
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // 1. Primary persistent IP rate limit
  const ipRateKey = await makeRateLimitKey('ip', clientIp, rateLimitSalt)
  const { data: ipRlData, error: ipRlError } = await supabase.rpc('check_rate_limit', {
    p_key: ipRateKey,
    p_max_requests: IP_RATE_LIMIT_MAX,
    p_window_seconds: IP_RATE_LIMIT_WINDOW_SECONDS,
  })

  if (ipRlError) {
    console.error('IP rate limit check failed:', ipRlError.code ?? ipRlError.message)
    return jsonResponse(500, { ok: false, error: 'Unable to process request right now.' }, cors.headers)
  }

  const ipRateResult = Array.isArray(ipRlData) ? ipRlData[0] : ipRlData
  if (ipRateResult && ipRateResult.allowed === false) {
    return jsonResponse(
      429,
      {
        ok: false,
        error: 'Too many applications submitted recently. Please wait a few minutes and try again.',
      },
      cors.headers,
      { 'Retry-After': String(ipRateResult.retry_after_seconds ?? IP_RATE_LIMIT_WINDOW_SECONDS) },
    )
  }

  // 2. Secondary persistent hashed-email rate limit
  const emailRateKey = await makeRateLimitKey('email', validation.data.email, rateLimitSalt)
  const { data: emailRlData, error: emailRlError } = await supabase.rpc('check_rate_limit', {
    p_key: emailRateKey,
    p_max_requests: EMAIL_RATE_LIMIT_MAX,
    p_window_seconds: EMAIL_RATE_LIMIT_WINDOW_SECONDS,
  })

  if (emailRlError) {
    console.error('Email rate limit check failed:', emailRlError.code ?? emailRlError.message)
    return jsonResponse(500, { ok: false, error: 'Unable to process request right now.' }, cors.headers)
  }

  const emailRateResult = Array.isArray(emailRlData) ? emailRlData[0] : emailRlData
  if (emailRateResult && emailRateResult.allowed === false) {
    return jsonResponse(
      429,
      {
        ok: false,
        error: 'An application with this email was submitted recently. Please wait before submitting again.',
      },
      cors.headers,
      { 'Retry-After': String(emailRateResult.retry_after_seconds ?? EMAIL_RATE_LIMIT_WINDOW_SECONDS) },
    )
  }

  // Persist application
  const { data: inserted, error: insertError } = await supabase
    .from('applications')
    .insert({
      ...validation.data,
      status: 'New',
      telegram_notification_status: 'pending',
    })
    .select(
      'id, full_name, phone, email, application_type, driver_type, owns_truck, truck_information, message, status, telegram_retry_count, created_at',
    )
    .single()

  if (insertError || !inserted) {
    console.error('Database insert failed:', insertError?.code ?? 'unknown')
    return jsonResponse(500, { ok: false, error: 'Failed to save your application. Please try again.' }, cors.headers)
  }

  // Deliver Telegram notification (failures are recorded on the row for retry, never lost)
  const notificationStatus = await deliverAndRecordTelegram(supabase, inserted as ApplicationRecord)

  return jsonResponse(
    201,
    {
      ok: true,
      id: inserted.id,
      notificationStatus,
      message: 'Your application has been received. Our team will contact you soon.',
    },
    cors.headers,
  )
})
