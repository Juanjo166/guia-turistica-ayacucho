import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { createTripService } from './tripServiceCore.js'

const service = createTripService(supabase, isSupabaseConfigured)
export const listTripPlans = service.listPlans
export const getTripPlan = service.getPlan
export const createTripPlan = service.createPlan
export const updateTripPlan = service.updatePlan
export const deleteTripPlan = service.deletePlan
export const addTripPlanItem = service.addItem
export const removeTripPlanItem = service.removeItem
export const reorderTripPlanItems = service.reorderItems
