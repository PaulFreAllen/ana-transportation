import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { deliverAndRecordTelegram, type ApplicationRecord } from '../_shared/telegram.ts'

const MAX_RETRIES = 5
const BATCH_LIMIT = 25
const STALE_PENDING_SECONDS = 120

/**
 * Constant-time secret comparison using fixed-length SHA-256 digests
 * so neither timing nor early-return length checks leak secret metadata.
 */
async function constantTimeSecretMatch(provided: string, expected: string): Promise<boolean> {
  if (!provided || !expected) return false
  const enc = new TextEncoder()
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(provided)),
    crypto.subtle.digest('SHA-256', enc.encode(expected)),
  ])
  const bytesA = new Uint8Array(hashA)
  const bytesB = new Uint8Array(hashB)
  let diff = 0
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i]
  }
  return diff === 0
}

async function isAuthorized(req: Request, serviceRoleKey: string): Promise<boolean> {
  const authHeader = req.headers.get('authorization')?.trim()
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    if (await constantTimeSecretMatch(token, serviceRoleKey)) return true
  }

  const retrySecret = Deno.env.get('TELEGRAM_RETRY_SECRET')?.trim()
  const providedSecret = req.headers.get('x-retry-secret')?.trim()
  if (retrySecret && providedSecret) {
    if (await constantTimeSecretMatch(providedSecret, retrySecret)) return true
  }

  return false
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed.' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim()
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim()
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ ok: false, error: 'Server configuration error.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }

  if (!(await isAuthorized(req, serviceRoleKey))) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // Atomically claim eligible rows (with SQL-side backoff & FOR UPDATE SKIP LOCKED)
  const { data: claimed, error } = await supabase.rpc('claim_telegram_retries', {
    p_batch_limit: BATCH_LIMIT,
    p_max_retries: MAX_RETRIES,
    p_stale_seconds: STALE_PENDING_SECONDS,
  })

  if (error) {
    console.error('Retry claim failed:', error.code ?? error.message)
    return new Response(JSON.stringify({ ok: false, error: 'Database query failed.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }

  let sent = 0
  let failed = 0

  for (const row of (claimed ?? []) as ApplicationRecord[]) {
    const result = await deliverAndRecordTelegram(supabase, row)
    if (result === 'sent') sent++
    else failed++
  }

  return new Response(
    JSON.stringify({
      ok: true,
      processed: sent + failed,
      sent,
      failed,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    },
  )
})
