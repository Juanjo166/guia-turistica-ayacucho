import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { backupOwnAvatar, fetchAccountSummary, removeOwnAvatar, restoreOwnAvatar, updateOwnProfile, uploadOwnAvatar } from '../../api/accountService.js'
import useAuth from '../../hooks/useAuth.js'
import { translateAccountError } from '../../utils/accountMessages.js'
import { validateAvatarFile, validateFullName } from '../../utils/accountValidation.js'
import RequireAuth from './RequireAuth.jsx'

const EMPTY_ACTIVITY = { counts: { favorites: 0, reviews: 0, trips: 0 }, recentReviews: [] }

function initials(name, email) {
  return (name || email || 'Usuario').split(/[\s@]+/u).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')
}

function formatDate(value) {
  if (!value) return 'No disponible'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'No disponible' : new Intl.DateTimeFormat('es-PE', { dateStyle: 'long' }).format(date)
}

function AccountAvatar({ source, name, email, className = '' }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [source])

  if (!source || failed) {
    return <span className={`account-avatar-fallback ${className}`} role="img" aria-label={`Avatar de ${name || email || 'usuario'}`}>{initials(name, email)}</span>
  }
  return <img className={className} src={source} alt={`Avatar de ${name || email || 'usuario'}`} onError={() => setFailed(true)} />
}

function ActivityCard({ count, label, href, action }) {
  return (
    <a className="account-stat-card" href={href} aria-label={`${label}: ${count}. ${action}`}>
      <strong>{count}</strong><span>{label}</span><small>{action} →</small>
    </a>
  )
}

