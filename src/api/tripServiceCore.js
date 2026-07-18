export const TRIP_ERROR_CODES = Object.freeze({
  AUTH_REQUIRED: 'TRIP_AUTH_REQUIRED', UNAVAILABLE: 'TRIPS_UNAVAILABLE', NETWORK: 'TRIP_NETWORK_ERROR',
  SESSION_EXPIRED: 'TRIP_SESSION_EXPIRED', FORBIDDEN: 'TRIP_FORBIDDEN', NOT_FOUND: 'TRIP_NOT_FOUND',
  DUPLICATE: 'TRIP_DESTINATION_DUPLICATE', INVALID_DAY: 'TRIP_DAY_INVALID', INVALID_DURATION: 'TRIP_DURATION_INVALID',
  INVALID_NAME: 'TRIP_NAME_INVALID', HAS_ITEMS_OUT_OF_RANGE: 'TRIP_DAYS_HAVE_ITEMS', CONFLICT: 'TRIP_CONFLICT', UNKNOWN: 'TRIP_UNKNOWN_ERROR',
})

export class TripServiceError extends Error {
  constructor(code, cause) { super(code); this.name = 'TripServiceError'; this.code = code; this.cause = cause }
}

export function normalizeTripError(error) {
  if (error instanceof TripServiceError) return error
  const message = String(error?.message ?? '')
  if (error?.status === 401 || error?.code === 'PGRST301') return new TripServiceError(TRIP_ERROR_CODES.SESSION_EXPIRED, error)
  if (error?.code === '42501' || message.includes('TRIP_FORBIDDEN')) return new TripServiceError(TRIP_ERROR_CODES.FORBIDDEN, error)
  if (error?.code === '23505') return new TripServiceError(TRIP_ERROR_CODES.DUPLICATE, error)
  if (message.includes('TRIP_DAY_OUT_OF_RANGE')) return new TripServiceError(TRIP_ERROR_CODES.INVALID_DAY, error)
  if (message.includes('TRIP_DAYS_HAVE_ITEMS')) return new TripServiceError(TRIP_ERROR_CODES.HAS_ITEMS_OUT_OF_RANGE, error)
  if (message.includes('TRIP_ORDER_INVALID')) return new TripServiceError(TRIP_ERROR_CODES.CONFLICT, error)
  if (error?.code === '23503' || error?.code === 'PGRST116') return new TripServiceError(TRIP_ERROR_CODES.NOT_FOUND, error)
  if (error instanceof TypeError || message.toLowerCase().includes('fetch')) return new TripServiceError(TRIP_ERROR_CODES.NETWORK, error)
  return new TripServiceError(TRIP_ERROR_CODES.UNKNOWN, error)
}

function requireClient(client, configured) { if (!configured || !client) throw new TripServiceError(TRIP_ERROR_CODES.UNAVAILABLE) }
function requireUser(userId) { if (!userId) throw new TripServiceError(TRIP_ERROR_CODES.AUTH_REQUIRED) }
export function validateTripInput({ name, days }) {
  const normalizedName = String(name ?? '').trim()
  if (!normalizedName || normalizedName.length > 100) throw new TripServiceError(TRIP_ERROR_CODES.INVALID_NAME)
  if (![1, 2, 3].includes(Number(days))) throw new TripServiceError(TRIP_ERROR_CODES.INVALID_DURATION)
  return { name: normalizedName, days: Number(days) }
}
async function unwrap(request) { try { const { data, error } = await request; if (error) throw error; return data } catch (error) { throw normalizeTripError(error) } }
const normalizePlan = (plan) => ({ ...plan, days: Number(plan.days), items: (plan.items ?? []).filter(Boolean).sort((a, b) => a.day_number - b.day_number || a.position - b.position) })

export function createTripService(client, configured = true) {
  return {
    async listPlans(userId) {
      requireClient(client, configured); requireUser(userId)
      const data = await unwrap(client.from('trip_plans').select('*, items:trip_plan_items(id, destination_id, day_number, position)').eq('user_id', userId).order('updated_at', { ascending: false }))
      return (data ?? []).map(normalizePlan)
    },
    async getPlan(userId, planId) {
      requireClient(client, configured); requireUser(userId)
      const data = await unwrap(client.from('trip_plans').select('*, items:trip_plan_items(id, destination_id, day_number, position, destination:destinations(*))').eq('user_id', userId).eq('id', planId).single())
      return normalizePlan(data)
    },
    async createPlan({ userId, name, days }) {
      requireClient(client, configured); requireUser(userId); const input = validateTripInput({ name, days })
      return normalizePlan(await unwrap(client.from('trip_plans').insert({ user_id: userId, ...input }).select('*').single()))
    },
    async updatePlan({ userId, planId, name, days }) {
      requireClient(client, configured); requireUser(userId); const input = validateTripInput({ name, days })
      return normalizePlan(await unwrap(client.from('trip_plans').update(input).eq('user_id', userId).eq('id', planId).select('*').single()))
    },
    async deletePlan({ userId, planId }) {
      requireClient(client, configured); requireUser(userId)
      await unwrap(client.from('trip_plans').delete().eq('user_id', userId).eq('id', planId).select('id'))
      return { planId }
    },
    async addItem({ userId, planId, destinationId, dayNumber }) {
      requireClient(client, configured); requireUser(userId)
      return unwrap(client.rpc('trip_plan_add_item', { p_trip_plan_id: planId, p_destination_id: String(destinationId), p_day_number: Number(dayNumber) }))
    },
    async removeItem({ userId, planId, itemId }) {
      requireClient(client, configured); requireUser(userId)
      await unwrap(client.rpc('trip_plan_remove_item', { p_trip_plan_id: planId, p_item_id: itemId })); return { itemId }
    },
    async reorderItems({ userId, planId, items }) {
      requireClient(client, configured); requireUser(userId)
      return unwrap(client.rpc('trip_plan_reorder_items', { p_trip_plan_id: planId, p_items: items.map(({ id, day_number, position }) => ({ id, day_number, position })) }))
    },
  }
}
