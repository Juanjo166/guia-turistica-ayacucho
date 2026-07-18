import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { fetchDestinations } from './api/destinationService.js'
import CategoryFilter from './components/CategoryFilter.jsx'
import AddToTripDialog from './components/AddToTripDialog.jsx'
import DestinationDetailModal from './components/DestinationDetailModal.jsx'
import DestinationGrid from './components/DestinationGrid.jsx'
import FavoriteNotice from './components/FavoriteNotice.jsx'
import FavoritesPage from './components/FavoritesPage.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import HeroSection from './components/HeroSection.jsx'
import SearchBar from './components/SearchBar.jsx'
import SortDropdown from './components/SortDropdown.jsx'
import TripNotice from './components/TripNotice.jsx'
import TripsPage from './components/TripsPage.jsx'
import RecommendationPage from './components/RecommendationPage.jsx'
import TouristChatPage from './components/chat/TouristChatPage.jsx'
import AccountPage from './components/auth/AccountPage.jsx'
import AuthDialog from './components/auth/AuthDialog.jsx'
import useAuth from './hooks/useAuth.js'
import useFavorites from './hooks/useFavorites.js'
import useTrips from './hooks/useTrips.js'
import './App.css'
import './styles/chat.css'

const MapPage = lazy(() => import('./components/MapPage.jsx'))

const normalizeText = (value = '') => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es-PE')

