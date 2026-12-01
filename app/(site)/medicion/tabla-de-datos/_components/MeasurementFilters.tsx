import { useRef, type ReactNode } from 'react'
import { Button } from '@/_components/Button'
import { Select } from '@/_components/Select'
import type { MeasurementRow } from '../_utils/measurement-row'
import { filterFields, getFilterOptions, type MeasurementFiltersState } from '../_utils/measurement-table'

type MeasurementFiltersProps = {
  rows: readonly MeasurementRow[]
  filters: MeasurementFiltersState
  setFilter: (field: keyof MeasurementFiltersState, value: string) => void
  clearFilters: () => void
  action: ReactNode
}

export function MeasurementFilters({ rows, filters, setFilter, clearFilters, action }: MeasurementFiltersProps) {
  const searchRef = useRef<HTMLInputElement>(null)
  const hasFilters = Boolean(filters.query.trim()) || filterFields.some(([field]) => Boolean(filters[field]))

  return (
    <form role="search" aria-label="Filtrar estaciones" onSubmit={(event) => event.preventDefault()}>
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid min-w-0 grow basis-full gap-2 text-sm text-foreground sm:grow-2 sm:basis-52">
          Institución, localidad o comuna
          <input
            ref={searchRef}
            className="min-h-9 w-full min-w-0 rounded border border-foreground/35 bg-transparent px-3 py-1.5 text-foreground placeholder:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            placeholder="Buscar estación o localidad"
            type="search"
            value={filters.query}
            onChange={(event) => setFilter('query', event.target.value)}
          />
        </label>
        {filterFields.map(([field, label]) => (
          <Select
            key={field}
            label={label}
            variant="subtle"
            className="flex grow basis-32 flex-col gap-2 space-y-0 sm:basis-26"
            value={filters[field]}
            options={[{ value: '', label: 'Sin filtro' }, ...getFilterOptions(rows, field)]}
            onValueChange={(value) => setFilter(field, value)}
          />
        ))}
        <div className="min-w-0 grow basis-full text-right sm:basis-26">{action}</div>
      </div>
      {hasFilters && (
        <Button
          as="btn"
          size="sm"
          variant="subtle"
          className="mt-2"
          onClick={() => {
            clearFilters()
            searchRef.current?.focus()
          }}
        >
          Limpiar filtros
        </Button>
      )}
    </form>
  )
}
