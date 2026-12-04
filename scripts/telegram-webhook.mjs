const token = process.env.TELEGRAM_BOT_TOKEN ?? ''
const secret = process.env.TELEGRAM_WEBHOOK_SECRET ?? ''

if (!/^\d+:[\w-]+$/.test(token) || !/^[\w-]{24,256}$/.test(secret)) {
  console.error('Укажите токен и секрет вебхука в закрытом файле окружения.')
  process.exit(1)
}

async function telegram(method, body) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
  const data = await response.json()
  if (!response.ok || !data.ok) throw new Error(method + ' failed')
  return data.result
}

try {
  const bot = await telegram('getMe', {})
  if (bot.username?.toLowerCase() !== 'martherapy_clientsbot') {
    throw new Error('Unexpected bot account')
  }
  const url = 'https://martherapy.ru/api/telegram'
  await telegram('setWebhook', { url, secret_token: secret, allowed_updates: ['message'] })
  const webhook = await telegram('getWebhookInfo', {})
  if (webhook.url !== url) throw new Error('Unexpected webhook address')
  console.log('Telegram направляет обновления на martherapy.ru.')
} catch {
  console.error('Не удалось подтвердить настройку вебхука. Проверьте конфигурацию и доступ к Telegram.')
  process.exitCode = 1
}
