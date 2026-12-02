import { useId, type ReactNode } from 'react'
import { TextLink } from '@/_components/TextLink'
import { getBortleClass } from '@/_features/bortle'
import { cn } from '@/_utils/cn'
import { useMeasurementOverflow } from '../_hooks/useMeasurementOverflow'
import type { MeasurementRow } from '../_utils/measurement-row'
import { statusLabels, type MeasurementSort, type MeasurementSortKey } from '../_utils/measurement-table'

const noData = 'Sin datos'

type Column = {
  key: MeasurementSortKey
  label: string
  width: string
  detail?: string
  alignEnd?: boolean
}

const groups: readonly { label: string; columns: readonly Column[] }[] = [
  {
    label: 'Estación',
    columns: [{ key: 'name', label: 'Institución o punto', width: 'w-38 sm:w-52 @3xl:w-70' }]
  },
  {
    label: 'Calidad del cielo',
    columns: [
      { key: 'medianMagnitude', label: 'Mag. media', detail: 'mag/arcsec²', width: 'w-35', alignEnd: true },
      { key: 'bortleLevel', label: 'Bortle', width: 'w-21', alignEnd: true },
      { key: 'medianPeriod', label: 'Período', detail: 'magnitud media', width: 'w-42' }
    ]
  },
  {
    label: 'Operación',
    columns: [
      { key: 'status', label: 'Estado', width: 'w-33' },
      { key: 'instrumentType', label: 'Instrumento', width: 'w-30' }
    ]
  },
  {
    label: 'Últimas lecturas',
    columns: [
      { key: 'ambientTemperature', label: 'T. amb.', detail: '°C', width: 'w-28', alignEnd: true },
      { key: 'skyTemperature', label: 'T. cielo', detail: '°C', width: 'w-28', alignEnd: true },
      { key: 'lastMagnitude', label: 'Últ. mag.', detail: 'mag/arcsec²', width: 'w-36', alignEnd: true },
      { key: 'lastUpdate', label: 'Últ. actualización', width: 'w-40' }
    ]
  },
  {
    label: 'Ubicación y procedencia',
    columns: [
      { key: 'commune', label: 'Comuna', width: 'w-34' },
      { key: 'region', label: 'Región', width: 'w-34' },
      { key: 'latitude', label: 'Latitud', detail: '°', width: 'w-30', alignEnd: true },
      { key: 'longitude', label: 'Longitud', detail: '°', width: 'w-30', alignEnd: true },
      { key: 'funding', label: 'Financiamiento', width: 'w-52' }
    ]
  }
]

const columns = groups.flatMap(({ columns }) => columns)
const groupStarts = new Set(groups.slice(1).map(({ columns: [{ key }] }) => key))
const pointColumnClass = '@3xl:sticky @3xl:left-0 @3xl:z-10'
const scrollRailClass = cn(
  'rounded-full bg-(--measurement-track) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
  '[@media(forced-colors:none)]:[&::-webkit-scrollbar-track]:rounded-full [@media(forced-colors:none)]:[&::-webkit-scrollbar-track]:bg-(--measurement-track)',
  '[@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:rounded-full [@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:border-2 [@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:border-(--measurement-track) [@media(forced-colors:none)]:[&::-webkit-scrollbar-thumb]:bg-primary',
  'not-[@supports_selector(::-webkit-scrollbar)]:[scrollbar-color:var(--color-primary)_var(--measurement-track)] forced-colors:[scrollbar-color:auto]'
)

function renderDataCell(row: MeasurementRow, key: Exclude<MeasurementSortKey, 'name'>) {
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
        <span className="font-semibold text-primary/80">{row.labels.medianMagnitude}</span>
      )
    case 'medianPeriod':
      return row.medianPeriod?.label ?? noData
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
  editorialEntry: ReactNode
}

