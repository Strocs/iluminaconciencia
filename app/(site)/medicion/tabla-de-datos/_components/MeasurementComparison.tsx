'use client'

import { useState, type ReactNode } from 'react'
import { Separator } from '@/_components/Separator'
import { ResponsiveSidebar } from '../../../_features/sidebar/_components/ResponsiveSidebar'
import type { MeasurementRow } from '../_utils/measurement-row'
import {
  defaultSort,
  emptyFilters,
  getVisibleMeasurementRows,
  type MeasurementFiltersState,
  type MeasurementSortKey
} from '../_utils/measurement-table'
import { MeasurementFilters } from './MeasurementFilters'
import { MeasurementTable } from './MeasurementTable'

export function MeasurementComparison({
  rows,
  editorial
}: {
  rows: readonly MeasurementRow[]
  editorial: ReactNode
}) {
  const [filters, setFilters] = useState(emptyFilters)
  const [sort, setSort] = useState(defaultSort)
  const visibleRows = getVisibleMeasurementRows(rows, filters, sort)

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
        label: 'Filtros',
        render: (entry) => (
          <MeasurementTable
            rows={visibleRows}
            total={rows.length}
            sort={sort}
            sortBy={sortBy}
            mobileFiltersEntry={entry}
          />
        )
      }}
    >
      <div className="space-y-5">
        <MeasurementFilters
          rows={rows}
          matchingCount={visibleRows.length}
          filters={filters}
          setFilter={setFilter}
          clearFilters={() => setFilters(emptyFilters)}
        />
        <Separator />
      </div>
      {editorial}
    </ResponsiveSidebar>
  )
}
