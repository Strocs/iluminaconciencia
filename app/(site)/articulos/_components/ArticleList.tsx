'use client'

import { PublicationPagination } from '../../_components/PublicationPagination'
import { PublicationCard } from '@/_features/publications/PublicationCard'
import type { Article } from '@/_dal/articles/types'
import { usePagination } from '@/_hooks/usePagination'

interface ArticleListProps {
  articles: Article[]
}

export function ArticleList({ articles }: ArticleListProps) {
  const pagination = usePagination({ totalItems: articles.length, pageSize: 8 })
  const { startIndex, endIndex } = pagination
  const pageArticles = articles.slice(startIndex, endIndex)

  if (articles.length === 0) {
    return <p className="py-8 text-center font-body text-text">No hay publicaciones disponibles por el momento.</p>
  }

  return (
    <>
      <ul className="grid min-w-0 grid-cols-1 gap-x-8 md:grid-cols-2">
        {pageArticles.map((article) => (
          <li key={article.id} className="min-w-0">
            <PublicationCard
              title={article.title}
              image={article.image}
              publishedAt={article.publishedAt}
              publishedAtLabel={article.publishedAtLabel}
              href={article.resourceUrl}
              external
              linkLabel={`Ver publicación: ${article.title} (se abre en una nueva pestaña)`}
              headingAs="h2"
            />
          </li>
        ))}
      </ul>

      <PublicationPagination section="artículos" pagination={pagination} />
    </>
  )
}
