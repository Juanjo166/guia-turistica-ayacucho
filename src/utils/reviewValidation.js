export const REVIEW_COMMENT_MAX_LENGTH = 1000

export function normalizeReviewComment(comment = '') {
  return String(comment).trim()
}

export function validateReviewRating(rating) {
  const value = Number(rating)
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    return 'Selecciona una calificación de 1 a 5 estrellas.'
  }
  return null
}

export function validateReviewComment(comment) {
  const normalized = normalizeReviewComment(comment)
  if (!normalized) return 'Escribe un comentario antes de publicar.'
  if (normalized.length > REVIEW_COMMENT_MAX_LENGTH) {
    return `El comentario no puede superar los ${REVIEW_COMMENT_MAX_LENGTH} caracteres.`
  }
  return null
}

export function validateReview({ rating, comment }) {
  const errors = {
    rating: validateReviewRating(rating),
    comment: validateReviewComment(comment),
  }
  return {
    valid: !errors.rating && !errors.comment,
    errors,
    values: {
      rating: Number(rating),
      comment: normalizeReviewComment(comment),
    },
  }
}
