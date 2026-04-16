import { useEffect, useRef, useCallback } from 'react'

export default function useWebSocket(projectId, onMessage) {
  const ws = useRef(null)

  useEffect(() => {
    if (!projectId) return
    const socket = new WebSocket(`ws://127.0.0.1:8000/ws/tasks/${projectId}/`)
    ws.current = socket
    socket.onmessage = e => {
      const data = JSON.parse(e.data)
      if (data.type === 'task_update') onMessage(data.task)
    }
    socket.onclose = () => console.log('WS disconnected')
    return () => socket.close()
  }, [projectId])

  const sendUpdate = useCallback((taskId, updates) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ task_id: taskId, updates }))
    }
  }, [])

  return { sendUpdate }
}
