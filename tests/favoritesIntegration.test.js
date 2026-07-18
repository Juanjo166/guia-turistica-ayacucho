import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('la tarjeta ofrece un control accesible que no activa otras acciones', () => {
  const source = read('src/components/DestinationCard.jsx')
  const styles = read('src/App.css')
  assert.match(source, /aria-pressed=\{favoriteButton\.ariaPressed\}/)
  assert.match(source, /aria-label=\{favoriteButton\.ariaLabel\}/)
  assert.match(source, /disabled=\{favoriteButton\.disabled\}/)
  assert.match(source, /event\.stopPropagation\(\)/)
  assert.match(source, /onToggleFavorite\(destination, event\.currentTarget\)/)
  assert.match(styles, /\.favorite-toggle \{ position: absolute;/)
  assert.match(styles, /\.favorite-toggle\.active/)
})

test('un visitante recibe aviso y diálogo de acceso sin enviar una mutación', () => {
  const source = read('src/App.jsx')
  assert.match(source, /if \(!user\) \{\s*notifyAuthRequired\(\)\s*handleOpenAuth\('sign-in', triggerElement\)\s*return/)
  assert.match(source, /if \(authLoading\) return/)
  assert.match(source, /await toggleFavorite\(destination\)/)
})

test('Mis favoritos contempla carga, error, reintento, vacío y contenido propio', () => {
  const source = read('src/components/FavoritesPage.jsx')
  assert.match(source, /<RequireAuth/)
  assert.match(source, /if \(loading \|\| destinationsLoading\)/)
  assert.match(source, /if \(error\)/)
  assert.match(source, /refreshFavorites\(\)/)
  assert.match(source, /if \(!favoriteIds\.size\)/)
  assert.match(source, /filterFavoriteDestinations\(destinations, favoriteIds\)/)
  assert.match(source, /pendingFavoriteIds=\{pendingIds\}/)
})

test('la ruta y el menú privado enlazan Mis favoritos', () => {
  assert.match(read('src/App.jsx'), /window\.location\.pathname === '\/favoritos'/)
  assert.match(read('src/components/auth/UserMenu.jsx'), /href="\/favoritos"/)
})

