import Link from 'next/link'
import { articleCards, pricingPlans, readContent } from '@/lib/site-content'
import { randomUUID } from 'node:crypto'
import { adminEnabled } from '@/lib/site-admin'
import Navbar       from '@/components/layout/Navbar'
import Footer       from '@/components/layout/Footer'
import Hero         from '@/components/sections/Hero'
import Problems     from '@/components/sections/Problems'
import About        from '@/components/sections/About'
import Methods      from '@/components/sections/Methods'
import Formats      from '@/components/sections/Formats'
import Pricing      from '@/components/sections/Pricing'
import Testimonials from '@/components/sections/Testimonials'
import FAQ          from '@/components/sections/FAQ'
import Blog         from '@/components/sections/Blog'
import Contact      from '@/components/sections/Contact'
import ScrollToTop  from '@/components/ScrollToTop'

function Fade({ from, to }: { from: string; to: string }) {
  return (
    <div
      aria-hidden
      style={{
        height: 40,
        background: `linear-gradient(to bottom, ${from}, ${to})`,
        marginTop: -20,
        marginBottom: -20,
        position: 'relative',
        zIndex: 10,
        pointerEvents: 'none',
      }}
    />
  )
}

export const dynamic = 'force-dynamic'

export default async function Home() {
  const content = await readContent()
  const materials = content.materials.filter(material => material.published)
  return (
    <>
      <Navbar />
      <main>
        <Hero variant="light-b" />
        <Fade from="#FDF7F4" to="#FAF7F4" />
        <Problems />
        <Fade from="#FAF7F4" to="#F8F9FA" />
        <About />
        <Fade from="#F8F9FA" to="#FBF2EE" />
        <Methods variant="light-b" />
        <Fade from="#FBF2EE" to="#FAF7F4" />
        <Formats />
        <Fade from="#FAF7F4" to="#FDF7F4" />
        <Pricing variant="light-b" plans={pricingPlans(content)} />
        <Fade from="#FDF7F4" to="#FAF7F4" />
        <Testimonials items={content.reviews.filter(review => !review.hidden)} />
        <Fade from="#FAF7F4" to="#F8F9FA" />
        <FAQ />
        <Fade from="#F8F9FA" to="#F8F9FA" />
        <Blog articles={articleCards(content)} />
        <Fade from="#F8F9FA" to="#FDF7F4" />
        {materials.length > 0 && (
          <section className="bg-[#FAF7F4] px-5 py-14 text-[#2C3E50]">
            <div className="mx-auto max-w-6xl">
              <h2 className="mb-5 text-2xl font-semibold">Анонсы и материалы</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {materials.map(material => (
                  <li key={material.slug}>
                    <Link href={'/materialy/' + material.slug} className="block rounded-xl border border-[#e4d6ce] bg-white px-5 py-4 underline">
                      {material.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        <Contact variant="light-b" maxGroupUrl={content.maxGroupUrl} requestId={adminEnabled() ? randomUUID() : undefined} />
      </main>
      <Footer variant="light-b" maxGroupUrl={content.maxGroupUrl} />
      <ScrollToTop />
    </>
  )
}
