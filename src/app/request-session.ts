'use server'

import { sendRequest, telegramReady } from '@/lib/telegram'

type Result = { status: 'idle' | 'sent' | 'invalid' | 'unavailable' | 'wait' }
let attempts: number[] = []

export async function requestSession(_previous: Result, form: FormData): Promise<Result> {
  if (!telegramReady()) return { status: 'unavailable' }
  if (form.get('website')) return { status: 'sent' }
  const name = form.get('name')
  const contact = form.get('contact')
  if (typeof name !== 'string' || typeof contact !== 'string'
    || !name.trim() || name.length > 90 || !contact.trim() || contact.length > 120 || !form.has('consent')) {
    return { status: 'invalid' }
  }
  const now = Date.now()
  attempts = attempts.filter(time => now - time < 60_000)
  if (attempts.length >= 12) return { status: 'wait' }
  attempts.push(now)
  const sent = await sendRequest(`Заявка с martherapy.ru\nИмя: ${name.trim()}\nКонтакт: ${contact.trim()}`)
  return { status: sent ? 'sent' : 'unavailable' }
}
