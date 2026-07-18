import { useEffect, useState } from 'react'
import { REVIEW_COMMENT_MAX_LENGTH, validateReview } from '../../utils/reviewValidation.js'
import StarRatingInput from './StarRatingInput.jsx'

export default function ReviewForm({ destinationId, initialReview, submitting, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initialReview?.rating ?? 0)
  const [comment, setComment] = useState(initialReview?.comment ?? '')
  const [errors, setErrors] = useState({ rating: null, comment: null })

  useEffect(() => {
    setRating(initialReview?.rating ?? 0)
    setComment(initialReview?.comment ?? '')
    setErrors({ rating: null, comment: null })
  }, [destinationId, initialReview?.id, initialReview?.rating, initialReview?.comment])

  const handleSubmit = (event) => {
    event.preventDefault()
    const validation = validateReview({ rating, comment })
    setErrors(validation.errors)
    if (!validation.valid) return
    void onSubmit(validation.values)
  }

  const commentHelpId = `review-comment-help-${destinationId}`
  const commentErrorId = `review-comment-error-${destinationId}`
  const describedBy = [commentHelpId, errors.comment ? commentErrorId : null].filter(Boolean).join(' ')

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate aria-label={initialReview ? 'Editar tu reseña' : 'Publicar una reseña'}>
      <div className="review-form-heading">
        <h4>{initialReview ? 'Edita tu reseña' : 'Comparte tu experiencia'}</h4>
        <p>Tu opinión ayuda a otras personas a planificar su visita.</p>
      </div>
      <StarRatingInput value={rating} onChange={setRating} disabled={submitting} error={errors.rating} />
      <div className="review-comment-field">
        <label htmlFor={`review-comment-${destinationId}`}>Comentario</label>
        <textarea
          id={`review-comment-${destinationId}`}
          rows="5"
          maxLength={REVIEW_COMMENT_MAX_LENGTH}
          value={comment}
          disabled={submitting}
          aria-invalid={Boolean(errors.comment)}
          aria-describedby={describedBy}
          onChange={(event) => {
            setComment(event.target.value)
            if (errors.comment) setErrors((current) => ({ ...current, comment: null }))
          }}
          placeholder="Cuéntanos qué destacarías de este destino…"
        />
        <div className="review-comment-meta" id={commentHelpId}>
          <span>Obligatorio</span>
          <span>{comment.length}/{REVIEW_COMMENT_MAX_LENGTH}</span>
        </div>
        {errors.comment && <p className="review-field-error" id={commentErrorId}>{errors.comment}</p>}
      </div>
      <div className="review-form-actions">
        {initialReview && <button type="button" className="review-secondary-action" onClick={onCancel} disabled={submitting}>Cancelar</button>}
        <button type="submit" className="review-primary-action" disabled={submitting}>
          {submitting ? 'Guardando…' : (initialReview ? 'Guardar cambios' : 'Publicar reseña')}
        </button>
      </div>
    </form>
  )
}
