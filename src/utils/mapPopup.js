import { buildDirectionsUrl } from './mapCoordinates.js'

export function createDestinationPopup(destination, onSelect) {
  const root = document.createElement('article')
  root.className = 'map-popup-card'

  const image = document.createElement('img')
  image.src = destination.image_url
  image.alt = destination.image_alt ?? `Vista de ${destination.name}`
  image.width = 280
  image.height = 150
  image.loading = 'lazy'
  image.addEventListener('error', () => { image.src = '/images/fallback/destination-fallback.webp' }, { once: true })

  const content = document.createElement('div')
  content.className = 'map-popup-content'
  const category = document.createElement('p')
  category.className = 'map-popup-category'
  category.textContent = destination.category
  const title = document.createElement('h2')
  title.textContent = destination.name
  const actions = document.createElement('div')
  actions.className = 'map-popup-actions'

  const details = document.createElement('button')
  details.type = 'button'
  details.className = 'map-popup-details'
  details.textContent = 'Ver detalles'
  details.setAttribute('aria-label', `Ver detalles de ${destination.name}`)
  details.addEventListener('click', () => onSelect(destination, details))
  actions.append(details)

  const directionsUrl = buildDirectionsUrl(destination)
  if (directionsUrl) {
    const directions = document.createElement('a')
    directions.href = directionsUrl
    directions.target = '_blank'
    directions.rel = 'noopener noreferrer'
    directions.textContent = 'Cómo llegar ↗'
    directions.setAttribute('aria-label', `Cómo llegar a ${destination.name} en OpenStreetMap; abre en otra pestaña`)
    actions.append(directions)
  }

  content.append(category, title, actions)
  root.append(image, content)
  return root
}
