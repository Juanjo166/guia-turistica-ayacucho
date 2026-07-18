import { useEffect, useRef } from 'react'
import ChatMessage from './ChatMessage.jsx'

export default function ChatMessageList({ messages, sending }) {
  const endRef = useRef(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    endRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' })
  }, [messages, sending])

  return (
    <div className="chat-transcript" aria-label="Conversación con el asistente turístico">
      <ol className="chat-message-list">
        {messages.map((message) => <ChatMessage key={message.id} message={message} />)}
      </ol>
      {sending && (
        <div className="chat-typing" role="status" aria-live="polite">
          <span aria-hidden="true"><i /><i /><i /></span>
          Consultando el catálogo y preparando una respuesta…
        </div>
      )}
      <div ref={endRef} aria-hidden="true" />
    </div>
  )
}

