const STAR_VALUES = [1, 2, 3, 4, 5]

export default function StarRatingInput({ value, onChange, disabled = false, error }) {
  return (
    <fieldset className="star-rating-field" aria-invalid={Boolean(error)} aria-describedby={error ? 'review-rating-error' : undefined}>
      <legend>Calificación</legend>
      <div className="star-rating-options">
        {STAR_VALUES.map((rating) => (
          <label key={rating} className={Number(value) >= rating ? 'selected' : ''}>
            <input
              className="sr-only"
              type="radio"
              name="review-rating"
              value={rating}
              checked={Number(value) === rating}
              disabled={disabled}
              onChange={() => onChange(rating)}
            />
            <span aria-hidden="true">★</span>
            <span className="sr-only">{rating} de 5 estrellas</span>
          </label>
        ))}
      </div>
      <p className="rating-selection" aria-live="polite">
        {value ? `${value} de 5 estrellas` : 'Selecciona de 1 a 5 estrellas'}
      </p>
      {error && <p className="review-field-error" id="review-rating-error">{error}</p>}
    </fieldset>
  )
}
