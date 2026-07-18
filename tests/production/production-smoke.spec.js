import { expect, test } from '@playwright/test'

const requiredCredential = (name) => {
  const value = process.env[name]
  if (!value) throw new Error(`Falta ${name}; usa exclusivamente una cuenta técnica confirmada.`)
  return value
}

const requiredUsers = () => ({
  a: {
    email: requiredCredential('SUPABASE_TEST_USER_A_EMAIL'),
    password: requiredCredential('SUPABASE_TEST_USER_A_PASSWORD'),
  },
  b: {
    email: requiredCredential('SUPABASE_TEST_USER_B_EMAIL'),
    password: requiredCredential('SUPABASE_TEST_USER_B_PASSWORD'),
  },
})

const runId = `smoke-prod-${new Date().toISOString().replace(/[:.]/g, '-')}`

async function login(page, user) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('#login-email').fill(user.email)
  await dialog.locator('#login-password').fill(user.password)
  await dialog.getByRole('button', { name: 'Iniciar sesión', exact: true }).click()
  await expect(page.locator('#authenticated-user-menu')).toBeVisible()
}

async function logout(page) {
  await page.locator('#user-menu-trigger').click()
  await page.getByRole('button', { name: /cerrar sesión/i }).click()
  await expect(page.locator('#header-login-button')).toBeVisible()
}

function monitorCriticalFailures(page) {
  const failures = []
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(`console: ${message.text()}`)
  })
  page.on('requestfailed', (request) => {
    const errorText = request.failure()?.errorText ?? ''
    const navigationCancellation = /ERR_ABORTED|NS_BINDING_ABORTED|cancelled|canceled/i.test(errorText)
    if (!navigationCancellation && ['document', 'script', 'xhr', 'fetch'].includes(request.resourceType())) {
      failures.push(`network: ${request.method()} ${new URL(request.url()).origin}${new URL(request.url()).pathname}`)
    }
  })
  return failures
}

async function openRoute(page, path, readySelector) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  const route = page.locator(readySelector)
  await expect(route).toBeVisible()
  return route
}

test.describe('smoke público de producción', () => {
  test('RQ-DEP-01 RQ-DEP-07 SMOKE-PROD-01 y 02: catálogo y rutas SPA', async ({ page }) => {
    const failures = monitorCriticalFailures(page)
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: /descubre el alma/i })).toBeVisible()
    const cards = page.locator('.destination-card')
    await expect(cards.first()).toBeVisible()
    const destinationName = await cards.first().getByRole('heading').textContent()
    await page.getByRole('searchbox', { name: /buscar destinos/i }).fill(destinationName)
    await expect(cards).toHaveCount(1)
    await cards.first().getByRole('button', { name: /ver detalles/i }).click()
    await expect(page.getByRole('dialog')).toContainText(/reseñas y calificaciones/i)

    const directRoutes = [
      ['/chat', '#tourist-chat-route'],
      ['/mapa', '#destinations-map-route'],
      ['/recomendador', '#recommendation-route'],
      ['/cuenta', '#account-private-route'],
      ['/favoritos', '#favorites-private-route'],
      ['/mis-viajes', '#trips-private-route'],
    ]
    for (const [path, selector] of directRoutes) {
      await openRoute(page, path, selector)
    }
    expect(failures).toEqual([])
  })

  test('RQ-DEP-06 RQ-DEP-07 SMOKE-PROD-07 y 08: mapa y recomendador', async ({ page }) => {
    const failures = monitorCriticalFailures(page)
    await openRoute(page, '/mapa', '#destinations-map-route')
    await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
    await expect(page.locator('.leaflet-control-attribution')).toContainText(/openstreetmap/i)

    await openRoute(page, '/recomendador', '#recommendation-route')
    const submit = page.getByRole('button', { name: /generar recomendaciones/i })
    await expect(submit).toBeEnabled()
    const optionIds = [
      'recommendation-tourismType-culture',
      'recommendation-days-1',
      'recommendation-budget-low',
      'recommendation-activityLevel-low',
      'recommendation-travelParty-solo',
    ]
    for (const optionId of optionIds) {
      const input = page.locator(`#${optionId}`)
      const label = page.locator(`label[for="${optionId}"]`)
      await label.scrollIntoViewIfNeeded()
      await label.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'center' }))
      await label.click()
      await expect(input).toBeChecked()
    }
    await submit.scrollIntoViewIfNeeded()
    await submit.click()
    await expect(page.locator('.recommendation-card').first()).toBeVisible()
    expect(failures).toEqual([])
  })

  test('RQ-DEP-04 RQ-DEP-07 SMOKE-PROD-09 y 10: chat mediante Supabase', async ({ page }) => {
    const failures = monitorCriticalFailures(page)
    const edgeRequests = []
    const groqRequests = []
    page.on('request', (request) => {
      if (request.url().includes('/functions/v1/chat-turistico-ia')) edgeRequests.push(request)
      if (request.url().includes('api.groq.com')) groqRequests.push(request)
    })
    await page.goto('/chat')
    await page.getByRole('textbox', { name: /pregunta sobre ayacucho/i }).fill('¿Dónde se encuentra Millpu y qué recomienda el catálogo?')
    const responsePromise = page.waitForResponse((response) => response.url().includes('/functions/v1/chat-turistico-ia'))
    await page.getByRole('button', { name: /enviar pregunta/i }).click()
    const response = await responsePromise
    expect(response.ok()).toBe(true)
    await expect(page.locator('.chat-message-assistant').last()).toBeVisible()
    expect(edgeRequests).toHaveLength(1)
    expect(groqRequests).toHaveLength(0)
    expect(failures).toEqual([])
  })

  test('RQ-DEP-05 RQ-DEP-07 SMOKE-PROD-03: visitante restringido', async ({ page }) => {
    const failures = monitorCriticalFailures(page)
    for (const path of ['/cuenta', '/favoritos', '/mis-viajes']) {
      await page.goto(path)
      await expect(page.locator('#private-route-restricted')).toBeVisible()
    }
    expect(failures).toEqual([])
  })
})

