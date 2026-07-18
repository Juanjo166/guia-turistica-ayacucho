export default function ChatStatus({ error, onRetry, retryQuestion, retryDisabled }) {
  if (!error) return null
  const wait = error.retryAfterSeconds ? ` Espera aproximadamente ${error.retryAfterSeconds} segundos.` : ''

  return (
    <div className="chat-alert" role="alert">
      <div>
        <strong>{error.code === 'RATE_LIMITED' ? 'Límite temporal alcanzado' : 'No pudimos responder'}</strong>
        <p>{error.message}{wait}</p>
      </div>
      {error.retryable && retryQuestion && <button type="button" className="secondary-button" disabled={retryDisabled} onClick={onRetry}>Reintentar</button>}
    </div>
  )
}
