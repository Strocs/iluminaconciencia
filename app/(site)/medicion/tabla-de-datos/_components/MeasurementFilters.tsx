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
      <div className="grid grid-cols-2 items-end gap-2 lg:grid-cols-[minmax(13rem,2fr)_repeat(5,minmax(0,1fr))]">
        <label className="col-span-2 grid min-w-0 gap-2 text-sm text-foreground lg:col-span-1">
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
            className="flex flex-col gap-2 space-y-0"
            value={filters[field]}
            options={[{ value: '', label: 'Sin filtro' }, ...getFilterOptions(rows, field)]}
            onValueChange={(value) => setFilter(field, value)}
          />
        ))}
        <div className="col-span-2 justify-self-end lg:col-span-1 lg:justify-self-stretch">{action}</div>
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
