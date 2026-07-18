import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('el detalle integra la sección sin perder su semántica modal y foco', () => {
  const source = read('src/components/DestinationDetailModal.jsx')
  assert.match(source, /role="dialog"/)
  assert.match(source, /aria-modal="true"/)
  assert.match(source, /textarea/)
  assert.match(source, /<ReviewsSection destination=\{destination\} onRequestLogin=\{onRequestLogin\}/)
})

test('el selector ofrece cinco radios con valor textual y estado inválido', () => {
  const source = read('src/components/reviews/StarRatingInput.jsx')
  assert.match(source, /\[1, 2, 3, 4, 5\]/)
  assert.match(source, /type="radio"/)
  assert.match(source, /\{rating\} de 5 estrellas/)
  assert.match(source, /aria-invalid=\{Boolean\(error\)\}/)
})

test('el formulario exige comentario, limita longitud y bloquea doble envío', () => {
  const source = read('src/components/reviews/ReviewForm.jsx')
  assert.match(source, /validateReview\(\{ rating, comment \}\)/)
  assert.match(source, /maxLength=\{REVIEW_COMMENT_MAX_LENGTH\}/)
  assert.match(source, /disabled=\{submitting\}/)
  assert.match(source, /noValidate/)
  assert.match(source, /aria-describedby=\{describedBy\}/)
})

test('visitantes leen pero solicitan login antes de publicar', () => {
  const source = read('src/components/reviews/ReviewsSection.jsx')
  assert.match(source, /fetchReviews\(destinationId\)/)
  assert.match(source, /!authLoading && !userId/)
  assert.match(source, /onRequestLogin\?\.\('sign-in', event\.currentTarget\)/)
  assert.match(source, /Inicia sesión para publicar una reseña/)
})

test('edición y eliminación solo se muestran para la reseña propia', () => {
  const source = read('src/components/reviews/ReviewsSection.jsx')
  assert.match(source, /const isOwn = review\.id === state\.ownReview\?\.id/)
  assert.match(source, /\{isOwn && !confirmingDelete/)
  assert.match(source, /Confirmar eliminación de reseña/)
  assert.match(source, /await deleteReview\(\{ reviewId, userId \}\)/)
  assert.match(source, /await updateReview/)
})

test('la UI contempla métricas, vacío, error, reintento y fallback de solo lectura', () => {
  const source = read('src/components/reviews/ReviewsSection.jsx')
  assert.match(source, /Sin calificaciones · 0 reseñas/)
  assert.match(source, /Aún no hay reseñas/)
  assert.match(source, /No pudimos cargar las reseñas/)
  assert.match(source, />Reintentar</)
  assert.match(source, /reseñas de demostración son de solo lectura/)
})

