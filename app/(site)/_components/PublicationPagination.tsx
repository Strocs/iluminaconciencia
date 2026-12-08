import { Button } from '@/_components/Button'
import type { Pagination } from '@/_hooks/usePagination'

export function PublicationPagination({
  section,
  pagination
}: {
  section: 'noticias' | 'artículos'
  pagination: Pagination
}) {
  const { page, pageCount, hasPreviousPage, hasNextPage, previousPage, nextPage } = pagination
  if (pageCount <= 1) return null
  const items = section === 'noticias' ? 'noticias' : 'publicaciones'
  return (
    <nav
      aria-label={`Paginación de ${section}`}
      className="order-last col-span-full flex flex-wrap items-center justify-center gap-4"
    >
      <Button
        as="btn"
        variant="neutral"
        size="sm"
        disabled={!hasPreviousPage}
        onClick={() => void previousPage()}
        aria-label={`Mostrar ${items} anteriores`}
      >
        Anterior
      </Button>
      <p aria-live="polite" aria-atomic="true" className="font-body text-sm text-text">
        Página {page} de {pageCount}
      </p>
      <Button
        as="btn"
        variant="neutral"
        size="sm"
        disabled={!hasNextPage}
        onClick={() => void nextPage()}
        aria-label={`Mostrar ${items} siguientes`}
      >
        Siguiente
      </Button>
    </nav>
  )
}
