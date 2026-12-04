import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { adminEnabled, isAdmin } from '@/lib/site-admin'
import { listRequests, readRequest, requestId } from '@/lib/consultation-requests'
import { notifyNewRequest } from '@/lib/contact-mail'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Заявки на консультацию',
  robots: { index: false, follow: false },
}

const date = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Moscow',
})

async function retry(form: FormData) {
  'use server'
  if (!await isAdmin()) redirect('/admin')
  const id = form.get('id')
  if (typeof id !== 'string' || !requestId.test(id)) notFound()
  const sent = await notifyNewRequest(await readRequest(id))
  redirect(sent ? '/admin/requests' : '/admin/requests?notice=failed')
}

export default async function Requests({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!adminEnabled()) notFound()
  if (!await isAdmin()) redirect('/admin')
  const [requests, { notice }] = await Promise.all([listRequests(), searchParams])

  return (
    <main className="min-h-screen bg-[#FAF7F4] px-5 py-10 text-[#2C3E50]">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/admin" className="underline">В редактор</Link>
        <h1 className="text-3xl font-semibold">Заявки на консультацию</h1>
        {notice === 'failed' && <p role="status">Уведомление пока не отправилось. Заявка сохранена.</p>}
        {requests.length === 0 && <p>Пока заявок нет.</p>}
        <ul className="grid gap-3">
          {requests.map(request => (
            <li key={request.id} className="grid gap-2 rounded-xl border border-[#e4d6ce] bg-white p-4">
              <time dateTime={request.createdAt} className="text-sm">{date.format(new Date(request.createdAt))} МСК</time>
              <h2 className="font-semibold">{request.name}</h2>
              <a className="break-all underline" href={'mailto:' + encodeURIComponent(request.email).replace('%40', '@')}>{request.email}</a>
              {request.notifiedAt ? <p className="text-sm">Уведомление передано почтовому сервису</p> : (
                <form action={retry}>
                  <input type="hidden" name="id" value={request.id} />
                  <button className="text-sm underline">Повторить отправку уведомления</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
