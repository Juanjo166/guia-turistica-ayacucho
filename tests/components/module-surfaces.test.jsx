// @vitest-environment jsdom
import React, { useEffect } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  auth: { user: null, loading: false },
  favorites: { notice: null, retryLastAction: vi.fn(), clearNotice: vi.fn() },
  trips: { notice: null, clearNotice: vi.fn() },
}))

vi.mock('../../src/hooks/useAuth.js', () => ({ default: () => mocks.auth }))
vi.mock('../../src/hooks/useFavorites.js', () => ({ default: () => mocks.favorites }))
vi.mock('../../src/hooks/useTrips.js', () => ({ default: () => mocks.trips }))
vi.mock('../../src/components/DestinationMap.jsx', () => ({ default: function MapStub({ onReady }) { useEffect(onReady, [onReady]); return <div data-testid="map-stub">Mapa controlado</div> } }))

import RequireAuth from '../../src/components/auth/RequireAuth.jsx'
import FavoriteNotice from '../../src/components/FavoriteNotice.jsx'
import TripNotice from '../../src/components/TripNotice.jsx'
import MapPage from '../../src/components/MapPage.jsx'
import RecommendationPage from '../../src/components/RecommendationPage.jsx'

beforeEach(() => {
  mocks.auth = { user: null, loading: false }
  mocks.favorites = { notice: null, retryLastAction: vi.fn(), clearNotice: vi.fn() }
  mocks.trips = { notice: null, clearNotice: vi.fn() }
})

describe('RQ-CAL-02 RQ-CAL-05 superficies privadas, favoritos, viajes, mapa y recomendador', () => {
  test('RequireAuth diferencia restauración, restricción y contenido privado', async () => {
    const user = userEvent.setup()
    const login = vi.fn()
    mocks.auth = { user: null, loading: true }
    const { rerender } = render(<RequireAuth onRequestLogin={login}><p>Privado</p></RequireAuth>)
    expect(screen.getByRole('status')).toHaveTextContent(/verificando/i)
    mocks.auth = { user: null, loading: false }
    rerender(<RequireAuth onRequestLogin={login}><p>Privado</p></RequireAuth>)
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))
    expect(login).toHaveBeenCalledWith('sign-in', expect.any(HTMLElement))
    mocks.auth = { user: { id: 'user-a' }, loading: false }
    rerender(<RequireAuth onRequestLogin={login}><p>Privado</p></RequireAuth>)
    expect(screen.getByText('Privado')).toBeVisible()
  })

  test('avisos de favoritos y viajes conservan reintento y cierre', async () => {
    const user = userEvent.setup()
    mocks.favorites = { notice: { type: 'error', message: 'Falló favorito', retryable: true }, retryLastAction: vi.fn().mockResolvedValue(), clearNotice: vi.fn() }
    const { unmount } = render(<FavoriteNotice />)
    await user.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(mocks.favorites.retryLastAction).toHaveBeenCalledOnce()
    await user.click(screen.getByRole('button', { name: /cerrar mensaje de favoritos/i }))
    expect(mocks.favorites.clearNotice).toHaveBeenCalledOnce()
    unmount()
    mocks.trips = { notice: { type: 'success', message: 'Viaje guardado' }, clearNotice: vi.fn() }
    render(<TripNotice />)
    await user.click(screen.getByRole('button', { name: /cerrar mensaje del planificador/i }))
    expect(mocks.trips.clearNotice).toHaveBeenCalledOnce()
  })

  test('mapa distingue vacío, coordenadas omitidas y listo', () => {
    const { rerender } = render(<MapPage destinations={[]} loading={false} onSelect={vi.fn()} />)
    expect(screen.getByRole('heading', { name: /no hay ubicaciones/i })).toBeVisible()
    rerender(<MapPage destinations={[{ id: 'ok', latitude: -13.1, longitude: -74.2 }, { id: 'bad' }]} loading={false} onSelect={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent(/1 destino visible.*1 sin coordenadas/i)
    expect(screen.getByTestId('map-stub')).toBeVisible()
  })

  test('recomendador anuncia validación y conserva respuestas al solicitar acceso', async () => {
    const user = userEvent.setup()
    const requestLogin = vi.fn()
    render(<RecommendationPage destinations={[]} destinationsLoading={false} destinationsError={false} onSelect={vi.fn()} onAddToTrip={vi.fn()} onRequestLogin={requestLogin} />)
    await user.click(screen.getByRole('button', { name: /generar recomendaciones/i }))
    expect(screen.getByText(/completa las preferencias indicadas/i)).toBeVisible()
    await user.click(screen.getByRole('checkbox', { name: /guardar mis preferencias/i }))
    expect(requestLogin).toHaveBeenCalledWith('sign-in', expect.any(HTMLElement))
    expect(screen.getByRole('status')).toHaveTextContent(/inicia sesión/i)
  })
})
