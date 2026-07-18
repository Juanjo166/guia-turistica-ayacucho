import { useState } from 'react'
import useAuth from '../../hooks/useAuth.js'
import { translateAuthError } from '../../utils/authErrors.js'

function getInitials(name, email) {
  const source = name || email || 'Usuario'
  return source.split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')
}

export default function UserMenu() {
  const { user, profile, signOut } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const displayName = profile?.full_name || user?.email || 'Usuario'

  const handleSignOut = async () => {
    setSubmitting(true)
    setError('')
    try {
      await signOut()
      if (['/cuenta', '/favoritos', '/mis-viajes'].includes(window.location.pathname)) window.location.assign('/')
    } catch (authError) {
      setError(translateAuthError(authError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <details className="user-menu" id="authenticated-user-menu">
      <summary aria-label={`Abrir menú de ${displayName}`} id="user-menu-trigger">
        {profile?.avatar_url
          ? <img src={profile.avatar_url} alt={`Avatar de ${displayName}`} />
          : <span className="user-avatar" aria-hidden="true">{getInitials(profile?.full_name, user?.email)}</span>}
        <span className="user-menu-name">{displayName}</span>
        <span aria-hidden="true">⌄</span>
      </summary>
      <div className="user-menu-popover">
        <p><strong>{profile?.full_name || 'Viajero'}</strong><small>{user?.email}</small></p>
        <a href="/favoritos" id="favorites-route-link" aria-label="Abrir mis destinos favoritos">Mis favoritos</a>
        <a href="/mis-viajes" id="trips-route-link" aria-label="Abrir mis itinerarios">Mis viajes</a>
        <a href="/cuenta" id="account-route-link" aria-label="Abrir mi cuenta">Mi cuenta</a>
        <button type="button" onClick={handleSignOut} disabled={submitting} id="sign-out-button" aria-label="Cerrar sesión">
          {submitting ? 'Cerrando…' : 'Cerrar sesión'}
        </button>
        {error && <span className="menu-error" role="alert">{error}</span>}
      </div>
    </details>
  )
}
