export function calculateReviewStats(reviews) {
  if (!reviews.length) return { averageRating: null, reviewCount: 0 }
  const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0)
  return { averageRating: Math.round((total / reviews.length) * 10) / 10, reviewCount: reviews.length }
}

export function sortReviews(reviews) {
  return [...reviews].sort((first, second) => {
    const dateDifference = new Date(second.updated_at).getTime() - new Date(first.updated_at).getTime()
    return dateDifference || String(first.id).localeCompare(String(second.id))
  })
}

export function isReviewScopeCurrent(expected, current) {
  return expected.requestId === current.requestId
    && expected.destinationId === current.destinationId
    && expected.userId === current.userId
}

export function createInitialReviewsState() {
  return {
    reviews: [],
    stats: { averageRating: null, reviewCount: 0 },
    ownReview: null,
    loading: false,
    submitting: false,
    deleting: false,
    error: null,
    notice: null,
  }
}

export function reviewsReducer(state, action) {
  switch (action.type) {
    case 'RESET':
      return createInitialReviewsState()
    case 'LOAD_START':
      return { ...state, loading: true, error: null }
    case 'LOAD_SUCCESS':
      return { ...state, reviews: sortReviews(action.reviews), stats: action.stats, ownReview: action.ownReview ?? null, loading: false, submitting: false, deleting: false, error: null }
    case 'LOAD_FAILURE':
      return { ...state, loading: false, error: action.error }
    case 'SET_NOTICE':
      return { ...state, notice: action.notice }
    case 'CLEAR_NOTICE':
      return { ...state, notice: null }
    case 'SUBMIT_START':
      return { ...state, submitting: true, notice: null }
    case 'SUBMIT_SUCCESS': {
      const reviews = sortReviews([action.review, ...state.reviews.filter(({ id }) => id !== action.review.id)])
      return { ...state, reviews, stats: calculateReviewStats(reviews), ownReview: action.review, submitting: false, notice: action.notice, error: null }
    }
    case 'SUBMIT_FAILURE':
      return { ...state, submitting: false, notice: action.notice }
    case 'DELETE_START':
      return { ...state, deleting: true, notice: null }
    case 'DELETE_SUCCESS': {
      const reviews = state.reviews.filter(({ id }) => id !== action.reviewId)
      return { ...state, reviews, stats: calculateReviewStats(reviews), ownReview: null, deleting: false, notice: action.notice, error: null }
    }
    case 'DELETE_FAILURE':
      return { ...state, deleting: false, notice: action.notice }
    default:
      return state
  }
}
