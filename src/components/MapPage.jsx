import { useCallback, useMemo, useState } from 'react'
import { splitDestinationsByCoordinates } from '../utils/mapCoordinates.js'
import DestinationMap from './DestinationMap.jsx'

export default function MapPage({ destinations, loading, onSelect }) {
  const [mapReady, setMapReady] = useState(false)
  const [mapError, setMapError] = useState('')
  const { valid, omitted } = useMemo(() => splitDestinationsByCoordinates(destinations), [destinations])
  const handleReady = useCallback(() => setMapReady(true), [])
  const handleError = useCallback((message) => setMapError(message), [])

  return (
    <main className="map-page" id="destinations-map-route">
      <div className="container">
        <header className="map-page-heading">
          <div>
            <p className="eyebrow">Explora por ubicación</p>
            <h1>Mapa de destinos</h1>
            <p>Descubre cómo se distribuyen los atractivos de Ayacucho y abre cada ficha directamente desde el mapa.</p>
          </div>
          <a className="primary-button" href="/#destinos">Volver al catálogo</a>
        </header>

        <div className="map-status" role="status" aria-live="polite">
          {loading
            ? 'Cargando destinos…'
            : `${valid.length} ${valid.length === 1 ? 'destino visible' : 'destinos visibles'}${omitted.length ? ` · ${omitted.length} sin coordenadas válidas` : ''}`}
        </div>

        {mapError && <div className="map-warning" role="alert"><p>{mapError}</p><p>Puedes seguir consultando los destinos desde el catálogo.</p></div>}
        {loading ? (
          <div className="map-loading" aria-busy="true"><span>Cargando el mapa de Ayacucho…</span></div>
        ) : valid.length ? (
          <div className="map-shell" aria-busy={!mapReady}>
            {!mapReady && <span className="map-initializing">Inicializando mapa…</span>}
            <DestinationMap destinations={valid} onSelect={onSelect} onReady={handleReady} onError={handleError} />
          </div>
        ) : (
          <section className="map-empty" aria-labelledby="map-empty-title">
            <span aria-hidden="true">⌖</span>
            <h2 id="map-empty-title">No hay ubicaciones disponibles</h2>
            <p>Los destinos continúan disponibles en el catálogo mientras actualizamos sus coordenadas.</p>
            <a className="primary-button" href="/#destinos">Explorar catálogo</a>
          </section>
        )}
        <p className="map-alternative">¿Prefieres una lista? <a href="/#destinos">Consulta todos los destinos en el catálogo.</a></p>
      </div>
    </main>
  )
}
