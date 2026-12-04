'use client'

import { useActionState } from 'react'
import { requestSession } from '@/app/request-session'

const input = 'mt-1 w-full rounded-lg border border-[#c6b6ae] bg-white px-3 py-2'
const messages = {
  idle: '',
  sent: 'Заявка отправлена. Я отвечу вам на указанный email.',
  invalid: 'Проверьте имя, email и согласие на отправку.',
  unavailable: 'Не удалось отправить заявку. Попробуйте ещё раз через несколько минут.',
  wait: 'Сейчас поступает много заявок. Попробуйте через минуту.',
}

export default function RequestForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(requestSession, { status: 'idle' } as const)
  if (state.status === 'sent') return <p role="status">{messages.sent}</p>

  return (
    <form action={action} className="grid gap-3 rounded-2xl border border-[#e4d6ce] bg-white p-5 text-[#2C3E50]">
      <input type="hidden" name="id" value={id} />
      <h3 className="text-xl font-semibold">Оставить заявку на сайте</h3>
      <label>Имя <input className={input} name="name" maxLength={90} autoComplete="given-name" required /></label>
      <label>Email для ответа <input className={input} name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <div hidden><label>Сайт <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="text-sm"><input type="checkbox" name="consent" required /> Согласен(на), чтобы психолог получил моё имя и email и ответил на заявку.</label>
      <button disabled={pending} className="w-fit rounded-full bg-[#2C3E50] px-5 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? 'Отправляем…' : 'Отправить заявку'}
      </button>
      {state.status !== 'idle' && <p role="status" className="text-sm">{messages[state.status]}</p>}
    </form>
  )
}
