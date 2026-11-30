import { useId, type ReactNode } from 'react'
import { TextLink } from '@/_components/TextLink'
import { getBortleClass } from '@/_features/bortle'
import { cn } from '@/_utils/cn'
import { useMeasurementOverflow } from '../_hooks/useMeasurementOverflow'
import { getSharedMeasurementPeriod, type MeasurementPeriod, type MeasurementRow } from '../_utils/measurement-row'
import { statusLabels, type MeasurementSort, type MeasurementSortKey } from '../_utils/measurement-table'

const noData = 'Sin datos'

type Column = {
  key: MeasurementSortKey
  label: string
  width: string
  unit?: string
  alignEnd?: boolean
}

const groups: readonly { label: string; columns: readonly Column[] }[] = [
  {
    label: 'Estación',
    columns: [{ key: 'name', label: 'Institución o punto', width: 'w-36 @3xl:w-44' }]
  },
  {
    label: 'Resumen del cielo',
    columns: [
      { key: 'medianMagnitude', label: 'Magnitud media', unit: 'mag/arcsec²', width: 'w-30', alignEnd: true },
      { key: 'bortleLevel', label: 'Bortle', width: 'w-19', alignEnd: true }
    ]
  },
  {
    label: 'Operación',
    columns: [
      { key: 'instrumentType', label: 'Instrumento', width: 'w-26' },
      { key: 'status', label: 'Estado informado', width: 'w-34' },
      { key: 'lastUpdate', label: 'Última actualización', width: 'w-40' }
    ]
  },
  {
    label: 'Últimas lecturas',
    columns: [
      { key: 'lastMagnitude', label: 'Última magnitud', unit: 'mag/arcsec²', width: 'w-34', alignEnd: true },
      { key: 'ambientTemperature', label: 'Temperatura ambiente', unit: '°C', width: 'w-34', alignEnd: true },
      { key: 'skyTemperature', label: 'Temperatura del cielo', unit: '°C', width: 'w-32', alignEnd: true }
    ]
  },
  {
    label: 'Ubicación y procedencia',
    columns: [
      { key: 'location', label: 'Localidad', width: 'w-40' },
      { key: 'commune', label: 'Comuna', width: 'w-36' },
      { key: 'region', label: 'Región', width: 'w-36' },
      { key: 'latitude', label: 'Latitud', unit: '°', width: 'w-26', alignEnd: true },
      { key: 'longitude', label: 'Longitud', unit: '°', width: 'w-26', alignEnd: true },
      { key: 'funding', label: 'Financiamiento', width: 'w-52' }
    ]
  }
]

const columns = groups.flatMap(({ columns }) => columns)
const pointColumnClass = 'bg-background @3xl:sticky @3xl:left-0 @3xl:z-10'

function isSummaryColumn(key: MeasurementSortKey) {
  return key === 'medianMagnitude' || key === 'bortleLevel'
}

function renderDataCell(
  row: MeasurementRow,
  key: Exclude<MeasurementSortKey, 'name'>,
  sharedPeriod: MeasurementPeriod | null
) {
  switch (key) {
    case 'status': {
      if (row.status === null) return noData
      const online = row.status === 'ON'
      return (
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn('relative size-2 shrink-0 rounded-full', online ? 'bg-emerald-400' : 'bg-gray-500')}
          >
            {online && (
              <span className="absolute inset-0 rounded-full bg-inherit opacity-60 motion-safe:animate-ping motion-reduce:hidden" />
            )}
          </span>
          {statusLabels[row.status]}
        </span>
      )
    }
    case 'medianMagnitude':
      return row.medianMagnitude === null ? (
        noData
      ) : (
        <>
          <span className="font-semibold text-primary">{row.labels.medianMagnitude}</span>
          {!sharedPeriod && (
            <span className="mt-0.5 block text-xs text-text">Período: {row.medianPeriod?.label ?? noData}</span>
          )}
        </>
      )
    case 'bortleLevel': {
      const bortle = getBortleClass(row.bortleLevel)
      if (!bortle) return noData
      return (
        <span className="inline-flex items-center gap-1.5" title={bortle.name}>
          <span
            className="size-2 rounded-full ring-1 ring-foreground/40"
            style={{ backgroundColor: bortle.color }}
            aria-hidden="true"
          />
          {bortle.label}
        </span>
      )
    }
    case 'lastUpdate':
      return row.lastUpdate === null ? (
        noData
      ) : (
        <time dateTime={new Date(row.lastUpdate).toISOString()}>{row.labels.lastUpdate}</time>
      )
    case 'lastMagnitude':
    case 'ambientTemperature':
    case 'skyTemperature':
    case 'latitude':
    case 'longitude':
      return row.labels[key] ?? noData
    default:
      return row[key] ?? noData
  }
}

