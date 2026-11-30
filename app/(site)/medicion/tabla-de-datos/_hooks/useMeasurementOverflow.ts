import { useCallback, useRef, useState, type UIEvent } from 'react'

const scrollTolerance = 0.5

export function useMeasurementOverflow() {
  const [railWidth, setRailWidth] = useState(0)
  const tableViewport = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const mirroredOffsets = useRef(new WeakMap<HTMLDivElement, number>())

  const mirrorScroll = useCallback((source: HTMLDivElement, target: HTMLDivElement | null) => {
    if (!target?.clientWidth) return

    const limit = target.scrollWidth - target.clientWidth
    const left = Math.min(Math.max(source.scrollLeft, 0), limit)
    const previous = target.scrollLeft
    if (Math.abs(previous - left) <= scrollTolerance) return

    target.scrollLeft = left
    const actual = target.scrollLeft
    if (actual !== previous) mirroredOffsets.current.set(target, actual)
  }, [])

  const scrollRef = useCallback((element: HTMLDivElement | null) => {
    tableViewport.current = element
    if (!element) return

    const measure = () => {
      const { clientWidth, scrollWidth } = element
      const overflows = scrollWidth > clientWidth
      setRailWidth(overflows ? scrollWidth : 0)
      if (overflows) mirrorScroll(element, rail.current)
      else if (rail.current?.matches(':focus')) element.focus({ preventScroll: true })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    measure()

    return () => {
      observer.disconnect()
      tableViewport.current = null
    }
  }, [mirrorScroll])

  const railRef = useCallback((element: HTMLDivElement | null) => {
    rail.current = element
    // Sync after a width change has been committed, including when the rail first appears.
    if (element && railWidth && tableViewport.current) mirrorScroll(tableViewport.current, element)
  }, [mirrorScroll, railWidth])

  function syncScroll(source: HTMLDivElement, target: HTMLDivElement | null) {
    const expected = mirroredOffsets.current.get(source)
    mirroredOffsets.current.delete(source)
    // Native scroll events also fire after programmatic writes; don't echo those back.
    if (expected !== undefined && Math.abs(source.scrollLeft - expected) <= scrollTolerance) return
    mirrorScroll(source, target)
  }

  return {
    scrollRef,
    railRef,
    railWidth,
    onTableScroll: (event: UIEvent<HTMLDivElement>) => syncScroll(event.currentTarget, rail.current),
    onRailScroll: (event: UIEvent<HTMLDivElement>) => syncScroll(event.currentTarget, tableViewport.current)
  }
}
