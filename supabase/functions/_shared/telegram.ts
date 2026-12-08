import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2'

export const TELEGRAM_MAX_MESSAGE_LENGTH = 4096

export interface ApplicationRecord {
  id: string
  full_name: string
  phone: string
  email: string
  application_type: 'company_driver' | 'owner_operator'
  driver_type: 'Solo' | 'Team' | null
  owns_truck: boolean | null
  truck_information: string | null
  message: string | null
  status: string
  telegram_retry_count: number
  created_at: string
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

/** Truncate an already-escaped HTML string without splitting an HTML entity (&amp;, &lt;, &gt;). */
function truncateEscaped(escaped: string, maxLen: number): string {
  if (escaped.length <= maxLen) return escaped
  if (maxLen <= 3) return escaped.slice(0, Math.max(0, maxLen))
  let cut = escaped.slice(0, maxLen - 3)
  // Avoid cutting in the middle of an &amp; / &lt; / &gt; entity
  cut = cut.replace(/&(?:a|am|amp|l|lt|g|gt)?$/, '')
  return `${cut}...`
}

export function formatApplicationMessage(app: ApplicationRecord): string {
  const typeLabel =
    app.application_type === 'company_driver' ? 'Company Driver' : 'Owner-Operator'

  const headerLines: string[] = [
    '<b>New ANA Transportation Application</b>',
    '',
    `<b>Type:</b> ${escapeHtml(typeLabel)}`,
    `<b>Name:</b> ${truncateEscaped(escapeHtml(app.full_name), 200)}`,
    `<b>Phone:</b> ${truncateEscaped(escapeHtml(app.phone), 64)}`,
    `<b>Email:</b> ${truncateEscaped(escapeHtml(app.email), 300)}`,
  ]

  if (app.application_type === 'company_driver') {
    headerLines.push(`<b>Driver Type:</b> ${escapeHtml(app.driver_type ?? 'N/A')}`)
    headerLines.push(`<b>Owns Truck:</b> ${app.owns_truck ? 'Yes' : 'No'}`)
  } else {
    headerLines.push(
      `<b>Truck Info:</b> ${truncateEscaped(escapeHtml(app.truck_information ?? 'N/A'), 700)}`,
    )
  }

  const footerLines: string[] = [
    '',
    `<b>Status:</b> ${escapeHtml(app.status)}`,
    `<b>Submitted:</b> ${escapeHtml(new Date(app.created_at).toUTCString())}`,
    `<b>ID:</b> <code>${escapeHtml(app.id)}</code>`,
  ]

  if (!app.message) {
    return [...headerLines, ...footerLines].join('\n').slice(0, TELEGRAM_MAX_MESSAGE_LENGTH)
  }

  const prefix = '<b>Message:</b> '
  const baseLength =
    headerLines.join('\n').length + 1 + prefix.length + 1 + footerLines.join('\n').length
  const remainingForMessage = Math.max(0, TELEGRAM_MAX_MESSAGE_LENGTH - baseLength)
  const escapedMessage = truncateEscaped(escapeHtml(app.message), remainingForMessage)

  return [...headerLines, `${prefix}${escapedMessage}`, ...footerLines].join('\n')
}

function sanitizeError(err: unknown, botToken?: string): string {
  let msg = err instanceof Error ? err.message : String(err)
  if (botToken) {
    msg = msg.replaceAll(botToken, '[REDACTED]')
  }
  return msg.slice(0, 300)
}

export async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  text: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) {
      const bodyText = await res.text().catch(() => '')
      return {
        ok: false,
        error: sanitizeError(`Telegram HTTP ${res.status}: ${bodyText}`, botToken),
      }
    }

    const json = await res.json().catch(() => null)
    if (!json || json.ok !== true) {
      return {
        ok: false,
        error: sanitizeError(
          `Telegram API error: ${json?.description ?? 'Unknown response'}`,
          botToken,
        ),
      }
    }

    return { ok: true }
  } catch (err) {
    return { ok: false, error: sanitizeError(err, botToken) }
  }
}

async function updateNotificationState(
  supabase: SupabaseClient,
  id: string,
  fields: Record<string, unknown>,
): Promise<boolean> {
  const { error } = await supabase.from('applications').update(fields).eq('id', id)
  if (error) {
    console.error('Failed to update telegram notification status:', error.code ?? error.message)
    return false
  }
  return true
}

export async function deliverAndRecordTelegram(
  supabase: SupabaseClient,
  app: ApplicationRecord,
): Promise<'sent' | 'failed'> {
  const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN')?.trim()
  const chatId = Deno.env.get('TELEGRAM_CHAT_ID')?.trim()
  const nowIso = new Date().toISOString()

  if (!botToken || !chatId) {
    await updateNotificationState(supabase, app.id, {
      telegram_notification_status: 'failed',
      telegram_retry_count: app.telegram_retry_count + 1,
      telegram_last_attempt_at: nowIso,
      telegram_last_error: 'Telegram credentials are not configured on the server.',
    })
    return 'failed'
  }

  const text = formatApplicationMessage(app)
  const result = await sendTelegramMessage(botToken, chatId, text)

  if (result.ok) {
    await updateNotificationState(supabase, app.id, {
      telegram_notification_status: 'sent',
      telegram_sent_at: nowIso,
      telegram_last_attempt_at: nowIso,
      telegram_last_error: null,
    })
    return 'sent'
  }

  await updateNotificationState(supabase, app.id, {
    telegram_notification_status: 'failed',
    telegram_retry_count: app.telegram_retry_count + 1,
    telegram_last_attempt_at: nowIso,
    telegram_last_error: result.error,
  })
  return 'failed'
}
