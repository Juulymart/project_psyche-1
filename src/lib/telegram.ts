export function telegramReady() {
  return /^\d+:[\w-]+$/.test(process.env.TELEGRAM_BOT_TOKEN ?? '')
    && /^\d+$/.test(process.env.TELEGRAM_RECIPIENT_ID ?? '')
}

export async function sendTelegram(chatId: string | number, text: string) {
  if (!telegramReady()) return false
  try {
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(6000),
      cache: 'no-store',
    })
    return response.ok && (await response.json()).ok === true
  } catch {
    return false
  }
}

export function sendRequest(text: string) {
  return sendTelegram(process.env.TELEGRAM_RECIPIENT_ID ?? '', text)
}
