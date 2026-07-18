import { useEffect, useRef } from 'react'
import SafeImage from './SafeImage.jsx'
import ReviewsSection from './reviews/ReviewsSection.jsx'
import { buildDirectionsUrl } from '../utils/mapCoordinates.js'

export default function DestinationDetailModal({ destination, onClose, onRequestLogin, onAddToTrip }) {
  const closeButtonRef = useRef(null)
  const modalRef = useRef(null)

  useEffect(() => {
    if (!destination) return undefined
    document.body.classList.add('modal-open')
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])')
        if (!focusableElements?.length) return
        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.classList.remove('modal-open')
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [destination, onClose])

  if (!destination) return null

  const cover = {
    url: destination.image_url,
    alt: destination.image_alt ?? `Vista principal de ${destination.name}`,
  }
  const gallery = destination.gallery?.length
    ? [cover, ...destination.gallery]
    : [
        cover,
        ...(destination.gallery_urls ?? []).map((url, index) => ({
          url,
          alt: `${destination.name}: vista complementaria ${index + 1}`,
        })),
      ]
  const facts = [
    ['Altitud', `${destination.altitude_m.toLocaleString('es-PE')} m s. n. m.`, '△'],
    ['Clima', destination.climate, '☀'],
    ['Ingreso', destination.entry_fee, '◇'],
    ['Desde Huamanga', destination.travel_time, '↗'],
  ]
  const directionsUrl = buildDirectionsUrl(destination)

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        ref={modalRef}
        className="destination-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-destination-title"
        id="destination-detail-modal"
      >
        <button ref={closeButtonRef} className="modal-close glass-panel" type="button" onClick={onClose} aria-label="Cerrar detalles" id="close-destination-modal">×</button>
        <div className="modal-hero">
          <SafeImage
            src={gallery[0].url}
            alt={gallery[0].alt}
            width="1200"
            height="800"
            loading="eager"
            fetchPriority="high"
          />
          <div className="modal-hero-overlay">
            <span className="category-badge glass-panel">{destination.category}</span>
            <h2 id="modal-destination-title">{destination.name}</h2>
            <p>📍 {destination.location}</p>
          </div>
        </div>
        <div className="modal-content">
          <dl className="travel-facts">
            {facts.map(([label, value, icon]) => (
              <div key={label}>
                <span aria-hidden="true">{icon}</span>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="modal-columns">
            <div>
              <section aria-labelledby="about-destination-title">
                <h3 id="about-destination-title">Historia y experiencia</h3>
                <p>{destination.full_description}</p>
              </section>
              {gallery.length > 1 && (
                <section className="mini-gallery" aria-label={`Galería de ${destination.name}`}>
                  {gallery.slice(1).map((image) => (
                    <SafeImage
                      key={image.url}
                      src={image.url}
                      alt={image.alt}
                      width="1200"
                      height="800"
                    />
                  ))}
                </section>
              )}
            </div>
            <aside>
              <section className="travel-tip-box" aria-labelledby="bring-title">
                <h3 id="bring-title">Qué llevar</h3>
                <ul>{destination.what_to_bring.map((item) => <li key={item}>✓ {item}</li>)}</ul>
                <p><strong>Mejor época:</strong> {destination.recommended_season}</p>
                {onAddToTrip && <button className="primary-button modal-trip-action" type="button" onClick={(event) => onAddToTrip(destination, event.currentTarget)}>Agregar al viaje</button>}
              </section>
              <section className="destination-location-box" aria-labelledby="destination-location-title">
                <span aria-hidden="true">⌖</span>
                <div>
                  <h3 id="destination-location-title">Ubicación</h3>
                  <p>{destination.location}</p>
                  {directionsUrl && <a href={directionsUrl} target="_blank" rel="noopener noreferrer" aria-label={`Cómo llegar a ${destination.name} en OpenStreetMap; abre en otra pestaña`}>Cómo llegar en OpenStreetMap ↗</a>}
                </div>
              </section>
            </aside>
          </div>
          <ReviewsSection destination={destination} onRequestLogin={onRequestLogin} />
        </div>
      </section>
    </div>
  )
}
