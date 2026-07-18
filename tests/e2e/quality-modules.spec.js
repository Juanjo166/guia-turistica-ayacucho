import { expect, test } from '@playwright/test'

const destination = {
  id: 'millpu', slug: 'aguas-turquesas-de-millpu', name: 'Aguas Turquesas de Millpu',
  category: 'Naturaleza & Aventura', short_description: 'Pozas naturales de color turquesa.',
  full_description: 'Destino natural de Ayacucho.', location: 'Circamarca, Ayacucho',
  latitude: -13.7503, longitude: -74.13188, distance_km: 124, altitude_m: 3536,
  entry_fee: 'S/ 10.00 aprox.', recommended_season: 'Mayo a septiembre',
  climate: 'Frío y seco', travel_time: '3 h 30 min', rating: 4.9, reviews_count: 1,
  image_url: '/images/destinations/aguas-turquesas-millpu/cover.webp', gallery_urls: [], what_to_bring: ['Abrigo'],
}

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/destinations*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([destination]) }))
  await page.route('**/rest/v1/reviews*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }))
  await page.route('**/rest/v1/destination_review_stats*', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }))
})

test('RQ-CAL-04 RQ-CAL-05 catálogo, autenticación, favoritos y reseñas', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /descubre el alma/i })).toBeVisible()
  await page.getByRole('searchbox', { name: /buscar destinos/i }).fill('Millpu')
  await expect(page.getByText('Aguas Turquesas de Millpu')).toBeVisible()
  await page.getByRole('button', { name: /guardar .* favoritos/i }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: /cerrar autenticación/i }).click()
  await page.getByRole('button', { name: /ver detalles/i }).click()
  await expect(page.getByRole('dialog')).toContainText(/reseñas/i)
})

test('RQ-CAL-04 RQ-CAL-05 planificador y panel protegen datos privados', async ({ page }) => {
  for (const path of ['/mis-viajes', '/cuenta', '/favoritos']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: /inicia sesión para continuar/i })).toBeVisible()
  }
})

test('RQ-CAL-04 RQ-CAL-05 mapa y recomendador conservan sus recorridos públicos', async ({ page }) => {
  await page.goto('/mapa')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/mapa/i)
  await expect(page.locator('.leaflet-control-attribution')).toBeVisible()
  await page.goto('/recomendador')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/encuentra tu próxima experiencia/i)
  await expect(page.getByRole('button', { name: /generar|recomendar/i })).toBeVisible()
})

test('RQ-CAL-04 RQ-CAL-05 chat IA usa solo la Edge Function controlada', async ({ page }) => {
  let edgeCalls = 0
  let groqCalls = 0
  await page.route('**/functions/v1/chat-turistico-ia', async (route) => {
    edgeCalls += 1
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ requestId: 'e2e-request', message: { role: 'assistant', content: 'Millpu está en Circamarca.' } }) })
  })
  await page.route('**/api.groq.com/**', (route) => { groqCalls += 1; return route.abort() })
  await page.goto('/chat')
  const composer = page.getByRole('textbox', { name: /pregunta sobre ayacucho/i })
  await composer.fill('¿Dónde está Millpu?')
  await page.getByRole('button', { name: /enviar pregunta/i }).click()
  await expect(page.getByText('Millpu está en Circamarca.')).toBeVisible()
  expect(edgeCalls).toBe(1)
  expect(groqCalls).toBe(0)
})
