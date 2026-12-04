import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isAdmin } from '@/lib/site-admin'
import { readContent } from '@/lib/site-content'

type Props = { params: Promise<{ slug: string }> }
export const dynamic = 'force-dynamic'

async function findMaterial(params: Props['params']) {
  const { slug } = await params
  const { materials } = await readContent()
  const material = materials.find(page => page.slug === slug)
  if (!material || (!material.published && !await isAdmin())) notFound()
  return material
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const material = await findMaterial(params)
  return {
    title: material.title + ' | мАртерапия',
    alternates: { canonical: '/materialy/' + material.slug },
    robots: { index: material.published, follow: material.published },
  }
}

export default async function MaterialPage({ params }: Props) {
  const material = await findMaterial(params)
  return (
    <main className="min-h-screen bg-[#FAF7F4] px-5 py-14 text-[#2C3E50]">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="underline">На главную</Link>
        {!material.published && <p className="mt-5 text-sm">Предпросмотр черновика</p>}
        <h1 className="my-8 font-[family-name:var(--font-cormorant)] text-4xl font-semibold md:text-6xl">{material.title}</h1>
        <div className="whitespace-pre-wrap break-words leading-8">{material.body}</div>
        <Link href="/#contact" className="mt-10 inline-flex rounded-full bg-[#2C3E50] px-5 py-2 text-white">Записаться</Link>
      </article>
    </main>
  )
}