type MeasurementTableProps = {
  rows: readonly MeasurementRow[]
  total: number
  sort: MeasurementSort
  sortBy: (key: MeasurementSortKey) => void
  mobileFiltersEntry: ReactNode
}

export function MeasurementTable({ rows, total, sort, sortBy, mobileFiltersEntry }: MeasurementTableProps) {
  const headingId = useId()
  const descriptionId = useId()
  const scrollId = useId()
  const { scrollRef, railRef, railWidth, onTableScroll, onRailScroll } = useMeasurementOverflow()
  const sharedPeriod = getSharedMeasurementPeriod(rows)

  return (
    <section className="@container min-w-0 space-y-3 pt-3" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id={headingId} className="grow basis-full font-heading text-xl text-foreground sm:basis-auto">
          Estaciones publicadas
        </h2>
        <p className="mr-auto text-sm text-text tabular-nums sm:mr-0" role="status" aria-atomic="true">
          <strong className="font-semibold text-foreground">
            {rows.length} de {total}
          </strong>{' '}
          puntos
          {rows.length === 0 && <span className="sr-only">. Sin coincidencias</span>}
        </p>
        {mobileFiltersEntry}
      </div>
      {sharedPeriod && (
        <p className="text-sm text-text">
          <strong className="font-semibold text-primary">Período de magnitud media:</strong> {sharedPeriod.label}
        </p>
      )}
      <div className="isolate">
        <div
          className="scrollbar-none overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-md border border-border bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @3xl:scroll-pl-48 [&::-webkit-scrollbar]:hidden"
          ref={scrollRef}
          onScroll={onTableScroll}
          id={scrollId}
          tabIndex={0}
          role="region"
          aria-labelledby={headingId}
          aria-describedby={descriptionId}
        >
          <table className="w-full min-w-472 table-fixed border-separate border-spacing-0 text-left text-sm">
            <caption className="sr-only">Puntos de medición de la red de monitoreo</caption>
            {groups.map(({ label, columns }) => (
              <colgroup key={label}>
                {columns.map(({ key, width }) => <col className={width} key={key} />)}
              </colgroup>
            ))}
            <thead className="bg-background">
              <tr>
                {groups.map(({ label, columns }, index) => (
                  <th
                    key={label}
                    className={cn(
                      'border-b border-border px-2.5 py-2 text-xs font-semibold tracking-wide text-primary uppercase',
                      index === 0 ? pointColumnClass : 'border-l border-border/60',
                      index === 1 ? 'bg-primary/15' : 'bg-linear-to-r from-primary/8 to-primary/8 bg-origin-border'
                    )}
                    colSpan={columns.length}
                    scope="colgroup"
                  >
                    {label}
                  </th>
                ))}
              </tr>
              <tr>
                {columns.map(({ key, label, unit, alignEnd }) => {
                  const direction = sort.key === key ? sort.direction : undefined
                  const isMagnitude = key === 'medianMagnitude' || key === 'lastMagnitude'
                  return (
                    <th
                      aria-sort={direction}
                      className={cn(
                        'border-b border-border p-0 align-middle',
                        alignEnd && 'text-right',
                        isSummaryColumn(key) && 'bg-primary/8',
                        key === 'name' && pointColumnClass
                      )}
                      key={key}
                      scope="col"
                    >
                      <button
                        className={cn(
                          'flex min-h-14 w-full items-center justify-between gap-1 px-2.5 py-2 text-left leading-tight font-semibold hover:text-primary hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                          alignEnd && 'justify-end text-right',
                          isMagnitude && 'gap-2'
                        )}
                        type="button"
                        onClick={() => sortBy(key)}
                      >
                        <span className={cn(isMagnitude && 'min-w-0 leading-snug text-balance')}>
                          {label}
                          {unit && (
                            <small
                              className={cn(
                                'block text-xs font-normal whitespace-nowrap text-text',
                                isMagnitude && 'mt-1'
                              )}
                            >
                              {unit}
                            </small>
                          )}
                        </span>
                        <span
                          className={cn(isMagnitude && 'w-4 shrink-0 text-center', direction ? 'text-primary' : 'text-text')}
                          aria-hidden="true"
                        >
                          {direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}
                        </span>
                      </button>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td className="py-3" colSpan={columns.length}>
                    <span className="sticky left-2.5 block w-max text-text">Sin coincidencias</span>
                  </td>
                </tr>
              )}
              {rows.map((row) => (
                <tr className="group/row even:bg-foreground/3" key={row.id}>
                  {columns.map(({ key, alignEnd }) =>
                    key === 'name' ? (
                      <th
                        className={cn(
                          'border-r border-b border-border/60 px-2.5 py-2 text-left font-semibold wrap-anywhere group-even/row:bg-linear-to-r group-even/row:from-foreground/3 group-even/row:to-foreground/3',
                          pointColumnClass
                        )}
                        key={key}
                        scope="row"
                      >
                        {row.detailHref ? (
                          <TextLink href={row.detailHref} size="sm" arrow={false}>
                            {row.name}
                          </TextLink>
                        ) : (
                          row.name
                        )}
                      </th>
                    ) : (
                      <td
                        className={cn(
                          'border-b border-border/60 px-2.5 py-2 wrap-anywhere',
                          alignEnd && 'text-right tabular-nums',
                          isSummaryColumn(key) && 'bg-primary/6',
                          row[key] === null && 'whitespace-nowrap text-text'
                        )}
                        key={key}
                      >
                        {renderDataCell(row, key, sharedPeriod)}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          className="sticky bottom-0 z-20 -mt-px bg-[#010005] pb-[calc(1rem+env(safe-area-inset-bottom))] forced-colors:bg-[Canvas]"
          hidden={railWidth === 0}
        >
          <div
            className={cn(
              'overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-b-md border border-border bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
              // A sized native scrollbar remains visible where overlay bars usually auto-hide.
              '[@media(forced-colors:none)]:[&::-webkit-scrollbar]:h-3',
              '[@media(forced-colors:none)]:[&::-webkit-scrollbar-track]:bg-background',
              '[@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:rounded-md [@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:border-2 [@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:border-background [@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:bg-primary',
              'not-[@supports_selector(::-webkit-scrollbar)]:[scrollbar-color:var(--color-primary)_var(--color-background)]',
              'forced-colors:[scrollbar-color:auto]'
            )}
            ref={railRef}
            onScroll={onRailScroll}
            tabIndex={0}
            role="region"
            aria-label="Desplazamiento horizontal de la tabla"
            aria-controls={scrollId}
          >
            <div aria-hidden="true" className="h-1" style={{ width: railWidth }} />
          </div>
        </div>
      </div>
      <p id={descriptionId} className="text-sm text-text">
        {railWidth > 0 && 'Desplaza la tabla horizontalmente para ver todas las columnas. '}
        Selecciona un encabezado para ordenar.
      </p>
    </section>
  )
}
