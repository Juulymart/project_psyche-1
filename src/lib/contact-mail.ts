import { createTransport } from 'nodemailer'

function settings() {
  const address = process.env.CONTACT_MAIL_ADDRESS?.trim()
  const password = process.env.CONTACT_MAIL_PASSWORD
  if (!address || !password) return null
  return { address, password }
}

export function contactMailReady() {
  return settings() !== null
}

export async function sendContactMail(name: string, replyTo: string) {
  const config = settings()
  if (!config) return false

  const transport = createTransport({
    host: 'smtp.mail.ru',
    port: 465,
    secure: true,
    auth: { user: config.address, pass: config.password },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
  })

  try {
    const result = await transport.sendMail({
      from: { name: 'мАртерапия', address: config.address },
      to: [config.address],
      replyTo: [{ address: replyTo, name: '' }],
      subject: 'Заявка на консультацию с martherapy.ru',
      text: `Имя: ${name}\nEmail для ответа: ${replyTo}`,
    })
    return result.accepted.length === 1 && result.rejected.length === 0
  } catch {
    return false
  }
}
