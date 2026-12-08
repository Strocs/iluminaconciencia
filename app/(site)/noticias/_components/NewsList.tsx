'use client'

import { PublicationPagination } from '../../_components/PublicationPagination'
import { PublicationCard } from '@/_features/publications/PublicationCard'
import { usePagination } from '@/_hooks/usePagination'
import type { NewsSummary } from '@/_dal/news/types'

interface NewsListProps {
  news: NewsSummary[]
}

export function NewsList({ news }: NewsListProps) {
  const pagination = usePagination({ totalItems: news.length, pageSize: 8 })
  const { startIndex, endIndex } = pagination
  const pageNews = news.slice(startIndex, endIndex)

  if (news.length === 0) {
    return <p className="py-8 text-center font-body text-text">No hay noticias disponibles por el momento.</p>
  }

  return (
    <>
      <ul className="grid min-w-0 grid-cols-1 gap-x-8 md:grid-cols-2">
        {pageNews.map((item) => (
          <li key={item.id} className="min-w-0">
            <PublicationCard
              title={item.title}
              image={item.image}
              publishedAt={item.publishedAt}
              publishedAtLabel={item.publishedAtLabel}
              href={`/noticias/${item.slug}`}
              linkLabel={`Leer ${item.title}`}
              description={item.description}
              headingAs="h2"
            />
          </li>
        ))}
      </ul>

      <PublicationPagination section="noticias" pagination={pagination} />
    </>
  )
}
