import { secretsMatch } from '@/lib/site-admin'
import { sendRequest, sendTelegram, telegramReady } from '@/lib/telegram'

type Message = {
  message_id: number
  chat: { id: number; type: string }
  from?: { first_name?: string; username?: string }
  text?: string
}

const forwarded = new Map<number, Promise<boolean>>()

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  const provided = request.headers.get('x-telegram-bot-api-secret-token')
  if (!secret || secret.length < 24 || !provided || !secretsMatch(secret, provided)) {
    return new Response(null, { status: 403 })
  }
  if (!telegramReady()) return new Response(null, { status: 503 })

  let update: { update_id: number; message?: Message }
  try {
    update = await request.json()
  } catch {
    return new Response(null, { status: 400 })
  }
  const message = update?.message
  if (message?.chat?.type !== 'private' || !Number.isSafeInteger(message.chat.id)
    || typeof message.text !== 'string' || !Number.isSafeInteger(update.update_id)) {
    return new Response(null, { status: 204 })
  }
  const chat = message.chat.id
  const text = message.text.trim()
  if (/^\/(?:start|help)(?:\s|$)/i.test(text)) {
    const sent = await sendTelegram(chat, 'Здравствуйте! Чтобы записаться, напишите одним сообщением, как к вам обращаться и когда вам удобно связаться. Я передам ваше сообщение психологу через Telegram. Для заявки достаточно имени и удобного времени.')
    return new Response(null, { status: sent ? 204 : 503 })
  }
  if (!text || text.startsWith('/')) return new Response(null, { status: 204 })
  if (text.length > 900) {
    const sent = await sendTelegram(chat, 'Пожалуйста, сократите сообщение до 900 символов.')
    return new Response(null, { status: sent ? 204 : 503 })
  }

  let delivery = forwarded.get(update.update_id)
  if (!delivery) {
    const username = message.from?.username
    const name = message.from?.first_name ?? 'Без имени'
    const contact = username ? '@' + username : `tg://user?id=${chat}`
    delivery = sendRequest(`Заявка из @martherapy_clientsbot\nИмя в Telegram: ${name}\nКонтакт: ${contact}\n\n${text}`)
    forwarded.set(update.update_id, delivery)
    if (forwarded.size > 2000) forwarded.delete(forwarded.keys().next().value!)
  }
  if (!await delivery) {
    forwarded.delete(update.update_id)
    return new Response(null, { status: 503 })
  }
  await sendTelegram(chat, 'Спасибо, заявка передана. Я свяжусь с вами лично.')
  return new Response(null, { status: 204 })
}
