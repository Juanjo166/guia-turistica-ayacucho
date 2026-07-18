export default function AuthField({ id, label, error, hint, ...inputProps }) {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
      />
      {hint && <small id={`${id}-hint`} className="field-hint">{hint}</small>}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  )
}

