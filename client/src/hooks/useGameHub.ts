import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ConnectionStatus, DrawStroke } from '../types/drawing'

const DEFAULT_HUB_URL = import.meta.env.DEV
  ? 'http://localhost:5116/gameHub'
  : '/gameHub'

const HUB_URL = (import.meta.env.VITE_HUB_URL as string | undefined) ?? DEFAULT_HUB_URL

interface UseGameHubOptions {
  roomId: string
  username: string
  onReceiveDraw: (stroke: DrawStroke) => void
  onLoadCanvasHistory: (strokes: DrawStroke[]) => void
  onCanvasCleared: () => void
}

export function useGameHub({
  roomId,
  username,
  onReceiveDraw,
  onLoadCanvasHistory,
  onCanvasCleared,
}: UseGameHubOptions) {
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [error, setError] = useState<string | null>(null)

  const connectionRef = useRef<HubConnection | null>(null)
  const onReceiveDrawRef = useRef(onReceiveDraw)
  const onLoadCanvasHistoryRef = useRef(onLoadCanvasHistory)
  const onCanvasClearedRef = useRef(onCanvasCleared)

  useEffect(() => {
    onReceiveDrawRef.current = onReceiveDraw
  }, [onReceiveDraw])

  useEffect(() => {
    onLoadCanvasHistoryRef.current = onLoadCanvasHistory
  }, [onLoadCanvasHistory])

  useEffect(() => {
    onCanvasClearedRef.current = onCanvasCleared
  }, [onCanvasCleared])

  useEffect(() => {
    let isCancelled = false

    const connection = new HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build()

    connectionRef.current = connection

    connection.on('ReceiveDraw', (stroke: DrawStroke) => {
      onReceiveDrawRef.current(stroke)
    })

    connection.on('LoadCanvasHistory', (strokes: DrawStroke[]) => {
      onLoadCanvasHistoryRef.current(strokes)
    })

    connection.on('CanvasCleared', () => {
      onCanvasClearedRef.current()
    })

    connection.onreconnecting(() => {
      if (!isCancelled) {
        setStatus('reconnecting')
      }
    })

    connection.onreconnected(async () => {
      if (!isCancelled) {
        setStatus('connected')
        setError(null)
        try {
          await connection.invoke('JoinRoom', roomId, username)
        } catch (err) {
          console.error('Failed to rejoin room after reconnect:', err)
        }
      }
    })

    connection.onclose(() => {
      if (!isCancelled) {
        setStatus('disconnected')
      }
    })

    const startConnection = async () => {
      try {
        setStatus('connecting')
        setError(null)
        await connection.start()
        if (isCancelled) {
          await connection.stop()
          return
        }
        await connection.invoke('JoinRoom', roomId, username)
        if (!isCancelled) {
          setStatus('connected')
        }
      } catch (err) {
        if (!isCancelled) {
          setStatus('disconnected')
          setError(
            err instanceof Error ? err.message : 'Failed to connect to GameHub',
          )
        }
      }
    }

    void startConnection()

    return () => {
      isCancelled = true
      connectionRef.current = null
      if (connection.state !== HubConnectionState.Disconnected) {
        void connection.stop()
      }
    }
  }, [roomId, username])

  const sendDraw = useCallback(
    (stroke: DrawStroke) => {
      const connection = connectionRef.current
      if (connection?.state === HubConnectionState.Connected) {
        void connection.invoke('SendDraw', roomId, stroke).catch((err) => {
          console.error('Failed to send stroke:', err)
        })
      }
    },
    [roomId],
  )

  const clearCanvas = useCallback(() => {
    const connection = connectionRef.current
    if (connection?.state === HubConnectionState.Connected) {
      void connection.invoke('ClearCanvas', roomId).catch((err) => {
        console.error('Failed to clear canvas:', err)
      })
    }
  }, [roomId])

  return {
    status,
    error,
    hubUrl: HUB_URL,
    sendDraw,
    clearCanvas,
  }
}
