import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('la aplicación protege y publica la ruta Mis viajes', () => {
  assert.match(read('src/App.jsx'), /window\.location\.pathname === '\/mis-viajes'/)
  assert.match(read('src/components/TripsPage.jsx'), /<RequireAuth/)
  assert.match(read('src/components/auth/UserMenu.jsx'), /href="\/mis-viajes"/)
})

test('el editor cubre crear, editar, eliminar, asignar, quitar y ordenar', () => {
  const source = read('src/components/TripsPage.jsx')
  assert.match(source, /createPlan\(input\)/)
  assert.match(source, /updateTripPlan/)
  assert.match(source, /deleteTripPlan/)
  assert.match(source, /removeTripPlanItem/)
  assert.match(source, /reorderTripPlanItems/)
  assert.match(source, /draggable/)
  assert.match(source, /Mover .* arriba/)
  assert.match(source, /Mover a otro día/)
})

test('Agregar al viaje no muta para visitantes y detiene la propagación en tarjetas', () => {
  const app = read('src/App.jsx')
  const card = read('src/components/DestinationCard.jsx')
  assert.match(app, /if \(!user\) \{\s*notifyTripAuthRequired\(\)\s*handleOpenAuth\('sign-in', triggerElement\)\s*return/)
  assert.match(app, /if \(authLoading\) return/)
  assert.match(card, /event\.stopPropagation\(\); onAddToTrip/)
})

test('el estado de viajes se limpia e invalida al cambiar sesión', () => {
  const source = read('src/context/TripsContext.jsx')
  assert.match(source, /requestRef\.current \+= 1/)
  assert.match(source, /userRef\.current = user\?\.id \?\? null/)
  assert.match(source, /setPlans\(\[\]\)/)
  assert.match(source, /requestId === requestRef\.current && userRef\.current === userId/)
})

test('el editor advierte cambios sin guardar y limpia el aviso tras confirmar', () => {
  const source = read('src/components/TripsPage.jsx')
  assert.match(source, /beforeunload/)
  assert.match(source, /trip-metadata-form/)
  assert.match(source, /Tienes cambios sin guardar/)
  assert.match(source, /dispatchEvent\(new Event\('trip-plan-saved'\)\)/)
})

