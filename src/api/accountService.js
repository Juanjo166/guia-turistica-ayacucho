import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { createAccountService } from './accountServiceCore.js'

const service = createAccountService(supabase, isSupabaseConfigured)

export const fetchAccountSummary = service.fetchAccountSummary
export const updateOwnProfile = service.updateOwnProfile
export const uploadOwnAvatar = service.uploadOwnAvatar
export const removeOwnAvatar = service.removeOwnAvatar
export const backupOwnAvatar = service.backupOwnAvatar
export const restoreOwnAvatar = service.restoreOwnAvatar
