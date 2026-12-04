import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { contentEnabled } from './site-content'

const cookie = 'martherapy_editor'
const lifetime = 8 * 60 * 60

export function secretsMatch(left: string, right: string) {
  const hash = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(hash(left), hash(right))
}

export function adminEnabled() {
  return contentEnabled() && (process.env.SITE_ADMIN_PASSWORD?.length ?? 0) >= 20
    && (process.env.SITE_SESSION_SECRET?.length ?? 0) >= 32
}

function signature(expiry: string) {
  return createHmac('sha256', process.env.SITE_SESSION_SECRET!)
    .update(expiry).update('\0').update(process.env.SITE_ADMIN_PASSWORD!).digest('base64url')
}

export async function isAdmin() {
  if (!adminEnabled()) return false
  const value = (await cookies()).get(cookie)?.value ?? ''
  const [expiry, stamp] = value.split('.')
  return /^\d{10}$/.test(expiry) && Number(expiry) > Date.now() / 1000
    && secretsMatch(stamp ?? '', signature(expiry))
}

export async function openSession(password: string) {
  if (!adminEnabled() || !secretsMatch(password, process.env.SITE_ADMIN_PASSWORD!)) return false
  const expiry = String(Math.floor(Date.now() / 1000) + lifetime)
  const jar = await cookies()
  jar.set(cookie, expiry + '.' + signature(expiry), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict',
    path: '/', maxAge: lifetime,
  })
  return true
}

export async function closeSession() {
  const jar = await cookies()
  jar.delete(cookie)
}
