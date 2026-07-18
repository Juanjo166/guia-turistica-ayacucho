import { CHAT_LIMITS, countCharacters } from '../../utils/touristChat.js'

export default function ChatComposer({ value, error, sending, cooldownSeconds, onChange, onSubmit, onCancel, inputRef }) {
  const characterCount = countCharacters(value)
  const blocked = sending || cooldownSeconds > 0

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing) {
      event.preventDefault()
      if (!blocked) event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form className="chat-composer" onSubmit={onSubmit} noValidate>
      <label htmlFor="tourist-chat-question">Tu pregunta sobre Ayacucho</label>
      <textarea
        ref={inputRef}
        id="tourist-chat-question"
        value={value}
        rows="3"
        maxLength={CHAT_LIMITS.maxQuestionChars}
        disabled={blocked}
        aria-invalid={Boolean(error)}
        aria-describedby={`chat-question-help${error ? ' chat-question-error' : ''}`}
        placeholder="Ejemplo: ¿Qué destinos históricos puedo conocer en un día?"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="chat-composer-help">
        <span id="chat-question-help">Enter para enviar · Shift + Enter para una nueva línea</span>
        <span aria-live="polite">{characterCount}/{CHAT_LIMITS.maxQuestionChars}</span>
      </div>
      {error && <p className="chat-field-error" id="chat-question-error" role="alert">{error}</p>}
      <div className="chat-composer-actions">
        {sending && <button className="secondary-button" type="button" onClick={onCancel}>Cancelar</button>}
        <button className="primary-button" type="submit" disabled={blocked || characterCount === 0}>
          {sending ? 'Consultando…' : cooldownSeconds > 0 ? `Espera ${cooldownSeconds}s` : 'Enviar pregunta'} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  )
}
