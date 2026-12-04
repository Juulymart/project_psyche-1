import { readContent } from '@/lib/site-content'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { materials } = await readContent()
  return [
    {
      url: 'https://martherapy.ru',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...materials.filter(material => material.published).map(material => ({
      url: 'https://martherapy.ru/materialy/' + material.slug,
    })),
  ]
}
