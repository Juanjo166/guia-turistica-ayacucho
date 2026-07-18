import { getMockDestinations } from '../data/mockDestinations.js'
import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { normalizeDestinationCoordinates } from '../utils/mapCoordinates.js'

export async function fetchDestinations() {
  if (!isSupabaseConfigured || !supabase) return getMockDestinations().map(normalizeDestinationCoordinates)

  try {
    const { data, error } = await supabase
      .from('destinations')
      .select('*')

    if (error) throw error
    if (!data?.length) return getMockDestinations().map(normalizeDestinationCoordinates)

    return data.map((destination) => normalizeDestinationCoordinates({ ...destination, reviews: destination.reviews ?? [] }))
  } catch (error) {
    console.warn('No se pudo consultar Supabase. Se usarán datos locales.', error)
    return getMockDestinations().map(normalizeDestinationCoordinates)
  }
}
