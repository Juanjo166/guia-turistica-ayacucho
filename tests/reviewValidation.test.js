import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  REVIEW_COMMENT_MAX_LENGTH,
  normalizeReviewComment,
  validateReview,
  validateReviewComment,
  validateReviewRating,
} from '../src/utils/reviewValidation.js'

test('acepta únicamente calificaciones enteras entre 1 y 5', () => {
  for (const value of [1, 2, 3, 4, 5, '4']) assert.equal(validateReviewRating(value), null)
  for (const value of [0, 6, 2.5, '', null, undefined]) assert.match(validateReviewRating(value), /1 a 5/)
})

test('recorta el comentario y rechaza contenido vacío o demasiado largo', () => {
  assert.equal(normalizeReviewComment('  Gran experiencia  '), 'Gran experiencia')
  assert.match(validateReviewComment('   '), /comentario/)
  assert.match(validateReviewComment('a'.repeat(REVIEW_COMMENT_MAX_LENGTH + 1)), /superar/)
  assert.equal(validateReviewComment('a'.repeat(REVIEW_COMMENT_MAX_LENGTH)), null)
})

test('devuelve valores normalizados cuando la reseña es válida', () => {
  assert.deepEqual(validateReview({ rating: '5', comment: '  Volvería otra vez.  ' }), {
    valid: true,
    errors: { rating: null, comment: null },
    values: { rating: 5, comment: 'Volvería otra vez.' },
  })
})

test('conserva errores independientes para estrellas y comentario', () => {
  const result = validateReview({ rating: 0, comment: '' })
  assert.equal(result.valid, false)
  assert.ok(result.errors.rating)
  assert.ok(result.errors.comment)
})

