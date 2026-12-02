import { useCallback, useRef, useState, type UIEvent } from 'react'

const axes = {
  x: { offset: 'scrollLeft', client: 'clientWidth', extent: 'scrollWidth', outer: 'offsetWidth' },
  y: { offset: 'scrollTop', client: 'clientHeight', extent: 'scrollHeight', outer: 'offsetHeight' }
} as const

type Axis = keyof typeof axes

const scrollTolerance = 0.5

function railLength(viewport: HTMLDivElement, axis: Axis) {
  const { client, extent, outer } = axes[axis]
  const overflow = viewport[extent] - viewport[client]
  // The external rail spans the border box; its range must match the inner viewport.
  return overflow > 0 ? viewport[outer] + overflow : 0
}

export function useMeasurementOverflow() {
  const [{ railWidth, railHeight }, setRailSizes] = useState({ railWidth: 0, railHeight: 0 })
  const viewport = useRef<HTMLDivElement>(null)
  const rails = useRef({ x: null as HTMLDivElement | null, y: null as HTMLDivElement | null })
  const mirroredOffsets = useRef({ x: new WeakMap<HTMLDivElement, number>(), y: new WeakMap<HTMLDivElement, number>() })

  const mirrorScroll = useCallback((source: HTMLDivElement, target: HTMLDivElement | null, axis: Axis) => {
    const { client, extent, offset } = axes[axis]
    if (!target?.[client]) return

    const position = Math.min(Math.max(source[offset], 0), target[extent] - target[client])
    const previous = target[offset]
    if (Math.abs(previous - position) <= scrollTolerance) return

    target[offset] = position
    if (target[offset] !== previous) mirroredOffsets.current[axis].set(target, target[offset])
  }, [])

  const scrollRef = useCallback(
    (element: HTMLDivElement | null) => {
      viewport.current = element
      if (!element) return

      const measure = () => {
        const railWidth = railLength(element, 'x')
        const railHeight = railLength(element, 'y')
        const focused = element.ownerDocument.activeElement
        if (focused && ((!railWidth && focused === rails.current.x) || (!railHeight && focused === rails.current.y))) {
          element.focus({ preventScroll: true })
        }
        setRailSizes((current) =>
          current.railWidth === railWidth && current.railHeight === railHeight ? current : { railWidth, railHeight }
        )

        if (railWidth) mirrorScroll(element, rails.current.x, 'x')
        if (railHeight) mirrorScroll(element, rails.current.y, 'y')
      }
      const observer = new ResizeObserver(measure)
      observer.observe(element)
      if (element.firstElementChild) observer.observe(element.firstElementChild)
      measure()

      return () => {
        observer.disconnect()
        viewport.current = null
      }
    },
    [mirrorScroll]
  )

  const horizontalRailRef = useCallback(
    (element: HTMLDivElement | null) => {
      rails.current.x = element
      if (element && railWidth && viewport.current) mirrorScroll(viewport.current, element, 'x')
    },
    [mirrorScroll, railWidth]
  )

  const verticalRailRef = useCallback(
    (element: HTMLDivElement | null) => {
      rails.current.y = element
      if (element && railHeight && viewport.current) mirrorScroll(viewport.current, element, 'y')
    },
    [mirrorScroll, railHeight]
  )

  function syncScroll(source: HTMLDivElement, target: HTMLDivElement | null, axis: Axis) {
    const offsets = mirroredOffsets.current[axis]
    const expected = offsets.get(source)
    offsets.delete(source)
    // Programmatic scrolling emits events too; suppress only the axis we wrote.
    if (expected !== undefined && Math.abs(source[axes[axis].offset] - expected) <= scrollTolerance) return
    mirrorScroll(source, target, axis)
  }

  return {
    scrollRef,
    horizontalRailRef,
    verticalRailRef,
    railWidth,
    railHeight,
    onTableScroll(event: UIEvent<HTMLDivElement>) {
      syncScroll(event.currentTarget, rails.current.x, 'x')
      syncScroll(event.currentTarget, rails.current.y, 'y')
    },
    onHorizontalRailScroll: (event: UIEvent<HTMLDivElement>) => syncScroll(event.currentTarget, viewport.current, 'x'),
    onVerticalRailScroll: (event: UIEvent<HTMLDivElement>) => syncScroll(event.currentTarget, viewport.current, 'y')
  }
}
