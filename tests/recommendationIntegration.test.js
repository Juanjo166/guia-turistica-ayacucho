import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const page = read('src/components/RecommendationPage.jsx')
const app = read('src/App.jsx')

test('/recomendador es pública y está enlazada desde navegación y catálogo', () => {
  assert.match(app, /window\.location\.pathname === '\/recomendador'/)
  assert.match(app, /<RecommendationPage/)
  assert.match(read('src/components/Header.jsx'), /href="\/recomendador"/)
  assert.match(app, /Recibir recomendaciones personalizadas/)
  assert.doesNotMatch(page, /<RequireAuth/)
})

test('el formulario usa cinco fieldsets, opciones cerradas y validación accesible', () => {
  assert.match(page, /<fieldset/)
  for (const field of ['tourismType', 'days', 'budget', 'activityLevel', 'travelParty']) assert.match(page, new RegExp(`field="${field}"`))
  assert.match(page, /type="radio"/)
  assert.match(page, /aria-invalid=\{Boolean\(error\)\}/)
  assert.match(page, /fieldRefs\.current\[firstInvalid\]\?\.focus/)
  assert.match(page, /noValidate/)
})

test('consentimiento inicia desmarcado, preserva respuestas y no bloquea visitantes', () => {
  assert.match(page, /useState\(false\)/)
  assert.match(page, /checked=\{savePreferences\}/)
  assert.match(page, /if \(checked && !user\)/)
  assert.match(page, /onRequestLogin\('sign-in', event\.currentTarget\)/)
  assert.match(page, /if \(saved && !interacted\.current\) setPreferences\(saved\)/)
})

test('precarga, guarda con consentimiento y limpia datos al cambiar sesión', () => {
  assert.match(page, /fetchOwnRecommendationPreferences\(userId\)/)
  assert.match(page, /if \(savePreferences\)/)
  assert.match(page, /saveOwnRecommendationPreferences\(savingFor, validation\.values\)/)
  assert.match(page, /setPreferences\(\{ \.\.\.EMPTY_RECOMMENDATION_PREFERENCES \}\)/)
  assert.match(page, /preferenceRequest\.current \+= 1/)
})

test('resultados muestran motivos y reutilizan detalle y planificador', () => {
  assert.match(page, /Por qué puede gustarte/)
  assert.match(page, /reasons\.map/)
  assert.match(page, /onSelect\(destination, event\.currentTarget\)/)
  assert.match(page, /onAddToTrip\(destination, event\.currentTarget\)/)
  assert.match(app, /<DestinationDetailModal destination=\{selectedDestination\}/)
  assert.match(app, /<AddToTripDialog destination=\{tripDestination\}/)
})

test('distingue carga, vacío, error, guardado y resultados desactualizados', () => {
  assert.match(page, /generationState === 'generating'/)
  assert.match(page, /generationState === 'empty'/)
  assert.match(page, /generationState === 'error'/)
  assert.match(page, /setPreferenceState\('saving'\)/)
  assert.match(page, /setPreferenceState\('saved'\)/)
  assert.match(page, /setStale\(true\)/)
  assert.match(page, /Estas recomendaciones corresponden a tus respuestas anteriores/)
})

test('los estilos cubren responsive, foco y controles táctiles', () => {
  const css = read('src/App.css')
  assert.match(css, /\.recommendation-layout/)
  assert.match(css, /\.recommendation-options input:focus-visible \+ span/)
  assert.match(css, /min-height: 2\.85rem/)
  assert.match(css, /@media \(max-width: 640px\)[\s\S]*\.recommendation-list \{ grid-template-columns: 1fr/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
})

test('la integración no inserta directamente en tablas del planificador', () => {
  assert.doesNotMatch(page, /trip_plan_items/)
  assert.doesNotMatch(page, /\.from\(['"]trip_plans/)
  assert.match(read('src/components/AddToTripDialog.jsx'), /await addDestination/)
})

