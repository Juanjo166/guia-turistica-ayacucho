import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { createReviewService } from './reviewServiceCore.js'

const reviewService = createReviewService(supabase, isSupabaseConfigured)

export const fetchReviews = reviewService.fetchReviews
export const fetchReviewStats = reviewService.fetchReviewStats
export const fetchOwnReview = reviewService.fetchOwnReview
export const createReview = reviewService.createReview
export const updateReview = reviewService.updateReview
export const deleteReview = reviewService.deleteReview
