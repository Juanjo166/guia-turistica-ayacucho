import { isSupabaseConfigured, supabase } from './supabaseClient.js'

export class AuthUnavailableError extends Error {
  constructor() {
    super('Supabase Authentication no está configurado.')
    this.name = 'AuthUnavailableError'
    this.code = 'AUTH_UNAVAILABLE'
  }
}

function getAuthClient() {
  if (!isSupabaseConfigured || !supabase) throw new AuthUnavailableError()
  return supabase
}

export async function signUp({ email, password, fullName }) {
  const client = getAuthClient()
  const { data, error } = await client.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: fullName.trim().replace(/\s+/g, ' ') },
    },
  })
  if (error) throw error
  return data
}

export async function signIn({ email, password }) {
  const client = getAuthClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const client = getAuthClient()
  const { error } = await client.auth.signOut({ scope: 'local' })
  if (error) throw error
}

export async function requestPasswordReset(email, redirectTo) {
  const client = getAuthClient()
  const { data, error } = await client.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    { redirectTo },
  )
  if (error) throw error
  return data
}

export async function updatePassword(password) {
  const client = getAuthClient()
  const { data, error } = await client.auth.updateUser({ password })
  if (error) throw error
  return data
}

export async function fetchOwnProfile(userId) {
  const client = getAuthClient()
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, avatar_url, created_at')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export function getSupabaseAuthClient() {
  return getAuthClient().auth
}

