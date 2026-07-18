import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { addTripPlanItem, createTripPlan, listTripPlans } from '../api/tripService.js'
import { TRIP_ERROR_CODES, TripServiceError } from '../api/tripServiceCore.js'
import useAuth from '../hooks/useAuth.js'
import { translateTripError } from '../utils/tripMessages.js'
import { TripsContext } from './tripsContext.js'

export default function TripsProvider({ children }) {
  const { user, loading: authLoading } = useAuth()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [pending, setPending] = useState(false)
  const requestRef = useRef(0)
  const userRef = useRef(null)

  const refreshPlans = useCallback(async () => {
    if (authLoading || !user) return []
    const requestId = ++requestRef.current
    const userId = user.id
    setLoading(true); setError(null)
    try {
      const result = await listTripPlans(userId)
      if (requestId === requestRef.current && userRef.current === userId) setPlans(result)
      return result
    } catch (caught) {
      if (requestId === requestRef.current && userRef.current === userId) setError(caught)
      return []
    } finally {
      if (requestId === requestRef.current && userRef.current === userId) setLoading(false)
    }
  }, [authLoading, user])

  useEffect(() => {
    requestRef.current += 1
    userRef.current = user?.id ?? null
    setPlans([]); setError(null); setNotice(null); setPending(false)
    if (!authLoading && user) void refreshPlans()
    return () => { requestRef.current += 1 }
  }, [authLoading, user, refreshPlans])

  const createPlan = useCallback(async (input) => {
    if (authLoading || !user) throw new TripServiceError(TRIP_ERROR_CODES.AUTH_REQUIRED)
    setPending(true); setNotice(null)
    try {
      const plan = await createTripPlan({ userId: user.id, ...input })
      if (userRef.current === user.id) {
        setPlans((current) => [plan, ...current])
        setNotice({ type: 'success', message: `Itinerario “${plan.name}” creado.` })
      }
      return plan
    } catch (caught) {
      setNotice({ type: 'error', message: translateTripError(caught) }); throw caught
    } finally { setPending(false) }
  }, [authLoading, user])

  const addDestination = useCallback(async ({ planId, destination, dayNumber }) => {
    if (authLoading || !user) throw new TripServiceError(TRIP_ERROR_CODES.AUTH_REQUIRED)
    if (plans.find((plan) => plan.id === planId)?.items.some((item) => String(item.destination_id) === String(destination.id))) {
      const duplicate = new TripServiceError(TRIP_ERROR_CODES.DUPLICATE)
      setNotice({ type: 'error', message: translateTripError(duplicate) })
      throw duplicate
    }
    setPending(true); setNotice(null)
    try {
      const result = await addTripPlanItem({ userId: user.id, planId, destinationId: destination.id, dayNumber })
      await refreshPlans()
      setNotice({ type: 'success', message: `${destination.name} se agregó al itinerario.` })
      return result
    } catch (caught) {
      setNotice({ type: 'error', message: translateTripError(caught) }); throw caught
    } finally { setPending(false) }
  }, [authLoading, user, plans, refreshPlans])

  const notifyAuthRequired = useCallback(() => setNotice({ type: 'error', message: translateTripError({ code: TRIP_ERROR_CODES.AUTH_REQUIRED }) }), [])
  const clearNotice = useCallback(() => setNotice(null), [])
  const value = useMemo(() => ({ plans, loading, error, notice, pending, refreshPlans, createPlan, addDestination, notifyAuthRequired, clearNotice }), [plans, loading, error, notice, pending, refreshPlans, createPlan, addDestination, notifyAuthRequired, clearNotice])
  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>
}
