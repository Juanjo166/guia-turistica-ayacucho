import { validateReview } from '../utils/reviewValidation.js'

export const REVIEW_ERROR_CODES = Object.freeze({
  AUTH_REQUIRED: 'REVIEW_AUTH_REQUIRED',
  UNAVAILABLE: 'REVIEWS_UNAVAILABLE',
  NETWORK: 'REVIEW_NETWORK_ERROR',
  SESSION_EXPIRED: 'REVIEW_SESSION_EXPIRED',
  DESTINATION_NOT_FOUND: 'REVIEW_DESTINATION_NOT_FOUND',
  DUPLICATE: 'REVIEW_DUPLICATE',
  INVALID: 'REVIEW_INVALID',
  FORBIDDEN: 'REVIEW_FORBIDDEN',
  NOT_FOUND: 'REVIEW_NOT_FOUND',
  UNKNOWN: 'REVIEW_UNKNOWN_ERROR',
})

export class ReviewServiceError extends Error {
  constructor(code, cause) {
    super(code)
    this.name = 'ReviewServiceError'
    this.code = code
    this.cause = cause
  }
}

function normalizeError(error) {
  if (error instanceof ReviewServiceError) return error
  if (error?.code === '23505') return new ReviewServiceError(REVIEW_ERROR_CODES.DUPLICATE, error)
  if (error?.code === '23503') return new ReviewServiceError(REVIEW_ERROR_CODES.DESTINATION_NOT_FOUND, error)
  if (error?.code === '23514' || error?.code === '22P02') return new ReviewServiceError(REVIEW_ERROR_CODES.INVALID, error)
  if (error?.code === '42501' || error?.status === 403) return new ReviewServiceError(REVIEW_ERROR_CODES.FORBIDDEN, error)
  if (error?.code === 'PGRST301' || error?.status === 401) return new ReviewServiceError(REVIEW_ERROR_CODES.SESSION_EXPIRED, error)
  if (error instanceof TypeError || error?.message?.toLowerCase().includes('fetch')) {
    return new ReviewServiceError(REVIEW_ERROR_CODES.NETWORK, error)
  }
  return new ReviewServiceError(REVIEW_ERROR_CODES.UNKNOWN, error)
}

function requireClient(client, configured) {
  if (!configured || !client) throw new ReviewServiceError(REVIEW_ERROR_CODES.UNAVAILABLE)
}

function requireDestination(destinationId) {
  if (destinationId === undefined || destinationId === null || destinationId === '') {
    throw new ReviewServiceError(REVIEW_ERROR_CODES.DESTINATION_NOT_FOUND)
  }
}

function requireUser(userId) {
  if (!userId) throw new ReviewServiceError(REVIEW_ERROR_CODES.AUTH_REQUIRED)
}

function validatedValues(input) {
  const validation = validateReview(input)
  if (!validation.valid) throw new ReviewServiceError(REVIEW_ERROR_CODES.INVALID, validation.errors)
  return validation.values
}

async function unwrap(request) {
  try {
    const { data, error } = await request
    if (error) throw error
    return data
  } catch (error) {
    throw normalizeError(error)
  }
}

function requireMutationResult(data) {
  if (!data) throw new ReviewServiceError(REVIEW_ERROR_CODES.NOT_FOUND)
  return data
}

export function createReviewService(client, configured = true) {
  return {
    async fetchReviews(destinationId) {
      requireClient(client, configured)
      requireDestination(destinationId)
      const data = await unwrap(
        client
          .from('reviews')
          .select('id, destination_id, rating, comment, created_at, updated_at')
          .eq('destination_id', destinationId)
          .order('updated_at', { ascending: false })
          .order('id', { ascending: true }),
      )
      return data ?? []
    },

    async fetchReviewStats(destinationId) {
      requireClient(client, configured)
      requireDestination(destinationId)
      const data = await unwrap(
        client
          .from('destination_review_stats')
          .select('destination_id, average_rating, reviews_count')
          .eq('destination_id', destinationId)
          .maybeSingle(),
      )
      return {
        averageRating: data?.average_rating === null || data?.average_rating === undefined
          ? null
          : Number(data.average_rating),
        reviewCount: Number(data?.reviews_count ?? 0),
      }
    },

    async fetchOwnReview({ userId, destinationId }) {
      requireClient(client, configured)
      requireUser(userId)
      requireDestination(destinationId)
      return unwrap(
        client
          .from('reviews')
          .select('id, user_id, destination_id, rating, comment, created_at, updated_at')
          .eq('user_id', userId)
          .eq('destination_id', destinationId)
          .maybeSingle(),
      )
    },

    async createReview({ userId, destinationId, rating, comment }) {
      requireClient(client, configured)
      requireUser(userId)
      requireDestination(destinationId)
      const values = validatedValues({ rating, comment })
      const data = await unwrap(
        client
          .from('reviews')
          .insert({ user_id: userId, destination_id: destinationId, ...values })
          .select('id, user_id, destination_id, rating, comment, created_at, updated_at')
          .maybeSingle(),
      )
      return requireMutationResult(data)
    },

    async updateReview({ reviewId, userId, rating, comment }) {
      requireClient(client, configured)
      requireUser(userId)
      if (!reviewId) throw new ReviewServiceError(REVIEW_ERROR_CODES.NOT_FOUND)
      const values = validatedValues({ rating, comment })
      const data = await unwrap(
        client
          .from('reviews')
          .update(values)
          .eq('id', reviewId)
          .eq('user_id', userId)
          .select('id, user_id, destination_id, rating, comment, created_at, updated_at')
          .maybeSingle(),
      )
      return requireMutationResult(data)
    },

    async deleteReview({ reviewId, userId }) {
      requireClient(client, configured)
      requireUser(userId)
      if (!reviewId) throw new ReviewServiceError(REVIEW_ERROR_CODES.NOT_FOUND)
      const data = await unwrap(
        client
          .from('reviews')
          .delete()
          .eq('id', reviewId)
          .eq('user_id', userId)
          .select('id')
          .maybeSingle(),
      )
      return requireMutationResult(data)
    },
  }
}
