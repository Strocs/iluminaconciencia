import { useId } from 'react'
import { BrandStarIcon } from '@/_components/BrandStarIcon'
import { Button } from '@/_components/Button'
import { Select } from '@/_components/Select'
import { bortleClasses } from '@/_features/bortle/bortle-classes'
import { cn } from '@/_utils/cn'
import type { MeasurementRow } from '../_utils/measurement-row'
import { filterFields, getFilterOptions, type MeasurementFiltersState } from '../_utils/measurement-table'

const selectFields = filterFields.filter(([field]) => field === 'region' || field === 'status')
const bortleLevels = bortleClasses.toReversed()
const toggleClassName =
  'h-8 min-w-0 py-0 leading-none font-semibold outline-none aria-pressed:border-primary aria-[pressed=false]:border-border aria-[pressed=false]:bg-background aria-[pressed=false]:text-text aria-[pressed=false]:enabled:hover:border-primary aria-[pressed=false]:enabled:hover:text-primary'
const groupLabelClassName = 'flex w-full items-center gap-2 text-sm leading-tight text-foreground'

type MeasurementFiltersProps = {
  rows: readonly MeasurementRow[]
  matchingCount: number
  filters: MeasurementFiltersState
  setFilter: (field: keyof MeasurementFiltersState, value: string) => void
  clearFilters: () => void
}

export function MeasurementFilters({
  rows,
  matchingCount,
  filters,
  setFilter,
  clearFilters
}: MeasurementFiltersProps) {
  const titleId = useId()
  const availableLevels = new Set(getFilterOptions(rows, 'bortleLevel').map(({ value }) => value))
  const instruments = getFilterOptions(rows, 'instrumentType')

  return (
    <section aria-labelledby={titleId} className="min-w-0 rounded-lg border border-border bg-background p-4 text-sm">
      <header className="space-y-2 border-b border-border pb-3">
        <h2 id={titleId} className="text-xl font-medium text-primary">
          Filtros
        </h2>
        <p className="text-sm leading-snug font-light text-text">Combina los filtros para acotar los puntos de medición.</p>
      </header>

      <div className="space-y-4 py-3">
        <label className="grid min-w-0 gap-2 text-foreground">
          <span className="flex items-start gap-2 leading-tight">
            <BrandStarIcon className="mt-0.5 shrink-0" />
            Buscar por institución, localidad o comuna
          </span>
          <input
            className="min-h-9 w-full min-w-0 rounded-md border border-border bg-background px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            type="search"
            value={filters.query}
            onChange={(event) => setFilter('query', event.target.value)}
          />
        </label>
        {selectFields.map(([field, label]) => (
          <Select
            key={field}
            label={label}
            labelIcon={<BrandStarIcon />}
            variant="transparent"
            value={filters[field]}
            options={[{ value: '', label: 'Sin filtro' }, ...getFilterOptions(rows, field)]}
            onValueChange={(value) => setFilter(field, value)}
          />
        ))}

        <fieldset className="min-w-0 space-y-2 border-t border-border">
          <legend className={groupLabelClassName}>
            <BrandStarIcon />
            Escala de Bortle
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {bortleLevels.map(({ level, label, name }) => {
              const value = String(level)
              const selected = filters.bortleLevel === value
              return (
                <Button
                  key={level}
                  as="btn"
                  size="sm"
                  variant="important"
                  className={cn(toggleClassName, 'px-1')}
                  aria-pressed={selected}
                  aria-label={'Bortle ' + label + ': ' + name}
                  disabled={!selected && !availableLevels.has(value)}
                  onClick={() => setFilter('bortleLevel', selected ? '' : value)}
                >
                  {label}
                </Button>
              )
            })}
          </div>
          <p className="text-xs leading-normal font-light tracking-tight text-text">
            1: cielo excelente (más oscuro)
            <br />
            9: cielo muy afectado (más brillante)
          </p>
        </fieldset>

        <fieldset className="min-w-0 space-y-2 border-t border-border">
          <legend className={groupLabelClassName}>
            <BrandStarIcon />
            Fotómetros
          </legend>
          <div className="flex flex-col gap-2">
            {instruments.map(({ value, label }) => {
              const selected = filters.instrumentType === value
              return (
                <Button
                  key={value}
                  as="btn"
                  size="sm"
                  variant="important"
                  className={cn(toggleClassName, 'w-full gap-2 px-2')}
                  aria-pressed={selected}
                  onClick={() => setFilter('instrumentType', selected ? '' : value)}
                >
                  {label}
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="currentColor">
                    <rect
                      x="3"
                      y="3"
                      width="10"
                      height="10"
                      rx="1"
                      transform={value === 'TESS-W' ? 'rotate(45 8 8)' : undefined}
                    />
                  </svg>
                </Button>
              )
            })}
          </div>
        </fieldset>
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <p
          className="text-center leading-none font-light text-text tabular-nums 2xl:hidden"
          role="status"
          aria-atomic="true"
        >
          {matchingCount} de {rows.length} puntos
          {matchingCount === 0 && '. Sin coincidencias'}
        </p>
        <Button as="btn" size="sm" className="min-h-9 w-full" onClick={clearFilters}>
          Limpiar filtros
        </Button>
      </div>
    </section>
  )
}
