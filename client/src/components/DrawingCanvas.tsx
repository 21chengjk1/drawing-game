import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { DrawStroke } from '../types/drawing'

export interface DrawingCanvasHandle {
  drawStroke: (stroke: DrawStroke) => void
  loadHistory: (strokes: DrawStroke[]) => void
  clear: () => void
}

interface DrawingCanvasProps {
  width?: number
  height?: number
  color: string
  brushSize: number
  disabled?: boolean
  onStroke: (stroke: DrawStroke) => void
}

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(
  function DrawingCanvas(
    { width = 900, height = 540, color, brushSize, disabled = false, onStroke },
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const isDrawingRef = useRef(false)
    const lastPointRef = useRef<{ x: number; y: number } | null>(null)

    const drawStrokeOnContext = useCallback((stroke: DrawStroke) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.width
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.beginPath()
      ctx.moveTo(stroke.fromX, stroke.fromY)
      ctx.lineTo(stroke.toX, stroke.toY)
      ctx.stroke()
    }, [])

    const clearCanvasContext = useCallback(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }, [])

    const loadHistoryOnContext = useCallback(
      (strokes: DrawStroke[]) => {
        clearCanvasContext()
        for (const stroke of strokes) {
          drawStrokeOnContext(stroke)
        }
      },
      [clearCanvasContext, drawStrokeOnContext],
    )

    useImperativeHandle(
      ref,
      () => ({
        drawStroke: drawStrokeOnContext,
        loadHistory: loadHistoryOnContext,
        clear: clearCanvasContext,
      }),
      [drawStrokeOnContext, loadHistoryOnContext, clearCanvasContext],
    )

    const getCanvasCoordinates = (
      event: ReactPointerEvent<HTMLCanvasElement>,
    ) => {
      const canvas = canvasRef.current
      if (!canvas) return null

      const rect = canvas.getBoundingClientRect()
      const scaleX = canvas.width / rect.width
      const scaleY = canvas.height / rect.height

      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      }
    }

    const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (disabled || event.button !== 0) return

      const point = getCanvasCoordinates(event)
      if (!point) return

      event.currentTarget.setPointerCapture(event.pointerId)
      isDrawingRef.current = true
      lastPointRef.current = point

      // Draw a dot immediately so single clicks show up and sync
      const dotStroke: DrawStroke = {
        fromX: point.x,
        fromY: point.y,
        toX: point.x + 0.01,
        toY: point.y + 0.01,
        color,
        width: brushSize,
      }
      drawStrokeOnContext(dotStroke)
      onStroke(dotStroke)
    }

    const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current || disabled) return

      const nextPoint = getCanvasCoordinates(event)
      const prevPoint = lastPointRef.current
      if (!nextPoint || !prevPoint) return

      const stroke: DrawStroke = {
        fromX: prevPoint.x,
        fromY: prevPoint.y,
        toX: nextPoint.x,
        toY: nextPoint.y,
        color,
        width: brushSize,
      }

      drawStrokeOnContext(stroke)
      onStroke(stroke)
      lastPointRef.current = nextPoint
    }

    const endDrawing = (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return
      isDrawingRef.current = false
      lastPointRef.current = null
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    }

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className={`drawing-canvas${disabled ? ' drawing-canvas--disabled' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrawing}
        onPointerCancel={endDrawing}
      />
    )
  },
)
