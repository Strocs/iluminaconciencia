import { useId } from 'react'
import type { MeasurementRow } from '../_utils/measurement-row'
import { filterFields, getFilterOptions, type MeasurementFiltersState } from '../_utils/measurement-table'

const controlClass = 'min-w-0 rounded-md border border-border bg-background px-3 py-2 text-foreground'

type MeasurementFiltersProps = {
  rows: readonly MeasurementRow[]
  filters: MeasurementFiltersState
  setFilter: (field: keyof MeasurementFiltersState, value: string) => void
  clearFilters: () => void
}

export function MeasurementFilters({ rows, filters, setFilter, clearFilters }: MeasurementFiltersProps) {
  const filterId = useId()

  return (
    <fieldset className="min-w-0 space-y-3 rounded-md border border-border p-3 text-sm">
      <legend className="px-1 font-semibold text-primary">Filtros</legend>
      <label className="grid gap-1">
        Buscar por institución, localidad o comuna
        <input
          className={controlClass}
          type="search"
          value={filters.query}
          onChange={(event) => setFilter('query', event.target.value)}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {filterFields.map(([field, label]) => {
          const id = `${filterId}-${field}`

          return (
            <div className="grid min-w-0 gap-1" key={field}>
              <label htmlFor={id}>{label}</label>
              <select
                className={controlClass}
                id={id}
                value={filters[field]}
                onChange={(event) => setFilter(field, event.target.value)}
              >
                <option value="">Sin filtro</option>
                {getFilterOptions(rows, field).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )
        })}
      </div>
      <button
        className="rounded-md border border-border px-3 py-2 text-primary hover:border-primary"
        type="button"
        onClick={clearFilters}
      >
        Limpiar filtros
      </button>
    </fieldset>
  )
}
