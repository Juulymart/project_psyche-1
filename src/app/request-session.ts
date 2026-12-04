'use server'

import { adminEnabled } from '@/lib/site-admin'
import { notifyNewRequest } from '@/lib/contact-mail'
import { requestId, saveRequest } from '@/lib/consultation-requests'

type Result = { status: 'idle' | 'sent' | 'invalid' | 'unavailable' | 'wait' }
let attempts: number[] = []

export async function requestSession(_previous: Result, form: FormData): Promise<Result> {
  if (!adminEnabled()) return { status: 'unavailable' }
  if (form.get('website')) return { status: 'sent' }

  const id = form.get('id')
  const rawName = form.get('name')
  const rawEmail = form.get('email')
  if (typeof id !== 'string' || !requestId.test(id) || typeof rawName !== 'string' || typeof rawEmail !== 'string') {
    return { status: 'invalid' }
  }

  const name = rawName.trim()
  const email = rawEmail.trim()
  if (!name || name.length > 90 || email.length > 254 || form.get('consent') !== 'on'
    || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) {
    return { status: 'invalid' }
  }

  const now = Date.now()
  attempts = attempts.filter(time => now - time < 60_000)
  if (attempts.length >= 12) return { status: 'wait' }
  attempts.push(now)
  const request = { id, name, email, createdAt: new Date(now).toISOString() }

  let created
  try {
    created = await saveRequest(request)
  } catch {
    return { status: 'unavailable' }
  }
  if (created) await notifyNewRequest(request)
  return { status: 'sent' }
}
