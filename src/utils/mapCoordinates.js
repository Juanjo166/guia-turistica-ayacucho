export const AYACUCHO_MAP_CENTER = Object.freeze([-13.1603, -74.2251])
export const AYACUCHO_MAP_ZOOM = 10
export const SINGLE_MARKER_ZOOM = 14
export const MAP_MAX_FIT_ZOOM = 14

export function parseCoordinate(value, min, max) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null
}

export function normalizeDestinationCoordinates(destination) {
  const latitude = parseCoordinate(destination?.latitude, -90, 90)
  const longitude = parseCoordinate(destination?.longitude, -180, 180)
  if (latitude === null || longitude === null) return { ...destination, latitude: null, longitude: null }
  return { ...destination, latitude, longitude }
}

export function hasValidCoordinates(destination) {
  return parseCoordinate(destination?.latitude, -90, 90) !== null
    && parseCoordinate(destination?.longitude, -180, 180) !== null
}

export function splitDestinationsByCoordinates(destinations = []) {
  const valid = []
  const omitted = []
  destinations.forEach((destination) => (hasValidCoordinates(destination) ? valid : omitted).push(destination))
  return { valid, omitted }
}

export function buildDirectionsUrl(destination) {
  if (!hasValidCoordinates(destination)) return null
  const latitude = Number(destination.latitude)
  const longitude = Number(destination.longitude)
  const url = new URL('https://www.openstreetmap.org/directions')
  url.searchParams.set('engine', 'fossgis_osrm_car')
  url.searchParams.set('route', `;${latitude},${longitude}`)
  return url.toString()
}
