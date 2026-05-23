import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react'

interface Options {
  width: number
  height: number
  onResize: (width: number, height: number) => void
  onResizeEnd: (width: number, height: number) => void
  getStageRect: () => DOMRect | null
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function useDialogueResize({
  width,
  height,
  onResize,
  onResizeEnd,
  getStageRect,
}: Options) {
  const resizing = useRef(false)
  const start = useRef({ x: 0, y: 0, w: width, h: height })

  const onResizePointerDown = useCallback(
    (e: ReactPointerEvent) => {
      e.preventDefault()
      e.stopPropagation()
      resizing.current = true
      start.current = { x: e.clientX, y: e.clientY, w: width, h: height }
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    },
    [width, height],
  )

  const onResizePointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!resizing.current) return
      const rect = getStageRect()
      if (!rect) return
      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      const newW = clamp(start.current.w + (dx / rect.width) * 100 * 2, 20, 92)
      const newH = clamp(start.current.h + (dy / window.innerHeight) * 100 * 2, 10, 65)
      onResize(newW, newH)
    },
    [getStageRect, onResize],
  )

  const onResizePointerUp = useCallback(
    (e: ReactPointerEvent) => {
      if (!resizing.current) return
      resizing.current = false
      ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
      const rect = getStageRect()
      if (!rect) return
      const dx = e.clientX - start.current.x
      const dy = e.clientY - start.current.y
      const newW = clamp(start.current.w + (dx / rect.width) * 100 * 2, 20, 92)
      const newH = clamp(start.current.h + (dy / window.innerHeight) * 100 * 2, 10, 65)
      onResizeEnd(newW, newH)
    },
    [getStageRect, onResizeEnd],
  )

  return {
    resizeHandleProps: {
      onPointerDown: onResizePointerDown,
      onPointerMove: onResizePointerMove,
      onPointerUp: onResizePointerUp,
      onPointerCancel: onResizePointerUp,
    },
  }
}
