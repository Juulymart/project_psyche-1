import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { markNotified, type ConsultationRequest } from './consultation-requests'

export async function notifyNewRequest(request: ConsultationRequest) {
  if (request.notifiedAt) return true
  const from = process.env.CONTACT_NOTIFICATION_FROM
  const to = process.env.CONTACT_NOTIFICATION_TO
  const credentials = process.env.CREDENTIALS_DIRECTORY
  if (!from || !to || !credentials) return false

  try {
    const key = (await readFile(join(credentials, 'contact-notification-key'), 'utf8')).trim()
    if (!key) return false

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'consultation-request/' + request.id,
      },
      body: JSON.stringify({
        from, to: [to],
        subject: 'Новая заявка на консультацию',
        text: 'На martherapy.ru поступила новая заявка. Откройте закрытый раздел https://martherapy.ru/admin/requests.',
      }),
      signal: AbortSignal.timeout(6000),
      cache: 'no-store',
    })
    if (!response.ok) return false
    await markNotified(request)
    return true
  } catch {
    return false
  }
}
