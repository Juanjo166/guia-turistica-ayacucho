export default function SuggestedQuestions({ questions, disabled, onSelect }) {
  return (
    <section className="chat-suggestions" aria-labelledby="chat-suggestions-title">
      <h2 id="chat-suggestions-title">Puedes empezar por aquí</h2>
      <div className="chat-suggestion-list">
        {questions.map((question) => (
          <button type="button" key={question} disabled={disabled} onClick={() => onSelect(question)}>
            <span aria-hidden="true">✦</span>{question}
          </button>
        ))}
      </div>
    </section>
  )
}
