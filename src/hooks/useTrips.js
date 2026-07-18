import { useContext } from 'react'
import { TripsContext } from '../context/tripsContext.js'
export default function useTrips() {
  const value = useContext(TripsContext)
  if (!value) throw new Error('useTrips debe utilizarse dentro de TripsProvider')
  return value
}
