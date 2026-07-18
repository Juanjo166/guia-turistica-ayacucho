import { useEffect, useReducer, useRef, useState } from 'react'
import {
  createReview,
  deleteReview,
  fetchOwnReview,
  fetchReviews,
  fetchReviewStats,
  updateReview,
} from '../../api/reviewService.js'
import { REVIEW_ERROR_CODES } from '../../api/reviewServiceCore.js'
import { isSupabaseConfigured } from '../../api/supabaseClient.js'
import useAuth from '../../hooks/useAuth.js'
import { reviewSuccessMessage, translateReviewError } from '../../utils/reviewMessages.js'
import { createInitialReviewsState, isReviewScopeCurrent, reviewsReducer } from '../../utils/reviewsState.js'
import ReviewForm from './ReviewForm.jsx'

function formatReviewDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

function ReviewStars({ rating }) {
  return (
    <span className="review-stars" aria-label={`${rating} de 5 estrellas`}>
      <span aria-hidden="true">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
    </span>
  )
}

function createMockReview(review, index, destinationId) {
  return {
    id: `mock-${destinationId}-${index}`,
    destination_id: destinationId,
    rating: Number(review.rating ?? 0),
    comment: review.comment,
    author: review.author ?? 'Viajero',
    created_at: null,
    updated_at: null,
  }
}

