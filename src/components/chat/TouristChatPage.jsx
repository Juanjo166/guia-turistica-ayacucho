import { useEffect, useRef, useState } from 'react'
import { touristChatService, TouristChatError } from '../../api/touristChatService.js'
import { CHAT_SUGGESTIONS, createChatSessionId, reduceChatHistory, validateQuestion } from '../../utils/touristChat.js'
import ChatComposer from './ChatComposer.jsx'
import ChatMessageList from './ChatMessageList.jsx'
import ChatStatus from './ChatStatus.jsx'
import SuggestedQuestions from './SuggestedQuestions.jsx'

const INTRO_MESSAGE = Object.freeze({
  id: 'chat-intro', role: 'assistant', status: 'delivered', intro: true,
  content: '¡Allinllachu! Soy Aya, tu asistente turístico. Puedo orientarte usando el catálogo de destinos de Ayacucho. Si un dato no está registrado, te lo diré con claridad.',
})

const makeMessage = (role, content, status = 'delivered') => ({
  id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
  role, content, status,
})

export default function TouristChatPage() {
  const [sessionId] = useState(createChatSessionId)
  const [messages, setMessages] = useState([INTRO_MESSAGE])
  const [draft, setDraft] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [requestError, setRequestError] = useState(null)
  const [retryQuestion, setRetryQuestion] = useState('')
  const [sending, setSending] = useState(false)
  const [cooldownSeconds, setCooldownSeconds] = useState(0)
  const activeRequestRef = useRef(0)
  const abortRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => () => {
    activeRequestRef.current += 1
    abortRef.current?.abort()
  }, [])

  useEffect(() => {
    if (cooldownSeconds <= 0) return undefined
    const timer = window.setTimeout(() => setCooldownSeconds((current) => Math.max(0, current - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldownSeconds])

  const sendQuestion = async (rawQuestion) => {
    if (sending || cooldownSeconds > 0) return
    const validation = validateQuestion(rawQuestion)
    if (!validation.valid) {
      setFieldError(validation.error)
      inputRef.current?.focus()
      return
    }

    const question = validation.question
    const userMessage = makeMessage('user', question, 'sending')
    const requestNumber = activeRequestRef.current + 1
    const controller = new AbortController()
    activeRequestRef.current = requestNumber
    abortRef.current = controller
    setFieldError('')
    setRequestError(null)
    setRetryQuestion('')
    setDraft('')
    setSending(true)
    setMessages((current) => [...current, userMessage])

    const previousHistory = messages
      .filter((message) => !message.intro && message.status === 'delivered')
      .map(({ role, content }) => ({ role, content }))

    try {
      const payload = await touristChatService.sendTouristMessage({
        sessionId,
        messages: reduceChatHistory([...previousHistory, { role: 'user', content: question }]),
        signal: controller.signal,
      })
      if (activeRequestRef.current !== requestNumber) return
      setMessages((current) => [
        ...current.map((message) => message.id === userMessage.id ? { ...message, status: 'delivered' } : message),
        makeMessage('assistant', payload.message.content),
      ])
    } catch (error) {
      if (activeRequestRef.current !== requestNumber) return
      const safeError = error instanceof TouristChatError ? error : new TouristChatError('CHAT_UNAVAILABLE')
      setMessages((current) => current.map((message) => message.id === userMessage.id ? { ...message, status: 'failed' } : message))
      setRequestError(safeError)
      setRetryQuestion(question)
      if (safeError.code === 'RATE_LIMITED') setCooldownSeconds(Math.max(1, safeError.retryAfterSeconds ?? 60))
    } finally {
      if (activeRequestRef.current === requestNumber) {
        abortRef.current = null
        setSending(false)
      }
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    void sendQuestion(draft)
  }

  const handleSuggestion = (question) => {
    setDraft(question)
    setFieldError('')
    inputRef.current?.focus()
  }

  return (
    <main className="chat-page" id="tourist-chat-route">
      <section className="chat-hero" aria-labelledby="chat-page-title">
        <div className="container chat-hero-content">
          <p className="eyebrow">Asistente con inteligencia artificial</p>
          <h1 id="chat-page-title">Pregunta, compara y planea Ayacucho</h1>
          <p>Respuestas orientativas basadas en los datos reales del catálogo. El clima y los costos no se consultan en tiempo real.</p>
        </div>
      </section>

      <div className="container chat-layout">
        <aside className="chat-guide" aria-labelledby="chat-guide-title">
          <span className="chat-guide-mark" aria-hidden="true">A</span>
          <h2 id="chat-guide-title">Conoce a Aya</h2>
          <p>Pregunta por ubicaciones, temporadas, costos referenciales, qué llevar o cómo combinar destinos.</p>
          <div className="chat-trust-note">
            <strong>Información transparente</strong>
            <p>No inventaré datos ausentes. Por ejemplo, el catálogo actual no registra dificultad de visita.</p>
          </div>
          <a href="/#destinos">Explorar el catálogo <span aria-hidden="true">→</span></a>
        </aside>

        <section className="chat-card" aria-labelledby="chat-conversation-title">
          <div className="chat-card-header">
            <div><span className="chat-online-dot" aria-hidden="true" /><h2 id="chat-conversation-title">Chat turístico</h2></div>
            <span>Historial solo durante esta sesión</span>
          </div>
          <ChatMessageList messages={messages} sending={sending} />
          {messages.length === 1 && <SuggestedQuestions questions={CHAT_SUGGESTIONS} disabled={sending || cooldownSeconds > 0} onSelect={handleSuggestion} />}
          <ChatStatus error={requestError} retryQuestion={retryQuestion} retryDisabled={cooldownSeconds > 0} onRetry={() => void sendQuestion(retryQuestion)} />
          <ChatComposer
            inputRef={inputRef} value={draft} error={fieldError} sending={sending} cooldownSeconds={cooldownSeconds}
            onChange={(value) => { setDraft(value); if (fieldError) setFieldError('') }}
            onSubmit={handleSubmit} onCancel={() => abortRef.current?.abort()}
          />
          <p className="chat-disclaimer">Las respuestas son generadas por IA a partir del catálogo. Verifica tarifas y condiciones antes de viajar.</p>
        </section>
      </div>
    </main>
  )
}
