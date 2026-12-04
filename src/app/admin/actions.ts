'use server'

import { randomInt } from 'node:crypto'
import { redirect } from 'next/navigation'
import { articles } from '@/content/articles'
import { closeSession, isAdmin, openSession } from '@/lib/site-admin'
import initialPrices from '@/data/pricing.json'
import { updateContent } from '@/lib/site-content'

let loginAttempts: number[] = []

export async function login(form: FormData) {
  const now = Date.now()
  loginAttempts = loginAttempts.filter(at => now - at < 60_000)
  if (loginAttempts.length >= 12) redirect('/admin?notice=wait')
  loginAttempts.push(now)
  const password = form.get('password')
  if (typeof password !== 'string' || password.length > 256 || !await openSession(password)) {
    redirect('/admin?notice=password')
  }
  loginAttempts = []
  redirect('/admin')
}

export async function logout() {
  await closeSession()
  redirect('/admin')
}

function field(form: FormData, key: string, limit: number) {
  const entry = form.get(key)
  if (typeof entry !== 'string' || entry.length > limit) redirect('/admin?notice=invalid')
  return entry.trim()
}

export async function save(form: FormData) {
  if (!await isAdmin()) redirect('/admin')
  const kind = form.get('kind')
  if (kind === 'material') {
    const slug = field(form, 'slug', 70).toLowerCase()
    const title = field(form, 'title', 120)
    const body = field(form, 'body', 12000)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || !body) redirect('/admin?notice=invalid')
    const original = field(form, 'original', 70)
    let collision = false
    await updateContent(content => {
      const current = content.materials.findIndex(material => material.slug === slug)
      if (current !== -1 && original !== slug) {
        collision = true
        return
      }
      const material = { slug, title, body, published: form.has('published') }
      if (current < 0) content.materials.push(material)
      else content.materials[current] = material
    })
    if (collision) redirect('/admin?notice=collision')
  } else if (kind === 'article') {
    const id = Number(form.get('id'))
    const href = field(form, 'href', 1600)
    const url = URL.canParse(href) ? new URL(href) : null
    if (!articles.some(article => article.id === id) || !url
      || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
      redirect('/admin?notice=invalid')
    }
    await updateContent(content => { content.articleLinks[id] = url.href })
  } else if (kind === 'price') {
    const id = field(form, 'id', 30)
    const online = field(form, 'online', 8)
    const offline = field(form, 'offline', 8)
    if (!initialPrices.some(plan => plan.id === id) || !/^[1-9][0-9]{0,7}$/.test(online)
      || !/^[1-9][0-9]{0,7}$/.test(offline)) redirect('/admin?notice=invalid')
    await updateContent(content => {
      content.prices ??= {}
      content.prices[id] = { priceOnline: Number(online), priceOffline: Number(offline) }
    })
  } else if (kind === 'max') {
    const href = field(form, 'href', 1600)
    const url = URL.canParse(href) ? new URL(href) : null
    if (!url || url.origin !== 'https://max.ru' || url.username || url.password
      || !/^\/join\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) redirect('/admin?notice=invalid')
    await updateContent(content => { content.maxGroupUrl = url.href })
  } else if (kind === 'review') {
    const id = Number(form.get('id'))
    const name = field(form, 'name', 90)
    const before = field(form, 'before', 1200)
    const after = field(form, 'after', 1200)
    const ageInput = field(form, 'age', 3)
    const age = ageInput ? Number(ageInput) : undefined
    if (!name || !before || !after || (age !== undefined && (!Number.isInteger(age) || age < 1 || age > 120))) {
      redirect('/admin?notice=invalid')
    }
    await updateContent(content => {
      const index = content.reviews.findIndex(review => review.id === id)
      const details = { name, before, after, age, hidden: form.has('hidden') }
      if (index >= 0) content.reviews[index] = { ...content.reviews[index], ...details }
      else {
        let newId = randomInt(100, 2 ** 31)
        while (content.reviews.some(review => review.id === newId)) newId = randomInt(100, 2 ** 31)
        content.reviews.push({ id: newId, ...details })
      }
    })
  } else redirect('/admin?notice=invalid')
  redirect('/admin?notice=saved')
}