export default function ReviewsSection({ destination, onRequestLogin }) {
  const { user, loading: authLoading } = useAuth()
  const userId = user?.id ?? null
  const [state, dispatch] = useReducer(reviewsReducer, undefined, createInitialReviewsState)
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const destinationId = String(destination.id)
  const requestRef = useRef(0)
  const mutationRef = useRef(null)
  const activeScopeRef = useRef({ destinationId, userId })
  const deleteCancelRef = useRef(null)
  activeScopeRef.current = { destinationId, userId }

  useEffect(() => {
    const requestId = ++requestRef.current
    mutationRef.current = null
    setEditing(false)
    setConfirmingDelete(false)
    dispatch({ type: 'RESET' })
    dispatch({ type: 'LOAD_START' })

    if (!isSupabaseConfigured) {
      const reviews = (destination.reviews ?? []).map((review, index) => createMockReview(review, index, destinationId))
      dispatch({
        type: 'LOAD_SUCCESS',
        reviews,
        stats: {
          averageRating: reviews.length ? Number(destination.rating) : null,
          reviewCount: reviews.length ? Number(destination.reviews_count ?? reviews.length) : 0,
        },
        ownReview: null,
      })
      return () => { requestRef.current += 1 }
    }

    const ownReviewRequest = !authLoading && userId
      ? fetchOwnReview({ userId, destinationId }).catch(() => null)
      : Promise.resolve(null)

    Promise.all([fetchReviews(destinationId), fetchReviewStats(destinationId), ownReviewRequest])
      .then(([publicReviews, stats, ownReview]) => {
        if (requestId !== requestRef.current) return
        const reviews = ownReview
          ? publicReviews.map((review) => review.id === ownReview.id ? ownReview : review)
          : publicReviews
        dispatch({ type: 'LOAD_SUCCESS', reviews, stats, ownReview })
      })
      .catch((error) => {
        if (requestId === requestRef.current) dispatch({ type: 'LOAD_FAILURE', error })
      })

    return () => { requestRef.current += 1 }
  }, [destination, destinationId, userId, authLoading, refreshKey])

  useEffect(() => {
    if (confirmingDelete) deleteCancelRef.current?.focus()
  }, [confirmingDelete])

  const requestAuthentication = (event) => {
    dispatch({ type: 'SET_NOTICE', notice: { type: 'error', message: 'Inicia sesión para publicar una reseña.' } })
    onRequestLogin?.('sign-in', event.currentTarget)
  }

  const handleSubmit = async (values) => {
    if (authLoading || !userId || mutationRef.current) return
    const mutationToken = Symbol('review-submit')
    mutationRef.current = mutationToken
    const scope = { destinationId, userId, requestId: requestRef.current }
    const action = state.ownReview ? 'update' : 'create'
    dispatch({ type: 'SUBMIT_START' })

    try {
      const review = state.ownReview
        ? await updateReview({ reviewId: state.ownReview.id, userId, ...values })
        : await createReview({ userId, destinationId, ...values })
      if (!isReviewScopeCurrent(scope, { ...activeScopeRef.current, requestId: requestRef.current })) return
      dispatch({ type: 'SUBMIT_SUCCESS', review, notice: { type: 'success', message: reviewSuccessMessage(action) } })
      setEditing(false)
    } catch (error) {
      if (isReviewScopeCurrent(scope, { ...activeScopeRef.current, requestId: requestRef.current })) {
        if (error?.code === REVIEW_ERROR_CODES.DUPLICATE) {
          try {
            const [reviews, stats, ownReview] = await Promise.all([
              fetchReviews(destinationId),
              fetchReviewStats(destinationId),
              fetchOwnReview({ userId, destinationId }),
            ])
            if (!isReviewScopeCurrent(scope, { ...activeScopeRef.current, requestId: requestRef.current })) return
            dispatch({ type: 'LOAD_SUCCESS', reviews, stats, ownReview })
            dispatch({ type: 'SET_NOTICE', notice: { type: 'error', message: translateReviewError(error) } })
            setEditing(Boolean(ownReview))
          } catch (refreshError) {
            dispatch({ type: 'SUBMIT_FAILURE', notice: { type: 'error', message: translateReviewError(refreshError) } })
          }
        } else {
          dispatch({ type: 'SUBMIT_FAILURE', notice: { type: 'error', message: translateReviewError(error) } })
        }
      }
    } finally {
      if (mutationRef.current === mutationToken) mutationRef.current = null
    }
  }

  const handleDelete = async () => {
    if (!state.ownReview || !userId || mutationRef.current) return
    const mutationToken = Symbol('review-delete')
    mutationRef.current = mutationToken
    const reviewId = state.ownReview.id
    const scope = { destinationId, userId, requestId: requestRef.current }
    dispatch({ type: 'DELETE_START' })

    try {
      await deleteReview({ reviewId, userId })
      if (!isReviewScopeCurrent(scope, { ...activeScopeRef.current, requestId: requestRef.current })) return
      dispatch({ type: 'DELETE_SUCCESS', reviewId, notice: { type: 'success', message: reviewSuccessMessage('delete') } })
      setConfirmingDelete(false)
      setEditing(false)
    } catch (error) {
      if (isReviewScopeCurrent(scope, { ...activeScopeRef.current, requestId: requestRef.current })) {
        dispatch({ type: 'DELETE_FAILURE', notice: { type: 'error', message: translateReviewError(error) } })
      }
    } finally {
      if (mutationRef.current === mutationToken) mutationRef.current = null
    }
  }

  const statsLabel = state.stats.reviewCount
    ? `${state.stats.averageRating.toFixed(1)} de 5 · ${state.stats.reviewCount} ${state.stats.reviewCount === 1 ? 'reseña' : 'reseñas'}`
    : 'Sin calificaciones · 0 reseñas'

  return (
    <section className="destination-reviews" aria-labelledby="reviews-title">
      <div className="reviews-heading">
        <div>
          <p className="eyebrow">Experiencias de viajeros</p>
          <h3 id="reviews-title">Reseñas y calificaciones</h3>
        </div>
        <div className="review-stats" role="status" aria-live="polite">
          {state.stats.averageRating !== null && <strong>{state.stats.averageRating.toFixed(1)} <span aria-hidden="true">★</span></strong>}
          <span>{statsLabel}</span>
        </div>
      </div>

      {state.notice && (
        <div className={`review-notice ${state.notice.type}`} role={state.notice.type === 'error' ? 'alert' : 'status'}>
          <span>{state.notice.message}</span>
          <button type="button" onClick={() => dispatch({ type: 'CLEAR_NOTICE' })} aria-label="Cerrar mensaje">×</button>
        </div>
      )}

      {!isSupabaseConfigured && (
        <p className="review-readonly-note">Las reseñas de demostración son de solo lectura en este entorno.</p>
      )}

      {isSupabaseConfigured && !authLoading && !userId && (
        <div className="review-auth-callout">
          <p>Inicia sesión para compartir tu experiencia en este destino.</p>
          <button type="button" className="review-primary-action" onClick={requestAuthentication}>Iniciar sesión para reseñar</button>
        </div>
      )}

      {isSupabaseConfigured && !authLoading && userId && (!state.ownReview || editing) && (
        <ReviewForm
          destinationId={destinationId}
          initialReview={editing ? state.ownReview : null}
          submitting={state.submitting}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(false)}
        />
      )}

      <div className="review-list" aria-busy={state.loading}>
        {state.loading && <p className="review-list-state">Cargando reseñas…</p>}
        {!state.loading && state.error && (
          <div className="review-list-state" role="alert">
            <p>No pudimos cargar las reseñas.</p>
            <button type="button" className="review-secondary-action" onClick={() => setRefreshKey((value) => value + 1)}>Reintentar</button>
          </div>
        )}
        {!state.loading && !state.error && !state.reviews.length && (
          <p className="review-list-state">Aún no hay reseñas. Sé la primera persona en compartir su experiencia.</p>
        )}
        {!state.loading && !state.error && state.reviews.map((review) => {
          const isOwn = review.id === state.ownReview?.id
          const date = formatReviewDate(review.updated_at ?? review.created_at)
          return (
            <article className={`review-card${isOwn ? ' own' : ''}`} key={review.id}>
              <header>
                <div>
                  <strong>{isOwn ? 'Tu reseña' : (review.author ?? 'Viajero')}</strong>
                  {date && <time dateTime={review.updated_at ?? review.created_at}>{date}</time>}
                </div>
                <ReviewStars rating={Number(review.rating)} />
              </header>
              <p>{review.comment}</p>
              {isOwn && !confirmingDelete && (
                <div className="review-owner-actions">
                  <button type="button" onClick={() => setEditing(true)} disabled={state.deleting}>Editar</button>
                  <button type="button" className="danger" onClick={() => setConfirmingDelete(true)} disabled={state.deleting}>Eliminar</button>
                </div>
              )}
              {isOwn && confirmingDelete && (
                <div className="review-delete-confirmation" role="group" aria-label="Confirmar eliminación de reseña">
                  <p>¿Eliminar tu reseña? Esta acción no se puede deshacer.</p>
                  <div>
                    <button ref={deleteCancelRef} type="button" onClick={() => setConfirmingDelete(false)} disabled={state.deleting}>Cancelar</button>
                    <button type="button" className="danger" onClick={() => void handleDelete()} disabled={state.deleting}>
                      {state.deleting ? 'Eliminando…' : 'Sí, eliminar'}
                    </button>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
