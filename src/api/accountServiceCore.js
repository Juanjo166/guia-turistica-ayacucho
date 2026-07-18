import { normalizeFullName, validateAvatarFile, validateFullName } from '../utils/accountValidation.js'

export const ACCOUNT_ERROR_CODES = Object.freeze({
  AUTH_REQUIRED: 'ACCOUNT_AUTH_REQUIRED',
  UNAVAILABLE: 'ACCOUNT_UNAVAILABLE',
  NETWORK: 'ACCOUNT_NETWORK_ERROR',
  SESSION_EXPIRED: 'ACCOUNT_SESSION_EXPIRED',
  FORBIDDEN: 'ACCOUNT_FORBIDDEN',
  INVALID_NAME: 'ACCOUNT_INVALID_NAME',
  INVALID_AVATAR: 'ACCOUNT_INVALID_AVATAR',
  STORAGE_UNAVAILABLE: 'ACCOUNT_STORAGE_UNAVAILABLE',
  PROFILE_NOT_FOUND: 'ACCOUNT_PROFILE_NOT_FOUND',
  UNKNOWN: 'ACCOUNT_UNKNOWN_ERROR',
})

export class AccountServiceError extends Error {
  constructor(code, cause) {
    super(code)
    this.name = 'AccountServiceError'
    this.code = code
    this.cause = cause
  }
}

export function normalizeAccountError(error, fallback = ACCOUNT_ERROR_CODES.UNKNOWN) {
  if (error instanceof AccountServiceError) return error
  const message = String(error?.message ?? '').toLowerCase()
  if (error?.code === 'PGRST301' || error?.status === 401) return new AccountServiceError(ACCOUNT_ERROR_CODES.SESSION_EXPIRED, error)
  if (error?.code === '42501' || error?.status === 403) return new AccountServiceError(ACCOUNT_ERROR_CODES.FORBIDDEN, error)
  if (error?.code === 'PGRST116') return new AccountServiceError(ACCOUNT_ERROR_CODES.PROFILE_NOT_FOUND, error)
  if (error instanceof TypeError || message.includes('fetch') || message.includes('network')) {
    return new AccountServiceError(ACCOUNT_ERROR_CODES.NETWORK, error)
  }
  return new AccountServiceError(fallback, error)
}

function requireClient(client, configured) {
  if (!configured || !client) throw new AccountServiceError(ACCOUNT_ERROR_CODES.UNAVAILABLE)
}

function requireUser(userId) {
  if (!userId) throw new AccountServiceError(ACCOUNT_ERROR_CODES.AUTH_REQUIRED)
}

async function unwrap(request, fallback) {
  try {
    const response = await request
    if (response.error) throw response.error
    return response
  } catch (error) {
    throw normalizeAccountError(error, fallback)
  }
}

function countQuery(client, table, userId) {
  return client.from(table).select('*', { count: 'exact', head: true }).eq('user_id', userId)
}

export function getOwnAvatarPath(publicUrl, userId) {
  if (!publicUrl || !userId) return null
  try {
    const marker = '/object/public/avatars/'
    const pathname = new URL(publicUrl).pathname
    const markerIndex = pathname.indexOf(marker)
    if (markerIndex < 0) return null
    const path = decodeURIComponent(pathname.slice(markerIndex + marker.length))
    return path.startsWith(`${userId}/`) ? path : null
  } catch {
    return null
  }
}

export function createAccountService(client, configured = true) {
  return {
    async fetchAccountSummary(userId, reviewLimit = 5) {
      requireClient(client, configured)
      requireUser(userId)
      const [favorites, reviews, trips, recentReviews] = await Promise.all([
        unwrap(countQuery(client, 'favorites', userId)),
        unwrap(countQuery(client, 'reviews', userId)),
        unwrap(countQuery(client, 'trip_plans', userId)),
        unwrap(
          client
            .from('reviews')
            .select('id, destination_id, rating, comment, created_at, updated_at, destination:destinations(id, name, slug)')
            .eq('user_id', userId)
            .order('updated_at', { ascending: false })
            .limit(reviewLimit),
        ),
      ])
      return {
        counts: {
          favorites: Number(favorites.count ?? 0),
          reviews: Number(reviews.count ?? 0),
          trips: Number(trips.count ?? 0),
        },
        recentReviews: recentReviews.data ?? [],
      }
    },

    async updateOwnProfile(userId, { fullName, avatarUrl }) {
      requireClient(client, configured)
      requireUser(userId)
      const validation = validateFullName(fullName)
      if (!validation.valid) throw new AccountServiceError(ACCOUNT_ERROR_CODES.INVALID_NAME, validation.error)
      const response = await unwrap(
        client
          .from('profiles')
          .update({ full_name: validation.value, avatar_url: avatarUrl || null })
          .eq('id', userId)
          .select('id, full_name, avatar_url, created_at')
          .maybeSingle(),
      )
      if (!response.data) throw new AccountServiceError(ACCOUNT_ERROR_CODES.PROFILE_NOT_FOUND)
      return response.data
    },

    async uploadOwnAvatar(userId, file) {
      requireClient(client, configured)
      requireUser(userId)
      const validation = validateAvatarFile(file)
      if (!validation.valid || !validation.extension) {
        throw new AccountServiceError(ACCOUNT_ERROR_CODES.INVALID_AVATAR, validation.error)
      }
      const path = `${userId}/avatar.${validation.extension}`
      const bucket = client.storage.from('avatars')
      await unwrap(
        bucket.upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' }),
        ACCOUNT_ERROR_CODES.STORAGE_UNAVAILABLE,
      )
      const { data } = bucket.getPublicUrl(path)
      if (!data?.publicUrl) throw new AccountServiceError(ACCOUNT_ERROR_CODES.STORAGE_UNAVAILABLE)
      return { path, publicUrl: `${data.publicUrl}?v=${Date.now()}` }
    },

    async removeOwnAvatar(userId, path) {
      requireClient(client, configured)
      requireUser(userId)
      if (!path?.startsWith(`${userId}/`)) throw new AccountServiceError(ACCOUNT_ERROR_CODES.FORBIDDEN)
      await unwrap(client.storage.from('avatars').remove([path]), ACCOUNT_ERROR_CODES.STORAGE_UNAVAILABLE)
    },

    async backupOwnAvatar(userId, publicUrl) {
      requireClient(client, configured)
      requireUser(userId)
      const path = getOwnAvatarPath(publicUrl, userId)
      if (!path) return null
      const response = await unwrap(client.storage.from('avatars').download(path), ACCOUNT_ERROR_CODES.STORAGE_UNAVAILABLE)
      return response.data ? { path, file: response.data } : null
    },

    async restoreOwnAvatar(userId, backup) {
      requireClient(client, configured)
      requireUser(userId)
      if (!backup?.path?.startsWith(`${userId}/`) || !backup.file) throw new AccountServiceError(ACCOUNT_ERROR_CODES.FORBIDDEN)
      await unwrap(
        client.storage.from('avatars').upload(backup.path, backup.file, {
          upsert: true,
          contentType: backup.file.type || undefined,
          cacheControl: '3600',
        }),
        ACCOUNT_ERROR_CODES.STORAGE_UNAVAILABLE,
      )
    },

    normalizeFullName,
  }
}
