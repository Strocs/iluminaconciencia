'use client'

import { useState, type ReactNode } from 'react'
import { ResponsiveSidebar } from '../../../_features/sidebar/_components/ResponsiveSidebar'
import { getSharedMeasurementPeriod, type MeasurementRow } from '../_utils/measurement-row'
import {
  defaultSort,
  emptyFilters,
  getVisibleMeasurementRows,
  type MeasurementFiltersState,
  type MeasurementSortKey
} from '../_utils/measurement-table'
import { MeasurementExport } from './MeasurementExport'
import { MeasurementFilters } from './MeasurementFilters'
import { MeasurementTable } from './MeasurementTable'

export function MeasurementComparison({ rows, editorial }: { rows: readonly MeasurementRow[]; editorial: ReactNode }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState(defaultSort)
  const visibleRows = getVisibleMeasurementRows(rows, filters, sort)
  const latest = rows.reduce<MeasurementRow | null>(
    (current, row) => (row.lastUpdate !== null && row.lastUpdate > (current?.lastUpdate ?? -Infinity) ? row : current),
    null
  )
  const periodStatus = getSharedMeasurementPeriod(visibleRows)
    ? 'Compartido'
    : visibleRows.some((row) => row.medianPeriod)
      ? 'Varía por estación'
      : 'Sin datos'

  function setFilter(field: keyof MeasurementFiltersState, value: string) {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  function sortBy(key: MeasurementSortKey) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'ascending' ? 'descending' : 'ascending'
    }))
  }

  return (
    <ResponsiveSidebar
      inlineMobileTrigger={{
        label: 'Noticias y artículos',
        render: (editorialEntry) => (
          <div className="min-w-0 space-y-4">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-b border-foreground/12 pb-4 text-sm sm:grid-cols-[2fr_3fr_3fr]">
              <div>
                <dt className="text-text">Estaciones publicadas</dt>
                <dd className="font-semibold text-foreground tabular-nums">{rows.length}</dd>
              </div>
              <div>
                <dt className="text-text">Período de magnitud media</dt>
                <dd className="font-semibold text-foreground">{periodStatus}</dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-text">Última actualización informada</dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {latest?.lastUpdate != null ? (
                    <time dateTime={new Date(latest.lastUpdate).toISOString()}>{latest.labels.lastUpdate}</time>
                  ) : (
                    'Sin datos'
                  )}
                </dd>
              </div>
            </dl>
            <MeasurementFilters
              rows={rows}
              filters={filters}
              setFilter={setFilter}
              clearFilters={() => setFilters(emptyFilters)}
              action={<MeasurementExport rows={visibleRows} />}
            />
            <MeasurementTable
              rows={visibleRows}
              total={rows.length}
              sort={sort}
              sortBy={sortBy}
              editorialEntry={editorialEntry}
            />
          </div>
        )
      }}
    >
      {editorial}
    </ResponsiveSidebar>
  )
}
