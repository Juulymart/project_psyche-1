'use client'

import { useActionState } from 'react'
import { requestSession } from '@/app/request-session'

const input = 'mt-1 w-full rounded-lg border border-[#c6b6ae] bg-white px-3 py-2'
const messages = {
  idle: '',
  sent: 'Заявка отправлена. Я свяжусь с вами по указанному контакту.',
  invalid: 'Проверьте имя, контакт и согласие на отправку.',
  unavailable: 'Не удалось отправить заявку. Попробуйте ещё раз или напишите мне в Telegram.',
  wait: 'Сейчас поступает много заявок. Попробуйте через минуту.',
}

export default function RequestForm() {
  const [state, action, pending] = useActionState(requestSession, { status: 'idle' } as const)
  return (
    <form action={action} className="mt-6 grid gap-3 rounded-2xl border border-[#e4d6ce] bg-white p-5 text-[#2C3E50]">
      <h3 className="text-xl font-semibold">Оставить заявку на сайте</h3>
      <label>Имя <input className={input} name="name" maxLength={90} autoComplete="given-name" required /></label>
      <label>Telegram или телефон <input className={input} name="contact" maxLength={120} required /></label>
      <div hidden><label>Сайт <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="text-sm"><input type="checkbox" name="consent" required /> Согласна или согласен передать имя и контакт психологу через Telegram для ответа на заявку.</label>
      <button disabled={pending} className="w-fit rounded-full bg-[#2C3E50] px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? 'Отправляем…' : 'Отправить заявку'}
      </button>
      {state.status !== 'idle' && <p role="status" className="text-sm">{messages[state.status]}</p>}
    </form>
  )
}
