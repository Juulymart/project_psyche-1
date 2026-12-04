'use server'

import { contactMailReady, sendContactMail } from '@/lib/contact-mail'

type Result = { status: 'idle' | 'sent' | 'invalid' | 'unavailable' | 'wait' }
let attempts: number[] = []

export async function requestSession(_previous: Result, form: FormData): Promise<Result> {
  if (!contactMailReady()) return { status: 'unavailable' }
  if (form.get('website')) return { status: 'sent' }

  const rawName = form.get('name')
  const rawEmail = form.get('email')
  if (typeof rawName !== 'string' || typeof rawEmail !== 'string') return { status: 'invalid' }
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
  const sent = await sendContactMail(name, email)
  return { status: sent ? 'sent' : 'unavailable' }
}
