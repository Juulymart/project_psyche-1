import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { articles } from '@/content/articles'
import initialReviews from '@/data/testimonials.json'
import initialPrices from '@/data/pricing.json'
import type { PricingPlan, Testimonial } from '@/types'

export type Material = { slug: string; title: string; body: string; published: boolean }
export type Review = Testimonial & { hidden?: boolean }
type Prices = Pick<PricingPlan, 'priceOnline' | 'priceOffline'>
type Content = {
  prices?: Record<string, Prices>
  maxGroupUrl?: string
  materials: Material[]
  articleLinks: Record<string, string>
  reviews: Review[]
}

export function contentEnabled() {
  return Boolean(process.env.SITE_CONTENT_DIR)
}

export async function readContent(): Promise<Content> {
  const directory = process.env.SITE_CONTENT_DIR
  if (directory) {
    try {
      return JSON.parse(await readFile(join(directory, 'content.json'), 'utf8'))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  return { materials: [], articleLinks: {}, reviews: structuredClone(initialReviews) }
}

export function pricingPlans(content: Content): PricingPlan[] {
  const plans = initialPrices.map(plan => ({ ...plan, ...content.prices?.[plan.id] }))
  const single = plans.find(plan => plan.id === 'single')!
  return plans.map(plan => plan.id === 'package' ? {
    ...plan,
    savingsOnline: Math.max(0, 5 * single.priceOnline - plan.priceOnline),
    savingsOffline: Math.max(0, 5 * single.priceOffline - plan.priceOffline),
  } : plan)
}

export function articleCards(content: Content) {
  return articles.map(article => ({ ...article, href: content.articleLinks[article.id] ?? article.href }))
}

// Serialized writes for the single Next.js server process.
let pending: Promise<void> = Promise.resolve()

export function updateContent(change: (content: Content) => void) {
  const task = pending.then(async () => {
    const directory = process.env.SITE_CONTENT_DIR
    if (!directory) throw new Error('Content storage is disabled')
    const content = await readContent()
    change(content)
    await mkdir(directory, { recursive: true, mode: 0o700 })
    const temporary = join(directory, randomUUID() + '.tmp')
    try {
      await writeFile(temporary, JSON.stringify(content, null, 2), { mode: 0o600 })
      await rename(temporary, join(directory, 'content.json'))
    } finally {
      await rm(temporary, { force: true })
    }
  })
  pending = task.catch(() => {})
  return task
}
