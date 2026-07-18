export const RECOMMENDATION_OPTIONS = Object.freeze({
  tourismType: Object.freeze([
    { value: 'culture', label: 'Cultura viva' },
    { value: 'history', label: 'Historia y arqueología' },
    { value: 'nature', label: 'Naturaleza y aventura' },
    { value: 'architecture', label: 'Arquitectura e iglesias' },
    { value: 'mixed', label: 'Un poco de todo' },
  ]),
  days: Object.freeze([
    { value: 1, label: '1 día' },
    { value: 2, label: '2 días' },
    { value: 3, label: '3 días' },
  ]),
  budget: Object.freeze([
    { value: 'low', label: 'Bajo' },
    { value: 'medium', label: 'Medio' },
    { value: 'high', label: 'Alto' },
  ]),
  activityLevel: Object.freeze([
    { value: 'low', label: 'Tranquilo' },
    { value: 'moderate', label: 'Moderado' },
    { value: 'high', label: 'Activo' },
  ]),
  travelParty: Object.freeze([
    { value: 'solo', label: 'Viajo solo' },
    { value: 'couple', label: 'En pareja' },
    { value: 'family', label: 'En familia' },
    { value: 'group', label: 'En grupo' },
  ]),
})

export const EMPTY_RECOMMENDATION_PREFERENCES = Object.freeze({
  tourismType: '', days: '', budget: '', activityLevel: '', travelParty: '',
})

export const PREFERENCE_LABELS = Object.freeze({
  tourismType: 'tipo de turismo', days: 'número de días', budget: 'presupuesto',
  activityLevel: 'nivel de actividad', travelParty: 'tipo de compañía',
})

function allowedValues(field) {
  return new Set(RECOMMENDATION_OPTIONS[field].map(({ value }) => String(value)))
}

export function validateRecommendationPreferences(input = {}) {
  const values = {
    tourismType: String(input.tourismType ?? ''),
    days: Number(input.days),
    budget: String(input.budget ?? ''),
    activityLevel: String(input.activityLevel ?? ''),
    travelParty: String(input.travelParty ?? ''),
  }
  const errors = {}
  for (const field of Object.keys(RECOMMENDATION_OPTIONS)) {
    if (!allowedValues(field).has(String(values[field]))) errors[field] = `Selecciona ${PREFERENCE_LABELS[field]}.`
  }
  return { valid: Object.keys(errors).length === 0, values, errors }
}

export function getPreferenceLabel(field, value) {
  return RECOMMENDATION_OPTIONS[field]?.find((option) => String(option.value) === String(value))?.label ?? ''
}

export function samePreferences(first, second) {
  return Object.keys(RECOMMENDATION_OPTIONS).every((field) => String(first?.[field] ?? '') === String(second?.[field] ?? ''))
}
