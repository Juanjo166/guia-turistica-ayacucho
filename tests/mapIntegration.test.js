import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('Leaflet usa OpenStreetMap, atribución visible y ciclo de vida encapsulado', () => {
  const source = read('src/components/DestinationMap.jsx')
  assert.match(source, /https:\/\/tile\.openstreetmap\.org\/\{z\}\/\{x\}\/\{y\}\.png/)
  assert.match(source, /OpenStreetMap<\/a> contributors/)
  assert.match(source, /L\.map\(/)
  assert.match(source, /L\.marker\(/)
  assert.match(source, /marker\.bindPopup/)
  assert.match(source, /map\.fitBounds/)
  assert.match(source, /map\.setView\(AYACUCHO_MAP_CENTER/)
  assert.match(source, /map\.invalidateSize\(\)/)
  assert.match(source, /markerLayer\.clearLayers\(\)/)
  assert.match(source, /mapRef\.current\?\.remove\(\)/)
})

test('el popup construye nodos seguros con imagen, categoría y ambas acciones', () => {
  const source = read('src/utils/mapPopup.js')
  assert.match(source, /document\.createElement\('img'\)/)
  assert.match(source, /category\.textContent = destination\.category/)
  assert.match(source, /title\.textContent = destination\.name/)
  assert.match(source, /details\.textContent = 'Ver detalles'/)
  assert.match(source, /directions\.textContent = 'Cómo llegar/)
  assert.match(source, /directions\.target = '_blank'/)
  assert.match(source, /directions\.rel = 'noopener noreferrer'/)
  assert.doesNotMatch(source, /innerHTML/)
})

test('/mapa es pública, carga Leaflet bajo demanda y contempla sus estados', () => {
  const app = read('src/App.jsx')
  const page = read('src/components/MapPage.jsx')
  assert.match(app, /lazy\(\(\) => import\('\.\/components\/MapPage\.jsx'\)\)/)
  assert.match(app, /window\.location\.pathname === '\/mapa'/)
  assert.match(app, /<Suspense/)
  assert.doesNotMatch(page, /RequireAuth/)
  assert.match(page, /loading \?/)
  assert.match(page, /valid\.length \?/)
  assert.match(page, /omitted\.length/)
  assert.match(page, /mapError/)
  assert.match(page, /Volver al catálogo/)
})

test('catálogo y modal integran mapa y ubicación sin retirar acciones actuales', () => {
  const app = read('src/App.jsx')
  const modal = read('src/components/DestinationDetailModal.jsx')
  assert.match(app, /href="\/mapa"/)
  assert.match(app, /<SearchBar/)
  assert.match(app, /<SortDropdown/)
  assert.match(app, /<CategoryFilter/)
  assert.match(modal, /destination-location-box/)
  assert.match(modal, /buildDirectionsUrl\(destination\)/)
  assert.match(modal, /target="_blank" rel="noopener noreferrer"/)
  assert.match(modal, /<ReviewsSection/)
})

test('los estilos cubren mapa, popup, foco, atribución y móvil', () => {
  const styles = read('src/App.css')
  assert.match(styles, /\.destination-map \{[^}]*height: clamp/)
  assert.match(styles, /\.destination-map-popup/)
  assert.match(styles, /\.leaflet-marker-icon:focus-visible/)
  assert.match(styles, /\.leaflet-control-attribution/)
  assert.match(styles, /@media \(max-width: 640px\)[\s\S]*\.destination-map \{ height: max\(480px, 68vh\)/)
})

