export default function ChatMessage({ message }) {
  const isUser = message.role === 'user'
  return (
    <li className={`chat-message ${isUser ? 'chat-message-user' : 'chat-message-assistant'}${message.status === 'failed' ? ' is-failed' : ''}`}>
      <div className="chat-message-meta">
        <span aria-hidden="true">{isUser ? 'Tú' : 'Aya'}</span>
        <span>{isUser ? 'Tu pregunta' : 'Asistente turístico'}</span>
      </div>
      <p>{message.content}</p>
      {message.status === 'failed' && <small>No se pudo obtener respuesta para este mensaje.</small>}
    </li>
  )
}

