import { useCallback, useRef, useState } from 'react'

export function useMeasurementOverflow() {
  const scroller = useRef<HTMLDivElement>(null)
  const [{ canScrollLeft, canScrollRight }, setEdges] = useState({ canScrollLeft: false, canScrollRight: false })

  const scrollRef = useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    scroller.current = element

    const updateEdges = () => {
      const { scrollLeft, scrollWidth, clientWidth } = element
      const overflow = scrollWidth - clientWidth
      const next = {
        canScrollLeft: overflow > 0 && scrollLeft > 0.5,
        canScrollRight: overflow > 0 && overflow - scrollLeft > 0.5
      }
      setEdges((previous) =>
        previous.canScrollLeft === next.canScrollLeft && previous.canScrollRight === next.canScrollRight
          ? previous
          : next
      )
    }

    const observer = new ResizeObserver(updateEdges)
    observer.observe(element)
    // The table can resize independently of its scroll viewport.
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    element.addEventListener('scroll', updateEdges, { passive: true })
    updateEdges()

    return () => {
      observer.disconnect()
      element.removeEventListener('scroll', updateEdges)
      scroller.current = null
    }
  }, [])

  function scrollHorizontally(direction: -1 | 1) {
    const element = scroller.current
    if (element) element.scrollBy({ left: direction * element.clientWidth * 0.65 })
  }

  return { scrollRef, canScrollLeft, canScrollRight, scrollHorizontally }
}
