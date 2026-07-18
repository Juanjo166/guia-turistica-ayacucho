import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const page = read('src/components/auth/AccountPage.jsx')

test('mantiene /cuenta protegida y presenta identidad editable', () => {
  assert.match(page, /<RequireAuth/)
  assert.match(page, /id="account-full-name"/)
  assert.match(page, /type="file" accept="image\/jpeg,image\/png,image\/webp"/)
  assert.match(page, /user\.email/)
  assert.match(page, /formatDate\(registrationDate\)/)
})

test('integra guardado coordinado, preview, limpieza y sincronización del menú', () => {
  assert.match(page, /URL\.createObjectURL\(file\)/)
  assert.match(page, /URL\.revokeObjectURL\(previewUrl\)/)
  assert.match(page, /await uploadOwnAvatar/)
  assert.match(page, /await updateOwnProfile/)
  assert.match(page, /setConfirmedProfile\(confirmedProfile\)/)
  assert.match(page, /if \(saving\) return/)
  assert.match(page, /await removeOwnAvatar/)
  assert.match(page, /await backupOwnAvatar/)
  assert.match(page, /await restoreOwnAvatar/)
})

test('muestra resúmenes, errores recuperables y accesos rápidos reales', () => {
  assert.match(page, /count=\{activity\.counts\.favorites\}/)
  assert.match(page, /count=\{activity\.counts\.reviews\}/)
  assert.match(page, /count=\{activity\.counts\.trips\}/)
  assert.match(page, /href="\/favoritos"/)
  assert.match(page, /href="\/mis-viajes"/)
  assert.match(page, /href="\/cuenta#mis-resenas"/)
  assert.match(page, /onClick=\{loadActivity\}>Reintentar/)
  assert.match(page, /role=\{notice\.type === 'error' \? 'alert' : 'status'\}/)
})

test('reseñas propias distinguen carga, vacío, contenido y navegación al destino', () => {
  assert.match(page, /id="mis-resenas"/)
  assert.match(page, /Cargando tus reseñas/)
  assert.match(page, /Aún no publicaste reseñas/)
  assert.match(page, /recentReviews\.map/)
  assert.match(page, /\?destino=\$\{encodeURIComponent/)
  assert.match(read('src/App.jsx'), /new URLSearchParams\(window\.location\.search\)\.get\('destino'\)/)
})

test('los estilos apilan panel y tarjetas en móvil', () => {
  const css = read('src/App.css')
  assert.match(css, /@media \(max-width: 640px\)[\s\S]*\.account-hero \{ grid-template-columns: 1fr/)
  assert.match(css, /@media \(max-width: 640px\)[\s\S]*\.account-stats \{ grid-template-columns: 1fr/)
})