function AccountPanel() {
  const { user, profile, setConfirmedProfile } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [avatarFile, setAvatarFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [fieldErrors, setFieldErrors] = useState({ name: '', avatar: '' })
  const [saving, setSaving] = useState(false)
  const [saveStage, setSaveStage] = useState('')
  const [notice, setNotice] = useState({ type: '', message: '' })
  const [activity, setActivity] = useState(EMPTY_ACTIVITY)
  const [activityState, setActivityState] = useState('loading')
  const [activityError, setActivityError] = useState('')
  const requestId = useRef(0)

  useEffect(() => setFullName(profile?.full_name ?? ''), [profile?.full_name, user?.id])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const loadActivity = useCallback(async () => {
    const ownRequest = ++requestId.current
    setActivityState('loading')
    setActivityError('')
    try {
      const nextActivity = await fetchAccountSummary(user.id)
      if (ownRequest !== requestId.current) return
      setActivity(nextActivity)
      setActivityState('ready')
    } catch (error) {
      if (ownRequest !== requestId.current) return
      setActivity(EMPTY_ACTIVITY)
      setActivityError(translateAccountError(error))
      setActivityState('error')
    }
  }, [user.id])

  useEffect(() => {
    loadActivity()
    return () => { requestId.current += 1 }
  }, [loadActivity])

  const selectedAvatar = previewUrl || profile?.avatar_url || ''
  const normalizedCurrentName = validateFullName(fullName).value
  const dirty = Boolean(avatarFile) || normalizedCurrentName !== (profile?.full_name ?? '')
  const displayName = profile?.full_name || user.email || 'Usuario'
  const registrationDate = user.created_at || profile?.created_at

  const onAvatarChange = (event) => {
    const file = event.target.files?.[0] ?? null
    const validation = validateAvatarFile(file)
    setNotice({ type: '', message: '' })
    setFieldErrors((current) => ({ ...current, avatar: validation.error }))
    setAvatarFile(validation.valid ? file : null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(validation.valid && file ? URL.createObjectURL(file) : '')
    if (!validation.valid) event.target.value = ''
  }

  const cancelChanges = () => {
    setFullName(profile?.full_name ?? '')
    setAvatarFile(null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl('')
    setFieldErrors({ name: '', avatar: '' })
    setNotice({ type: '', message: '' })
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (saving) return
    const nameValidation = validateFullName(fullName)
    const avatarValidation = validateAvatarFile(avatarFile)
    setFieldErrors({ name: nameValidation.error, avatar: avatarValidation.error })
    setNotice({ type: '', message: '' })
    if (!nameValidation.valid || !avatarValidation.valid) return

    setSaving(true)
    let uploaded = null
    let avatarBackup = null
    try {
      let avatarUrl = profile?.avatar_url ?? null
      if (avatarFile) {
        if (profile?.avatar_url) {
          setSaveStage('Preparando avatar…')
          avatarBackup = await backupOwnAvatar(user.id, profile.avatar_url)
        }
        setSaveStage('Subiendo avatar…')
        uploaded = await uploadOwnAvatar(user.id, avatarFile)
        avatarUrl = uploaded.publicUrl
      }
      setSaveStage('Guardando perfil…')
      const confirmedProfile = await updateOwnProfile(user.id, { fullName: nameValidation.value, avatarUrl })
      setConfirmedProfile(confirmedProfile)
      setFullName(confirmedProfile.full_name ?? '')
      setAvatarFile(null)
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl('')
      setNotice({ type: 'success', message: 'Tu perfil se actualizó correctamente.' })
    } catch (error) {
      if (uploaded) {
        try {
          if (avatarBackup?.path === uploaded.path) await restoreOwnAvatar(user.id, avatarBackup)
          else await removeOwnAvatar(user.id, uploaded.path)
        } catch { /* El perfil confirmado sigue siendo la fuente de verdad. */ }
      }
      setNotice({ type: 'error', message: translateAccountError(error) })
    } finally {
      setSaving(false)
      setSaveStage('')
    }
  }

  const recentReviews = useMemo(() => activity.recentReviews ?? [], [activity.recentReviews])

  return (
    <div className="account-dashboard" id="private-account-summary">
      <header className="account-hero" aria-labelledby="account-title">
        <AccountAvatar source={profile?.avatar_url} name={displayName} email={user.email} className="account-hero-avatar" />
        <div>
          <p className="eyebrow">Espacio personal</p>
          <h1 id="account-title">Hola, {displayName}</h1>
          <p>Administra tu perfil y revisa tu actividad en Ayacucho.</p>
          <dl className="account-identity">
            <div><dt>Correo</dt><dd>{user.email || 'No disponible'}</dd></div>
            <div><dt>Miembro desde</dt><dd>{formatDate(registrationDate)}</dd></div>
          </dl>
        </div>
      </header>

      <div className="account-layout">
        <section className="account-section account-profile-section" aria-labelledby="profile-title">
          <div className="account-section-heading"><div><p className="eyebrow">Tu identidad</p><h2 id="profile-title">Editar perfil</h2></div>{dirty && <span className="account-unsaved">Cambios sin guardar</span>}</div>
          <form className="account-profile-form" onSubmit={onSubmit} noValidate>
            <div className="account-avatar-editor">
              <AccountAvatar source={selectedAvatar} name={fullName || displayName} email={user.email} className="account-avatar-preview" />
              <div>
                <label className="account-file-label" htmlFor="account-avatar">Elegir avatar</label>
                <input id="account-avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={onAvatarChange} disabled={saving} aria-describedby="account-avatar-help account-avatar-error" aria-invalid={Boolean(fieldErrors.avatar)} />
                <small id="account-avatar-help">JPEG, PNG o WebP. Máximo 2 MiB.</small>
                {avatarFile && <small className="account-file-selected">Seleccionado: {avatarFile.name}</small>}
                {fieldErrors.avatar && <span id="account-avatar-error" className="account-field-error" role="alert">{fieldErrors.avatar}</span>}
              </div>
            </div>
            <div className="account-field">
              <label htmlFor="account-full-name">Nombre completo</label>
              <input id="account-full-name" value={fullName} onChange={(event) => { setFullName(event.target.value); setFieldErrors((current) => ({ ...current, name: '' })); setNotice({ type: '', message: '' }) }} disabled={saving} maxLength={80} autoComplete="name" aria-describedby="account-name-help account-name-error" aria-invalid={Boolean(fieldErrors.name)} />
              <small id="account-name-help">Entre 2 y 80 caracteres.</small>
              {fieldErrors.name && <span id="account-name-error" className="account-field-error" role="alert">{fieldErrors.name}</span>}
            </div>
            <div className="account-form-actions">
              <button className="primary-button" type="submit" disabled={saving || !dirty}>{saving ? saveStage : 'Guardar cambios'}</button>
              <button className="secondary-button" type="button" onClick={cancelChanges} disabled={saving || !dirty}>Cancelar</button>
            </div>
            {notice.message && <p className={`account-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'} aria-live="polite">{notice.message}</p>}
          </form>
        </section>

        <aside className="account-section account-shortcuts" aria-labelledby="shortcuts-title">
          <p className="eyebrow">Navegación</p><h2 id="shortcuts-title">Accesos rápidos</h2>
          <nav aria-label="Accesos rápidos de la cuenta">
            <a href="/favoritos"><strong>Favoritos</strong><span>Revisa tus destinos guardados</span></a>
            <a href="/mis-viajes"><strong>Mis viajes</strong><span>Continúa tus itinerarios</span></a>
            <a href="/cuenta#mis-resenas"><strong>Reseñas</strong><span>Consulta tus publicaciones</span></a>
          </nav>
        </aside>
      </div>

      <section className="account-section" aria-labelledby="activity-title">
        <div className="account-section-heading"><div><p className="eyebrow">Tu actividad</p><h2 id="activity-title">Resumen</h2></div>{activityState === 'loading' && <span role="status">Actualizando…</span>}</div>
        {activityState === 'error' ? <div className="account-inline-error" role="alert"><p>{activityError}</p><button type="button" className="secondary-button" onClick={loadActivity}>Reintentar</button></div> : (
          <div className={`account-stats ${activityState === 'loading' ? 'is-loading' : ''}`} aria-busy={activityState === 'loading'}>
            <ActivityCard count={activity.counts.favorites} label="destinos favoritos" href="/favoritos" action="Ver Favoritos" />
            <ActivityCard count={activity.counts.reviews} label="reseñas publicadas" href="/cuenta#mis-resenas" action="Ver Reseñas" />
            <ActivityCard count={activity.counts.trips} label="itinerarios creados" href="/mis-viajes" action="Ver Mis viajes" />
          </div>
        )}
      </section>

      <section className="account-section account-reviews" id="mis-resenas" aria-labelledby="own-reviews-title">
        <p className="eyebrow">Tus publicaciones</p><h2 id="own-reviews-title">Mis reseñas <span>({activity.counts.reviews})</span></h2>
        {activityState === 'loading' && <p role="status">Cargando tus reseñas…</p>}
        {activityState === 'error' && <div className="account-inline-error" role="alert"><p>{activityError}</p><button type="button" className="secondary-button" onClick={loadActivity}>Reintentar</button></div>}
        {activityState === 'ready' && recentReviews.length === 0 && <p className="account-empty">Aún no publicaste reseñas. Abre el detalle de un destino para compartir tu experiencia.</p>}
        {activityState === 'ready' && recentReviews.length > 0 && <ul>{recentReviews.map((review) => {
          const destination = review.destination
          const destinationName = destination?.name || 'Destino'
          return <li key={review.id}><div><strong>{destinationName}</strong><span aria-label={`${review.rating} de 5 estrellas`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><p>{review.comment}</p><a href={`/?destino=${encodeURIComponent(destination?.slug || review.destination_id)}#destinos`}>Ver destino →</a></li>
        })}</ul>}
      </section>
    </div>
  )
}

export default function AccountPage({ onRequestLogin }) {
  return <main className="account-page" id="account-private-route"><div className="container"><RequireAuth onRequestLogin={onRequestLogin}><AccountPanel /></RequireAuth></div></main>
}
