import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react'

interface Options {
  onDrag: (x: number, y: number) => void
  onDragEnd: (x: number, y: number) => void
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function useDialogueDrag({ onDrag, onDragEnd }: Options) {
  const stageRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const lastPos = useRef({ x: 50, y: 68 })

  const updateFromEvent = useCallback(
    (e: ReactPointerEvent, fireEnd: boolean) => {
      if (!stageRef.current) return
      const rect = stageRef.current.getBoundingClientRect()
      const x = clamp(((e.clientX - rect.left) / rect.width) * 100, 5, 95)
      const y = clamp(((e.clientY - rect.top) / rect.height) * 100, 10, 90)
      lastPos.current = { x, y }
      if (fireEnd) onDragEnd(x, y)
      else onDrag(x, y)
    },
    [onDrag, onDragEnd],
  )

  const onHandlePointerDown = useCallback((e: ReactPointerEvent) => {
    e.preventDefault()
    dragging.current = true
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    updateFromEvent(e, false)
  }, [updateFromEvent])

  const onHandlePointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!dragging.current) return
      updateFromEvent(e, false)
    },
    [updateFromEvent],
  )

  const onHandlePointerUp = useCallback(
    (e: ReactPointerEvent) => {
      if (!dragging.current) return
      dragging.current = false
      ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
      updateFromEvent(e, true)
    },
    [updateFromEvent],
  )

  return {
    stageRef,
    handleProps: {
      onPointerDown: onHandlePointerDown,
      onPointerMove: onHandlePointerMove,
      onPointerUp: onHandlePointerUp,
      onPointerCancel: onHandlePointerUp,
    },
  }
}
