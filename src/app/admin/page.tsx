import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { adminEnabled, isAdmin } from '@/lib/site-admin'
import { articleCards, pricingPlans, readContent, type Material, type Review } from '@/lib/site-content'
import { login, logout, save } from './actions'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Редактор сайта',
  robots: { index: false, follow: false },
}

const input = 'w-full rounded-lg border border-[#c6b6ae] bg-white px-3 py-2'
const button = 'w-fit rounded-full bg-[#2C3E50] px-5 py-2 font-semibold text-white'
const card = 'grid gap-3 rounded-xl border border-[#e4d6ce] bg-white/70 p-4'
const notices: Record<string, string> = {
  saved: 'Изменения сохранены.',
  invalid: 'Проверьте обязательные поля и формат данных.',
  collision: 'Страница с таким адресом уже существует.',
  password: 'Пароль не подошёл.',
  wait: 'Слишком много попыток. Попробуйте через минуту.',
}

function MaterialForm({ material }: { material?: Material }) {
  return (
    <form action={save} className={card}>
      <input type="hidden" name="kind" value="material" />
      <input type="hidden" name="original" value={material?.slug ?? ''} />
      <label>Заголовок <input className={input} name="title" defaultValue={material?.title} maxLength={120} required /></label>
      <label>
        Адрес страницы
        <input className={input} name="slug" defaultValue={material?.slug} readOnly={Boolean(material)}
          maxLength={70} pattern={'[a-z0-9]+(?:\\x2d[a-z0-9]+)*'} placeholder="spec-predlozhenie" required />
      </label>
      <label>Текст <textarea className={input} name="body" defaultValue={material?.body}
        rows={6} maxLength={12000} required /></label>
      <label><input type="checkbox" name="published" defaultChecked={material?.published} /> Опубликовать на сайте</label>
      <div className="flex flex-wrap items-center gap-4">
        <button className={button}>Сохранить страницу</button>
        {material && <Link className="underline" href={'/materialy/' + material.slug} target="_blank" rel="noopener">Открыть страницу</Link>}
      </div>
    </form>
  )
}

function ReviewForm({ review }: { review?: Review }) {
  return (
    <form action={save} className={card}>
      <input type="hidden" name="kind" value="review" />
      <input type="hidden" name="id" value={review?.id ?? ''} />
      <label>Имя или псевдоним <input className={input} name="name" defaultValue={review?.name} maxLength={90} required /></label>
      <label>Возраст (по желанию) <input className={input} name="age" defaultValue={review?.age} type="number" min={1} max={120} /></label>
      <label>До консультаций <textarea className={input} name="before" defaultValue={review?.before} maxLength={1200} required /></label>
      <label>После консультаций <textarea className={input} name="after" defaultValue={review?.after} maxLength={1200} required /></label>
      <label><input type="checkbox" name="hidden" defaultChecked={review?.hidden ?? true} /> Скрыть с сайта</label>
      <button className={button}>Сохранить отзыв</button>
    </form>
  )
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!adminEnabled()) notFound()
  const { notice } = await searchParams
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice] : null
  const signedIn = await isAdmin()
  const content = signedIn ? await readContent() : null

  return (
    <main className="min-h-screen bg-[#FAF7F4] px-5 py-10 text-[#2C3E50]">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold">Редактор сайта</h1>
          {signedIn && <form action={logout}><button className="underline">Выйти</button></form>}
        </div>
        {message && <p role="status">{message}</p>}
        {!content ? (
          <form action={login} className={card}>
            <label>Пароль редактора
              <input className={input} type="password" name="password" autoComplete="current-password" maxLength={256} required />
            </label>
            <button className={button}>Войти</button>
          </form>
        ) : <>
          <Link href="/admin/requests" className="inline-block underline">Заявки на консультацию</Link>
          <section className="grid gap-4">
            <h2 className="text-xl font-semibold">Цены</h2>
            {pricingPlans(content).map(plan => (
              <form action={save} className={card} key={plan.id}>
                <input type="hidden" name="kind" value="price" />
                <input type="hidden" name="id" value={plan.id} />
                <h3 className="font-semibold">{plan.title}</h3>
                <label>Онлайн, ₽ <input className={input} name="online" type="number" min={1} max={99999999}
                  defaultValue={plan.priceOnline} required /></label>
                <label>Очно, ₽ <input className={input} name="offline" type="number" min={1} max={99999999}
                  defaultValue={plan.priceOffline} required /></label>
                <button className={button}>Сохранить цены</button>
              </form>
            ))}
          </section>
          <section className="grid gap-4">
            <h2 className="text-xl font-semibold">Написать в MAX</h2>
            <form action={save} className={card}>
              <input type="hidden" name="kind" value="max" />
              <label>Ссылка-приглашение в группу MAX
                <input className={input} type="url" name="href" defaultValue={content.maxGroupUrl}
                  placeholder="https://max.ru/join/…" maxLength={1600} required />
              </label>
              <button className={button}>Сохранить ссылку</button>
            </form>
          </section>
          <section className="grid gap-4">
            <h2 className="text-xl font-semibold">Страницы</h2>
            <details><summary className="mb-3 cursor-pointer">Добавить страницу</summary><MaterialForm /></details>
            {content.materials.map(material => (
              <details key={material.slug}>
                <summary className="mb-3 cursor-pointer">{material.title} · {material.published ? 'опубликовано' : 'черновик'}</summary>
                <MaterialForm material={material} />
              </details>
            ))}
          </section>
          <section className="grid gap-4">
            <h2 className="text-xl font-semibold">Ссылки на статьи</h2>
            {articleCards(content).map(article => (
              <form action={save} className={card} key={article.id}>
                <input type="hidden" name="kind" value="article" />
                <input type="hidden" name="id" value={article.id} />
                <label>{article.title}
                  <input className={input} type="url" name="href" defaultValue={article.href} maxLength={1600} required />
                </label>
                <button className={button}>Сохранить ссылку</button>
              </form>
            ))}
          </section>
          <section className="grid gap-4">
            <h2 className="text-xl font-semibold">Отзывы</h2>
            <details><summary className="mb-3 cursor-pointer">Добавить отзыв</summary><ReviewForm /></details>
            {content.reviews.map(review => (
              <details key={review.id}>
                <summary className="mb-3 cursor-pointer">{review.name} · {review.hidden ? 'скрыт' : 'на сайте'}</summary>
                <ReviewForm review={review} />
              </details>
            ))}
          </section>
        </>}
        <Link href="/" className="underline">На сайт</Link>
      </div>
    </main>
  )
}
