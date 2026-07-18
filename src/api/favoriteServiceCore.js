export const FAVORITE_ERROR_CODES = Object.freeze({
  AUTH_REQUIRED: 'FAVORITE_AUTH_REQUIRED',
  UNAVAILABLE: 'FAVORITES_UNAVAILABLE',
  NETWORK: 'FAVORITE_NETWORK_ERROR',
  SESSION_EXPIRED: 'FAVORITE_SESSION_EXPIRED',
  DESTINATION_NOT_FOUND: 'FAVORITE_DESTINATION_NOT_FOUND',
  UNKNOWN: 'FAVORITE_UNKNOWN_ERROR',
})

export class FavoriteServiceError extends Error {
  constructor(code, cause) {
    super(code)
    this.name = 'FavoriteServiceError'
    this.code = code
    this.cause = cause
  }
}

function normalizeError(error) {
  if (error instanceof FavoriteServiceError) return error
  if (error?.code === '23503') return new FavoriteServiceError(FAVORITE_ERROR_CODES.DESTINATION_NOT_FOUND, error)
  if (error?.code === 'PGRST301' || error?.status === 401) return new FavoriteServiceError(FAVORITE_ERROR_CODES.SESSION_EXPIRED, error)
  if (error instanceof TypeError || error?.message?.toLowerCase().includes('fetch')) return new FavoriteServiceError(FAVORITE_ERROR_CODES.NETWORK, error)
  return new FavoriteServiceError(FAVORITE_ERROR_CODES.UNKNOWN, error)
}

function requireClient(client, configured) {
  if (!configured || !client) throw new FavoriteServiceError(FAVORITE_ERROR_CODES.UNAVAILABLE)
}

function requireIdentity(userId, destinationId) {
  if (!userId) throw new FavoriteServiceError(FAVORITE_ERROR_CODES.AUTH_REQUIRED)
  if (destinationId === undefined || destinationId === null || destinationId === '') {
    throw new FavoriteServiceError(FAVORITE_ERROR_CODES.DESTINATION_NOT_FOUND)
  }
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

export function createFavoriteService(client, configured = true) {
  return {
    async fetchFavoriteIds(userId) {
      requireClient(client, configured)
      requireIdentity(userId, 'read')
      const data = await unwrap(
        client
          .from('favorites')
          .select('destination_id')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
      )
      return (data ?? []).map(({ destination_id: destinationId }) => String(destinationId))
    },

    async fetchFavoriteDestinations(userId) {
      requireClient(client, configured)
      requireIdentity(userId, 'read')
      const data = await unwrap(
        client
          .from('favorites')
          .select('created_at, destination:destinations(*)')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
      )
      return (data ?? []).map(({ destination }) => destination).filter(Boolean)
    },

    async createFavorite({ userId, destinationId }) {
      requireClient(client, configured)
      requireIdentity(userId, destinationId)
      const normalizedDestinationId = String(destinationId)

      try {
        const { data, error } = await client
          .from('favorites')
          .insert({ user_id: userId, destination_id: destinationId })
          .select('destination_id')
          .maybeSingle()

        if (error?.code === '23505') return { destinationId: normalizedDestinationId, alreadyExisted: true }
        if (error) throw error
        return { destinationId: String(data?.destination_id ?? normalizedDestinationId), alreadyExisted: false }
      } catch (error) {
        if (error?.code === '23505') return { destinationId: normalizedDestinationId, alreadyExisted: true }
        throw normalizeError(error)
      }
    },

    async deleteFavorite({ userId, destinationId }) {
      requireClient(client, configured)
      requireIdentity(userId, destinationId)
      const normalizedDestinationId = String(destinationId)
      await unwrap(
        client
          .from('favorites')
          .delete()
          .eq('user_id', userId)
          .eq('destination_id', destinationId)
          .select('destination_id'),
      )
      return { destinationId: normalizedDestinationId }
    },
  }
}