export function MeasurementTable({ rows, total, sort, sortBy, editorialEntry }: MeasurementTableProps) {
  const headingId = useId()
  const descriptionId = useId()
  const scrollId = useId()
  const {
    scrollRef,
    horizontalRailRef,
    verticalRailRef,
    railWidth,
    railHeight,
    onTableScroll,
    onHorizontalRailScroll,
    onVerticalRailScroll
  } = useMeasurementOverflow()

  return (
    <section
      className="@container min-w-0 space-y-2 [--measurement-group:color-mix(in_srgb,var(--color-foreground)_9%,var(--measurement-surface))] [--measurement-head:color-mix(in_srgb,var(--color-foreground)_6%,var(--measurement-surface))] [--measurement-stripe:color-mix(in_srgb,var(--color-foreground)_3%,var(--measurement-surface))] [--measurement-surface:color-mix(in_srgb,var(--color-background)_65%,black)] [--measurement-track:color-mix(in_srgb,var(--color-foreground)_15%,var(--measurement-surface))]"
      aria-labelledby={headingId}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={headingId} className="font-semibold text-foreground">
          Estaciones publicadas
        </h2>
        <p className="text-sm text-text tabular-nums" role="status" aria-atomic="true">
          <strong className="font-semibold text-foreground">
            {rows.length} de {total}
          </strong>{' '}
          puntos
          {rows.length === 0 && <span className="sr-only">. Sin coincidencias</span>}
        </p>
        {editorialEntry}
      </div>
      <div className={cn('isolate grid gap-1.5', railHeight ? 'grid-cols-[minmax(0,1fr)_1rem]' : 'grid-cols-1')}>
        <div
          className="col-start-1 row-start-1 max-h-[min(65dvh,36rem)] min-w-0 scroll-pt-28 scrollbar-none overflow-auto overscroll-x-contain rounded-md border border-foreground/18 bg-(--measurement-surface) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:max-h-[min(74dvh,46rem)] @3xl:scroll-pl-70 [&::-webkit-scrollbar]:hidden"
          ref={scrollRef}
          onScroll={onTableScroll}
          id={scrollId}
          tabIndex={0}
          role="region"
          aria-labelledby={headingId}
          aria-describedby={descriptionId}
        >
          <table className="w-full min-w-511 table-fixed border-separate border-spacing-0 text-left text-sm sm:min-w-525 @3xl:min-w-543">
            <caption className="sr-only">Puntos de medición de la red de monitoreo</caption>
            {groups.map(({ label, columns }) => (
              <colgroup key={label}>
                {columns.map(({ key, width }) => (
                  <col className={width} key={key} />
                ))}
              </colgroup>
            ))}
            <thead className="sticky top-0 z-20">
              <tr className="bg-(--measurement-group)">
                {groups.map(({ label, columns }, index) => (
                  <th
                    key={label}
                    className={cn(
                      'border-b border-foreground/12 px-3 py-2.5 text-xs font-semibold tracking-wide text-primary/80 uppercase',
                      index === 0 ? cn(pointColumnClass, 'bg-(--measurement-group)') : 'border-s'
                    )}
                    colSpan={columns.length}
                    scope="colgroup"
                  >
                    {label}
                  </th>
                ))}
              </tr>
              <tr className="bg-(--measurement-head)">
                {columns.map(({ key, label, detail, alignEnd }) => {
                  const direction = sort.key === key ? sort.direction : undefined
                  return (
                    <th
                      aria-sort={direction}
                      className={cn(
                        'border-b border-foreground/12 p-0 align-top',
                        groupStarts.has(key) && 'border-s',
                        key === 'name' && cn(pointColumnClass, 'bg-(--measurement-head)')
                      )}
                      key={key}
                      scope="col"
                    >
                      <button
                        className={cn(
                          'flex min-h-13 w-full items-start justify-between gap-1 p-3 text-start leading-tight font-semibold hover:text-primary hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                          alignEnd && 'flex-row-reverse text-end'
                        )}
                        type="button"
                        onClick={() => sortBy(key)}
                      >
                        <span className="min-w-0">
                          {label}
                          {detail && <small className="block text-xs font-normal text-text">{detail}</small>}
                        </span>
                        <span className={cn('shrink-0', direction ? 'text-primary' : 'text-text')} aria-hidden="true">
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
                <tr className="group/row even:bg-(--measurement-stripe)" key={row.id}>
                  {columns.map(({ key, alignEnd }) =>
                    key === 'name' ? (
                      <th
                        className={cn(
                          'border-b border-foreground/12 bg-(--measurement-surface) px-3 py-2 text-left font-semibold wrap-anywhere group-even/row:bg-(--measurement-stripe)',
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
                        {row.location && <span className="block text-xs font-normal text-text">{row.location}</span>}
                      </th>
                    ) : (
                      <td
                        className={cn(
                          'border-b border-foreground/12 px-3 py-2 wrap-anywhere',
                          alignEnd && 'text-right tabular-nums',
                          groupStarts.has(key) && 'border-s',
                          key === 'medianPeriod' && 'text-xs text-text tabular-nums',
                          row[key] === null && 'whitespace-nowrap text-text'
                        )}
                        key={key}
                      >
                        {renderDataCell(row, key)}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          className={cn(
            'col-start-1 row-start-2 h-4 min-w-0 overflow-x-auto overflow-y-hidden overscroll-x-contain [@media(forced-colors:none)]:[&::-webkit-scrollbar]:h-4',
            scrollRailClass
          )}
          hidden={railWidth === 0}
          ref={horizontalRailRef}
          onScroll={onHorizontalRailScroll}
          tabIndex={0}
          role="region"
          aria-label="Desplazamiento horizontal de la tabla"
          aria-controls={scrollId}
        >
          {/* A zero-area spacer would not contribute to the native scroll range. */}
          <div aria-hidden="true" className="h-px" style={{ width: railWidth }} />
        </div>
        <div className="relative col-start-2 row-start-1" hidden={railHeight === 0}>
          <div
            className={cn(
              'absolute inset-0 overflow-x-hidden overflow-y-auto [@media(forced-colors:none)]:[&::-webkit-scrollbar]:w-4',
              scrollRailClass
            )}
            ref={verticalRailRef}
            onScroll={onVerticalRailScroll}
            tabIndex={0}
            role="region"
            aria-label="Desplazamiento vertical de la tabla"
            aria-controls={scrollId}
          >
            <div aria-hidden="true" className="w-px" style={{ height: railHeight }} />
          </div>
        </div>
      </div>
      <p id={descriptionId} className="sr-only">
        Desplaza la tabla vertical u horizontalmente para ver los datos. Selecciona un encabezado para ordenar.
      </p>
    </section>
  )
}
