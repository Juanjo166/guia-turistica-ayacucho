import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  AYACUCHO_MAP_CENTER,
  AYACUCHO_MAP_ZOOM,
  MAP_MAX_FIT_ZOOM,
  SINGLE_MARKER_ZOOM,
} from '../utils/mapCoordinates.js'
import { createDestinationPopup } from '../utils/mapPopup.js'

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export default function DestinationMap({ destinations, onSelect, onReady, onError }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(null)
  const onSelectRef = useRef(onSelect)

  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined
    try {
      const map = L.map(containerRef.current, {
        center: AYACUCHO_MAP_CENTER,
        zoom: AYACUCHO_MAP_ZOOM,
        scrollWheelZoom: true,
      })
      const tiles = L.tileLayer(TILE_URL, {
        attribution: TILE_ATTRIBUTION,
        maxZoom: 19,
      })
      tiles.on('tileerror', () => onError?.('No se pudieron cargar algunas teselas del mapa.'))
      tiles.addTo(map)
      markersRef.current = L.layerGroup().addTo(map)
      mapRef.current = map
      window.requestAnimationFrame(() => {
        map.invalidateSize()
        onReady?.()
      })
    } catch {
      onError?.('No pudimos inicializar el mapa.')
    }

    return () => {
      mapRef.current?.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [onError, onReady])

  useEffect(() => {
    const map = mapRef.current
    const markerLayer = markersRef.current
    if (!map || !markerLayer) return
    markerLayer.clearLayers()

    const points = destinations.map((destination) => {
      const point = [destination.latitude, destination.longitude]
      const marker = L.marker(point, {
        title: destination.name,
        alt: `Marcador de ${destination.name}`,
        keyboard: true,
      })
      marker.bindPopup(() => createDestinationPopup(destination, (selected, trigger) => onSelectRef.current(selected, trigger)), {
        maxWidth: 290,
        minWidth: 220,
        className: 'destination-map-popup',
      })
      marker.addTo(markerLayer)
      return point
    })

    window.requestAnimationFrame(() => {
      map.invalidateSize()
      if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: MAP_MAX_FIT_ZOOM })
      else if (points.length === 1) map.setView(points[0], SINGLE_MARKER_ZOOM)
      else map.setView(AYACUCHO_MAP_CENTER, AYACUCHO_MAP_ZOOM)
    })
  }, [destinations])

  return <div ref={containerRef} className="destination-map" role="region" aria-label="Mapa interactivo de destinos turísticos de Ayacucho" />
}
