import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { createFavoriteService } from './favoriteServiceCore.js'

const favoriteService = createFavoriteService(supabase, isSupabaseConfigured)

export const fetchFavoriteIds = favoriteService.fetchFavoriteIds
export const fetchFavoriteDestinations = favoriteService.fetchFavoriteDestinations
export const createFavorite = favoriteService.createFavorite
export const deleteFavorite = favoriteService.deleteFavorite