test.describe.serial('smoke autenticado y aislamiento productivo', () => {
  test('RQ-DEP-05 RQ-DEP-06 SMOKE-PROD-03 a 06: sesión, favoritos, reseñas e itinerarios', async ({ page }) => {
    const failures = monitorCriticalFailures(page)
    const users = requiredUsers()
    const reviewText = `${runId} reseña técnica`
    const reviewTextEdited = `${reviewText} editada`
    const tripName = `${runId} itinerario`
    let destinationName = ''

    await login(page, users.a)
    try {
      await page.goto('/')
      const favoriteCandidate = page.locator('.favorite-toggle[aria-pressed="false"]:not([disabled])').first()
      await expect(favoriteCandidate, 'La cuenta técnica A necesita al menos un destino no favorito para una mutación reversible.').toBeVisible()
      const favoriteId = await favoriteCandidate.getAttribute('id')
      const favorite = page.locator(`#${favoriteId}`)
      await expect(favorite).toBeEnabled()
      destinationName = (await favorite.getAttribute('aria-label')).replace(/^Guardar\s+|\s+en favoritos$/gi, '')
      await favorite.click()
      await expect(favorite).toHaveAttribute('aria-pressed', 'true')

      const card = favorite.locator('xpath=ancestor::article')
      await card.getByRole('button', { name: /ver detalles/i }).click()
      const reviewForm = page.getByRole('form', { name: /publicar una reseña/i })
      await expect(reviewForm, 'La cuenta técnica A no debe conservar una reseña previa en el destino seleccionado.').toBeVisible()
      const fiveStarInput = reviewForm.locator('input[name="review-rating"][value="5"]')
      const fiveStarLabel = fiveStarInput.locator('xpath=..')
      await fiveStarLabel.scrollIntoViewIfNeeded()
      await fiveStarLabel.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'center' }))
      await fiveStarLabel.click()
      await expect(fiveStarInput).toBeChecked()
      await reviewForm.getByLabel(/comentario/i).fill(reviewText)
      await reviewForm.getByRole('button', { name: /publicar reseña/i }).click()
      const ownReview = page.locator('.review-card.own')
      await expect(ownReview).toContainText(reviewText)
      await ownReview.getByRole('button', { name: 'Editar' }).click()
      const editForm = page.getByRole('form', { name: /editar tu reseña/i })
      await editForm.getByLabel(/comentario/i).fill(reviewTextEdited)
      await editForm.getByRole('button', { name: /guardar cambios/i }).click()
      await expect(ownReview).toContainText(reviewTextEdited)

      await page.goto('/mis-viajes')
      await page.getByRole('button', { name: /crear itinerario|crear mi primer viaje/i }).first().click()
      await page.getByLabel(/nombre del viaje/i).fill(tripName)
      await page.getByLabel(/duración/i).selectOption('2')
      await page.getByRole('button', { name: /crear viaje/i }).click()
      await expect(page.getByRole('heading', { name: tripName })).toBeVisible()

      await logout(page)
      await login(page, users.b)
      await page.goto('/favoritos')
      await expect(page.getByText(destinationName, { exact: true })).toHaveCount(0)
      await page.goto('/mis-viajes')
      await expect(page.getByText(tripName, { exact: true })).toHaveCount(0)
      await logout(page)

      await login(page, users.a)
      await page.goto('/mis-viajes')
      const trip = page.locator('.trip-summary').filter({ hasText: tripName })
      await trip.getByRole('button', { name: /eliminar/i }).click()
      await trip.getByRole('button', { name: /sí, eliminar/i }).click()
      await expect(trip).toHaveCount(0)

      await page.goto('/')
      const destinationCard = page.locator('.destination-card').filter({ hasText: destinationName })
      await destinationCard.getByRole('button', { name: /ver detalles/i }).click()
      const ownReviewAfterIsolation = page.locator('.review-card.own')
      await ownReviewAfterIsolation.getByRole('button', { name: 'Eliminar' }).click()
      await page.getByRole('group', { name: /confirmar eliminación de reseña/i }).getByRole('button', { name: /sí, eliminar/i }).click()
      await expect(ownReviewAfterIsolation).toHaveCount(0)
      await page.getByRole('button', { name: /cerrar detalles/i }).click()
      const cleanupFavorite = destinationCard.locator('.favorite-toggle')
      await expect(cleanupFavorite).toHaveAttribute('aria-pressed', 'true')
      await cleanupFavorite.click()
      await expect(cleanupFavorite).toHaveAttribute('aria-pressed', 'false')

      await page.reload()
      await expect(page.locator('#authenticated-user-menu')).toBeVisible()
      await logout(page)
      expect(failures).toEqual([])
    } finally {
      // Si el recorrido falla, se conserva el prefijo runId para una limpieza manual acotada.
      // No se ejecutan borrados amplios ni llamadas privilegiadas desde esta suite.
    }
  })
})
