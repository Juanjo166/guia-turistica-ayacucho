import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { createTouristChatService, TouristChatError } from './touristChatServiceCore.js'

export { TouristChatError }

export const touristChatService = createTouristChatService(supabase, isSupabaseConfigured)