function App() {
  const { user, loading: authLoading } = useAuth()
  const {
    favoriteIds,
    pendingIds: pendingFavoriteIds,
    toggleFavorite,
    notifyAuthRequired,
  } = useFavorites()
  const { notifyAuthRequired: notifyTripAuthRequired } = useTrips()
  const [destinations, setDestinations] = useState([])
  const [filteredDestinations, setFilteredDestinations] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [sortBy, setSortBy] = useState('rating')
  const [selectedDestination, setSelectedDestination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [destinationsError, setDestinationsError] = useState(false)
  const [authDialogOpen, setAuthDialogOpen] = useState(false)
  const [authDialogMode, setAuthDialogMode] = useState('sign-in')
  const [tripDestination, setTripDestination] = useState(null)
  const modalTriggerRef = useRef(null)
  const authTriggerRef = useRef(null)
  const tripTriggerRef = useRef(null)

  useEffect(() => {
    let isActive = true

    fetchDestinations()
      .then((data) => {
        if (isActive) setDestinations(data)
      })
      .catch((error) => {
        console.error('No se pudieron cargar los destinos.', error)
        if (isActive) setDestinationsError(true)
      })
      .finally(() => {
        if (isActive) setLoading(false)
      })

    return () => { isActive = false }
  }, [])

  useEffect(() => {
    const normalizedQuery = normalizeText(searchQuery.trim())
    const filtered = destinations.filter((destination) => {
      const matchesCategory = selectedCategory === 'Todos' || destination.category === selectedCategory
      const searchableText = normalizeText([
        destination.name,
        destination.short_description,
        destination.full_description,
        destination.location,
      ].join(' '))

      return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery))
    })

    filtered.sort((first, second) => {
      if (sortBy === 'name') return first.name.localeCompare(second.name, 'es', { sensitivity: 'base' })
      if (sortBy === 'distance') return first.distance_km - second.distance_km
      return second.rating - first.rating || second.reviews_count - first.reviews_count
    })

    setFilteredDestinations(filtered)
  }, [destinations, searchQuery, selectedCategory, sortBy])

  useEffect(() => {
    if (destinations.length === 0 || window.location.pathname !== '/') return
    const destinationReference = new URLSearchParams(window.location.search).get('destino')
    if (!destinationReference) return
    const destination = destinations.find(({ id, slug }) => String(id) === destinationReference || slug === destinationReference)
    if (destination) setSelectedDestination(destination)
  }, [destinations])

  const handleSelectDestination = useCallback((destination, triggerElement) => {
    modalTriggerRef.current = triggerElement
    setSelectedDestination(destination)
  }, [])

  const handleCloseModal = useCallback(() => {
    setSelectedDestination(null)
    window.requestAnimationFrame(() => modalTriggerRef.current?.focus())
  }, [])

  const handleOpenAuth = useCallback((mode = 'sign-in', triggerElement = null) => {
    authTriggerRef.current = triggerElement
    setAuthDialogMode(mode)
    setAuthDialogOpen(true)
  }, [])

  const handleCloseAuth = useCallback(() => setAuthDialogOpen(false), [])

  const handleToggleFavorite = useCallback(async (destination, triggerElement) => {
    if (authLoading) return
    if (!user) {
      notifyAuthRequired()
      handleOpenAuth('sign-in', triggerElement)
      return
    }

    try {
      await toggleFavorite(destination)
    } catch {
      // FavoritesProvider conserva el estado anterior y publica el mensaje seguro.
    }
  }, [authLoading, user, notifyAuthRequired, handleOpenAuth, toggleFavorite])

  const handleAddToTrip = useCallback((destination, triggerElement) => {
    if (authLoading) return
    if (!user) {
      notifyTripAuthRequired()
      handleOpenAuth('sign-in', triggerElement)
      return
    }
    tripTriggerRef.current = triggerElement
    setTripDestination(destination)
  }, [authLoading, user, notifyTripAuthRequired, handleOpenAuth])

  const handleCloseTrip = useCallback(() => {
    setTripDestination(null)
    window.requestAnimationFrame(() => tripTriggerRef.current?.focus())
  }, [])

  const isAccountRoute = window.location.pathname === '/cuenta'
  const isFavoritesRoute = window.location.pathname === '/favoritos'
  const isTripsRoute = window.location.pathname === '/mis-viajes'
  const isMapRoute = window.location.pathname === '/mapa'
  const isRecommendationRoute = window.location.pathname === '/recomendador'
  const isChatRoute = window.location.pathname === '/chat'

  if (isChatRoute) {
    return (
      <>
        <Header onOpenAuth={handleOpenAuth} />
        <TouristChatPage />
        <Footer />
        <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
      </>
    )
  }

  if (isRecommendationRoute) {
    return (
      <>
        <Header onOpenAuth={handleOpenAuth} />
        <RecommendationPage
          destinations={destinations}
          destinationsLoading={loading}
          destinationsError={destinationsError}
          onSelect={handleSelectDestination}
          onAddToTrip={handleAddToTrip}
          onRequestLogin={handleOpenAuth}
        />
        <Footer />
        <DestinationDetailModal destination={selectedDestination} onClose={handleCloseModal} onRequestLogin={handleOpenAuth} onAddToTrip={handleAddToTrip} />
        <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
        <AddToTripDialog destination={tripDestination} onClose={handleCloseTrip} returnFocusRef={tripTriggerRef} />
        <TripNotice />
      </>
    )
  }

  if (isAccountRoute) {
    return (
      <>
        <Header onOpenAuth={handleOpenAuth} />
        <AccountPage onRequestLogin={handleOpenAuth} />
        <Footer />
        <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
        <FavoriteNotice />
        <TripNotice />
      </>
    )
  }

  if (isTripsRoute) {
    return (
      <>
        <Header onOpenAuth={handleOpenAuth} />
        <TripsPage onRequestLogin={handleOpenAuth} />
        <Footer />
        <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
        <TripNotice />
      </>
    )
  }

  if (isFavoritesRoute) {
    return (
      <>
        <Header onOpenAuth={handleOpenAuth} />
        <FavoritesPage
          destinations={destinations}
          destinationsLoading={loading}
          onSelect={handleSelectDestination}
          onToggleFavorite={handleToggleFavorite}
          onRequestLogin={handleOpenAuth}
          favoriteAuthLoading={authLoading}
          onAddToTrip={handleAddToTrip}
        />
        <Footer />
        <DestinationDetailModal destination={selectedDestination} onClose={handleCloseModal} onRequestLogin={handleOpenAuth} onAddToTrip={handleAddToTrip} />
        <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
        <FavoriteNotice />
        <AddToTripDialog destination={tripDestination} onClose={handleCloseTrip} returnFocusRef={tripTriggerRef} />
        <TripNotice />
      </>
    )
  }

  if (isMapRoute) {
    return (
      <>
        <Header onOpenAuth={handleOpenAuth} />
        <Suspense fallback={<main className="map-page"><div className="container"><div className="map-loading" role="status">Preparando el mapa…</div></div></main>}>
          <MapPage destinations={destinations} loading={loading} onSelect={handleSelectDestination} />
        </Suspense>
        <Footer />
        <DestinationDetailModal destination={selectedDestination} onClose={handleCloseModal} onRequestLogin={handleOpenAuth} onAddToTrip={handleAddToTrip} />
        <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
        <FavoriteNotice />
        <AddToTripDialog destination={tripDestination} onClose={handleCloseTrip} returnFocusRef={tripTriggerRef} />
        <TripNotice />
      </>
    )
  }

  return (
    <>
      <Header onOpenAuth={handleOpenAuth} />
      <main>
        <HeroSection />
        <section className="catalog-section" id="destinos" aria-labelledby="catalog-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Tesoros de la región</p>
                <h2 id="catalog-title">Destinos para recordar</h2>
                <p>Explora siglos de historia, cultura viva y paisajes extraordinarios.</p>
              </div>
              <div className="catalog-map-actions">
                <a className="map-link-button" href="/chat" aria-label="Preguntar al asistente turístico con inteligencia artificial">Chat turístico <span aria-hidden="true">⌁</span></a>
                <a className="map-link-button" href="/recomendador" aria-label="Recibir recomendaciones personalizadas">Recomiéndame <span aria-hidden="true">✦</span></a>
                <a className="map-link-button" href="/mapa" aria-label="Ver todos los destinos en el mapa">Ver mapa <span aria-hidden="true">⌖</span></a>
                <span className="result-count" role="status" aria-live="polite" id="destination-result-count">
                  {loading ? 'Buscando destinos…' : `${filteredDestinations.length} destinos`}
                </span>
              </div>
            </div>

            <div className="catalog-controls" aria-label="Controles del catálogo">
              <div className="controls-row">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
                <SortDropdown value={sortBy} onChange={setSortBy} />
              </div>
              <CategoryFilter selectedCategory={selectedCategory} onChange={setSelectedCategory} />
            </div>

            <DestinationGrid
              destinations={filteredDestinations}
              loading={loading}
              onSelect={handleSelectDestination}
              onToggleFavorite={handleToggleFavorite}
              favoriteIds={favoriteIds}
              pendingFavoriteIds={pendingFavoriteIds}
              favoriteAuthLoading={authLoading}
              onAddToTrip={handleAddToTrip}
            />
          </div>
        </section>
      </main>
      <Footer />
      <DestinationDetailModal destination={selectedDestination} onClose={handleCloseModal} onRequestLogin={handleOpenAuth} onAddToTrip={handleAddToTrip} />
      <AuthDialog open={authDialogOpen} initialMode={authDialogMode} onClose={handleCloseAuth} returnFocusRef={authTriggerRef} />
      <FavoriteNotice />
      <AddToTripDialog destination={tripDestination} onClose={handleCloseTrip} returnFocusRef={tripTriggerRef} />
      <TripNotice />
    </>
  )
}

export default App
