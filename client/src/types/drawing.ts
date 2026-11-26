export interface DrawStroke {
  fromX: number
  fromY: number
  toX: number
  toY: number
  color: string
  width: number
}

export type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
