import { useCallback, useRef, useState } from 'react'
import {
  DrawingCanvas,
  type DrawingCanvasHandle,
} from './components/DrawingCanvas'
import { useGameHub } from './hooks/useGameHub'
import type { ConnectionStatus, DrawStroke } from './types/drawing'
import './App.css'

const DEFAULT_ROOM_ID = 'DEMO'
const PRESET_COLORS = [
  '#111827',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
]

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  connecting: 'Connecting...',
  connected: 'Connected',
  reconnecting: 'Reconnecting...',
  disconnected: 'Disconnected',
}

function App() {
  const canvasRef = useRef<DrawingCanvasHandle | null>(null)
  const [color, setColor] = useState(PRESET_COLORS[0])
  const [brushSize, setBrushSize] = useState(4)

  const [username] = useState(
    () => `Player-${Math.floor(1000 + Math.random() * 9000)}`,
  )

  const handleReceiveDraw = useCallback((stroke: DrawStroke) => {
    canvasRef.current?.drawStroke(stroke)
  }, [])

  const handleLoadCanvasHistory = useCallback((strokes: DrawStroke[]) => {
    canvasRef.current?.loadHistory(strokes)
  }, [])

  const handleCanvasCleared = useCallback(() => {
    canvasRef.current?.clear()
  }, [])

  const { status, error, hubUrl, sendDraw, clearCanvas } = useGameHub({
    roomId: DEFAULT_ROOM_ID,
    username,
    onReceiveDraw: handleReceiveDraw,
    onLoadCanvasHistory: handleLoadCanvasHistory,
    onCanvasCleared: handleCanvasCleared,
  })

  const isConnected = status === 'connected'

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">Drawing Game</h1>
          <p className="app-subtitle">
            Room <code>{DEFAULT_ROOM_ID}</code> &middot; Open in two tabs to
            test real-time sync
          </p>
        </div>
        <div className={`status-badge status-badge--${status}`}>
          <span className="status-dot" aria-hidden="true" />
          {STATUS_LABELS[status]}
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <strong>Connection error:</strong> {error}. Make sure the server is
          running (<code>cd server &amp;&amp; dotnet run</code>) at{' '}
          <code>{hubUrl}</code>.
        </div>
      )}

      <section className="toolbar" aria-label="Drawing tools">
        <div className="color-swatches" role="group" aria-label="Brush color">
          {PRESET_COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className={`color-swatch${color === swatch ? ' color-swatch--active' : ''}`}
              style={{ backgroundColor: swatch }}
              aria-label={`Select color ${swatch}`}
              aria-pressed={color === swatch}
              onClick={() => setColor(swatch)}
            />
          ))}
        </div>

        <label className="brush-control">
          <span>Size: {brushSize}px</span>
          <input
            type="range"
            min={1}
            max={24}
            value={brushSize}
            onChange={(event) => setBrushSize(Number(event.target.value))}
          />
        </label>

        <button
          type="button"
          className="clear-button"
          onClick={clearCanvas}
          disabled={!isConnected}
        >
          Clear Canvas
        </button>
      </section>

      <main className="canvas-stage">
        <DrawingCanvas
          ref={canvasRef}
          color={color}
          brushSize={brushSize}
          disabled={!isConnected}
          onStroke={sendDraw}
        />
      </main>
    </div>
  )
}

export default App
