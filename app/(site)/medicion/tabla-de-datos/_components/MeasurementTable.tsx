'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { cn } from '@/_utils/cn'
import { useMeasurementOverflow } from '../_hooks/useMeasurementOverflow'
import { getSharedMeasurementPeriod, type MeasurementPeriod, type MeasurementRow } from '../_utils/measurement-row'
import {
  defaultSort,
  emptyFilters,
  getVisibleMeasurementRows,
  statusLabels,
  type MeasurementFiltersState,
  type MeasurementSort,
  type MeasurementSortKey
} from '../_utils/measurement-table'
import { MeasurementFilters } from './MeasurementFilters'

const noData = 'Sin datos'

const mainColumns = [
  ['name', 'Institución o punto'],
  ['location', 'Localidad'],
  ['commune', 'Comuna'],
  ['region', 'Región'],
  ['instrumentType', 'Instrumento'],
  ['status', 'Estado informado'],
  ['bortleLevel', 'Escala Bortle'],
  ['medianMagnitude', 'Magnitud media (mag/arcsec²)'],
  ['lastUpdate', 'Última actualización']
] as const satisfies readonly (readonly [MeasurementSortKey, string])[]

const technicalColumns = [
  ['lastMagnitude', 'Última magnitud informada (mag/arcsec²)'],
  ['ambientTemperature', 'Última temperatura ambiente (°C)'],
  ['skyTemperature', 'Última temperatura del cielo (°C)'],
  ['latitude', 'Latitud (°)'],
  ['longitude', 'Longitud (°)'],
  ['funding', 'Financiamiento']
] as const satisfies readonly (readonly [MeasurementSortKey, string])[]

const pointColumnClass = 'min-w-32 max-w-56 wrap-anywhere @3xl:sticky @3xl:left-0 @3xl:z-10 @3xl:bg-background'
const scrollButtonClass =
  'rounded-md border border-border px-3 py-2 text-primary aria-disabled:opacity-50 aria-[disabled=false]:hover:border-primary'

function renderDataCell(
  row: MeasurementRow,
  key: Exclude<MeasurementSortKey, 'name'>,
  sharedPeriod: MeasurementPeriod | null
) {
  switch (key) {
    case 'status':
      return row.status === null ? noData : statusLabels[row.status]
    case 'medianMagnitude':
      return (
        <>
          {row.labels.medianMagnitude ?? noData}
          {!sharedPeriod && row.medianMagnitude !== null && (
            <span className="block text-xs text-text">Período: {row.medianPeriod?.label ?? noData}</span>
          )}
        </>
      )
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

export function MeasurementTable({ rows }: { rows: readonly MeasurementRow[] }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState(defaultSort)
  const [showTechnical, setShowTechnical] = useState(false)
  const { scrollRef, canScrollLeft, canScrollRight, scrollHorizontally } = useMeasurementOverflow()
  const scrollId = useId()
  const hasOverflow = canScrollLeft || canScrollRight
  const visibleRows = getVisibleMeasurementRows(rows, filters, sort)
  const sharedPeriod = getSharedMeasurementPeriod(visibleRows)
  const columns = showTechnical ? [...mainColumns, ...technicalColumns] : mainColumns

  function setFilter(field: keyof MeasurementFiltersState, value: string) {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  function sortBy(key: MeasurementSortKey) {
    setSort((current): MeasurementSort => ({
      key,
      direction: current.key === key && current.direction === 'ascending' ? 'descending' : 'ascending'
    }))
  }

  function toggleTechnical(checked: boolean) {
    setShowTechnical(checked)
    if (!checked && technicalColumns.some(([key]) => key === sort.key)) setSort(defaultSort)
  }

  return (
    <div className="@container min-w-0 space-y-3">
      <MeasurementFilters
        rows={rows}
        filters={filters}
        setFilter={setFilter}
        clearFilters={() => setFilters(emptyFilters)}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p role="status" aria-atomic="true">
          {visibleRows.length} de {rows.length} puntos
          {visibleRows.length === 0 && <span className="sr-only">. Sin coincidencias</span>}
        </p>
        <label className="inline-flex min-h-9 cursor-pointer items-center gap-2">
          <input
            className="size-4 accent-primary"
            type="checkbox"
            checked={showTechnical}
            onChange={(event) => toggleTechnical(event.target.checked)}
          />
          Mostrar datos técnicos
        </label>
      </div>
      {sharedPeriod && <p className="text-sm text-text">Período de magnitud media: {sharedPeriod.label}</p>}
      {hasOverflow && (
        <div className="flex flex-wrap gap-2 text-sm">
          <button
            className={scrollButtonClass}
            type="button"
            aria-controls={scrollId}
            aria-disabled={!canScrollLeft}
            onClick={() => canScrollLeft && scrollHorizontally(-1)}
          >
            <span aria-hidden="true">← </span>Desplazar a la izquierda
          </button>
          <button
            className={scrollButtonClass}
            type="button"
            aria-controls={scrollId}
            aria-disabled={!canScrollRight}
            onClick={() => canScrollRight && scrollHorizontally(1)}
          >
            Desplazar a la derecha<span aria-hidden="true"> →</span>
          </button>
        </div>
      )}
      <div
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-primary motion-safe:scroll-smooth @3xl:scroll-pl-56"
        id={scrollId}
        ref={scrollRef}
        tabIndex={hasOverflow ? 0 : undefined}
        role="region"
        aria-label="Tabla de datos de medición"
      >
        <table className="w-full border-separate border-spacing-0 text-left text-sm">
          <caption className="sr-only">Puntos de medición de la red de monitoreo</caption>
          <thead>
            <tr className="text-primary">
              {columns.map(([key, label]) => {
                const direction = sort.key === key ? sort.direction : undefined
                return (
                  <th
                    aria-sort={direction}
                    className={cn('border-b border-border', key === 'name' && pointColumnClass)}
                    key={key}
                    scope="col"
                  >
                    <button
                      className="flex w-full items-center gap-2 p-3 text-left hover:underline focus-visible:-outline-offset-2"
                      type="button"
                      onClick={() => sortBy(key)}
                    >
                      {label}
                      <span aria-hidden="true">
                        {direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}
                      </span>
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 && (
              <tr>
                <td className="border-b border-border p-3" colSpan={columns.length}>
                  Sin coincidencias
                </td>
              </tr>
            )}
            {visibleRows.map((row) => (
              <tr key={row.id}>
                {columns.map(([key]) =>
                  key === 'name' ? (
                    <th
                      className={cn('border-b border-border p-3 font-medium', pointColumnClass)}
                      key={key}
                      scope="row"
                    >
                      {row.detailHref ? (
                        <Link className="text-primary underline underline-offset-4" href={row.detailHref}>
                          {row.name}
                        </Link>
                      ) : (
                        row.name
                      )}
                    </th>
                  ) : (
                    <td className="border-b border-border p-3" key={key}>
                      {renderDataCell(row, key, sharedPeriod)}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
