export const RECOMMENDATION_RULE_VERSION = 1
export const RECOMMENDATION_LIMIT = 4
export const RECOMMENDATION_WEIGHTS = Object.freeze({
  tourismType: 40,
  budget: 20,
  activityLevel: 20,
  travelParty: 15,
  days: 5,
})

const ALL_PARTIES = Object.freeze(['solo', 'couple', 'family', 'group'])
const ALL_DAYS = Object.freeze([1, 2, 3])

export const RECOMMENDATION_RULES = Object.freeze([
  { destinationId: 'millpu', tourismTypes: ['nature'], budgetLevels: ['medium', 'high'], activityLevels: ['high'], travelParties: ['solo', 'couple', 'group'], suitableDays: [2, 3], priority: 8 },
  { destinationId: 'quinua', tourismTypes: ['history', 'culture'], budgetLevels: ['low', 'medium'], activityLevels: ['low', 'moderate'], travelParties: ALL_PARTIES, suitableDays: ALL_DAYS, priority: 7 },
  { destinationId: 'wari', tourismTypes: ['history', 'culture'], budgetLevels: ['low', 'medium'], activityLevels: ['moderate'], travelParties: ALL_PARTIES, suitableDays: ALL_DAYS, priority: 6 },
  { destinationId: 'vilcashuaman', tourismTypes: ['history', 'culture', 'architecture'], budgetLevels: ['medium', 'high'], activityLevels: ['moderate'], travelParties: ['couple', 'family', 'group'], suitableDays: [2, 3], priority: 5 },
  { destinationId: 'catedral', tourismTypes: ['architecture', 'culture', 'history'], budgetLevels: ['low'], activityLevels: ['low'], travelParties: ALL_PARTIES, suitableDays: ALL_DAYS, priority: 4 },
  { destinationId: 'boza-solis', tourismTypes: ['architecture', 'culture'], budgetLevels: ['low', 'medium'], activityLevels: ['low'], travelParties: ['solo', 'couple', 'family'], suitableDays: [1, 2], priority: 3 },
  { destinationId: 'santo-domingo', tourismTypes: ['architecture', 'culture', 'history'], budgetLevels: ['low'], activityLevels: ['low'], travelParties: ALL_PARTIES, suitableDays: [1, 2], priority: 2 },
  { destinationId: 'acuchimay', tourismTypes: ['nature', 'culture'], budgetLevels: ['low'], activityLevels: ['moderate', 'high'], travelParties: ALL_PARTIES, suitableDays: ALL_DAYS, priority: 1 },
])
