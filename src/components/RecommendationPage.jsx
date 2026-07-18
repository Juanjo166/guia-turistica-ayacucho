import { useCallback, useEffect, useRef, useState } from 'react'
import { generateRecommendations } from '../api/recommendationProvider.js'
import { fetchOwnRecommendationPreferences, saveOwnRecommendationPreferences } from '../api/recommendationPreferenceService.js'
import useAuth from '../hooks/useAuth.js'
import { translateRecommendationError } from '../utils/recommendationMessages.js'
import { EMPTY_RECOMMENDATION_PREFERENCES, PREFERENCE_LABELS, RECOMMENDATION_OPTIONS, getPreferenceLabel, validateRecommendationPreferences } from '../utils/recommendationPreferences.js'
import SafeImage from './SafeImage.jsx'

function PreferenceGroup({ field, legend, value, error, onChange, groupRef }) {
  return <fieldset ref={groupRef} className="recommendation-fieldset" tabIndex="-1" aria-invalid={Boolean(error)} aria-describedby={error ? `${field}-preference-error` : undefined}>
    <legend>{legend}</legend>
    <div className="recommendation-options">{RECOMMENDATION_OPTIONS[field].map((option) => {
      const id = `recommendation-${field}-${option.value}`
      return <label key={option.value} htmlFor={id}><input id={id} type="radio" name={field} value={option.value} checked={String(value) === String(option.value)} onChange={() => onChange(field, option.value)} /><span>{option.label}</span></label>
    })}</div>
    {error && <span className="recommendation-field-error" id={`${field}-preference-error`} role="alert">{error}</span>}
  </fieldset>
}

function PreferenceSummary({ preferences }) {
  return <dl className="recommendation-summary" aria-label="Preferencias usadas para estas recomendaciones">{Object.keys(RECOMMENDATION_OPTIONS).map((field) => <div key={field}><dt>{PREFERENCE_LABELS[field]}</dt><dd>{getPreferenceLabel(field, preferences[field])}</dd></div>)}</dl>
}

function RecommendationCard({ recommendation, onSelect, onAddToTrip }) {
  const { destination, reasons } = recommendation
  return <li className="recommendation-card">
    <SafeImage src={destination.image_url} alt={destination.image_alt ?? `Vista de ${destination.name}`} width="720" height="480" loading="lazy" />
    <div className="recommendation-card-content"><p className="eyebrow">{destination.category}</p><h3>{destination.name}</h3><p className="recommendation-why-title">Por qué puede gustarte</p>
      <ul className="recommendation-reasons">{reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
      <div className="recommendation-card-actions"><button type="button" className="secondary-button" onClick={(event) => onSelect(destination, event.currentTarget)}>Ver detalles</button><button type="button" className="primary-button" onClick={(event) => onAddToTrip(destination, event.currentTarget)}>Agregar al viaje</button></div>
    </div>
  </li>
}

export default function RecommendationPage({ destinations, destinationsLoading, destinationsError, onSelect, onAddToTrip, onRequestLogin }) {
  const { user } = useAuth()
  const [preferences, setPreferences] = useState({ ...EMPTY_RECOMMENDATION_PREFERENCES })
  const [errors, setErrors] = useState({})
  const [savePreferences, setSavePreferences] = useState(false)
  const [preferenceState, setPreferenceState] = useState('idle')
  const [preferenceMessage, setPreferenceMessage] = useState('')
  const [generationState, setGenerationState] = useState('idle')
  const [generationError, setGenerationError] = useState('')
  const [results, setResults] = useState([])
  const [generatedPreferences, setGeneratedPreferences] = useState(null)
  const [stale, setStale] = useState(false)
  const fieldRefs = useRef({})
  const generationRequest = useRef(0)
  const preferenceRequest = useRef(0)
  const generationController = useRef(null)
  const interacted = useRef(false)
  const activeUser = useRef(null)

  const loadSavedPreferences = useCallback(async (userId) => {
    const request = ++preferenceRequest.current
    setPreferenceState('loading'); setPreferenceMessage('')
    try {
      const saved = await fetchOwnRecommendationPreferences(userId)
      if (request !== preferenceRequest.current || activeUser.current !== userId) return
      if (saved && !interacted.current) setPreferences(saved)
      setPreferenceState('idle')
    } catch (error) {
      if (request !== preferenceRequest.current || activeUser.current !== userId) return
      setPreferenceState('error'); setPreferenceMessage(translateRecommendationError(error))
    }
  }, [])

  useEffect(() => {
    const previousUser = activeUser.current
    const nextUser = user?.id ?? null
    activeUser.current = nextUser
    preferenceRequest.current += 1
    if (!nextUser) {
      setSavePreferences(false)
      if (previousUser) { interacted.current = false; setPreferences({ ...EMPTY_RECOMMENDATION_PREFERENCES }); setResults([]); setGeneratedPreferences(null); setStale(false); setGenerationState('idle') }
      setPreferenceState('idle'); setPreferenceMessage(''); return
    }
    if (previousUser && previousUser !== nextUser) { interacted.current = false; setPreferences({ ...EMPTY_RECOMMENDATION_PREFERENCES }); setResults([]); setGeneratedPreferences(null); setStale(false); setGenerationState('idle') }
    loadSavedPreferences(nextUser)
  }, [user?.id, loadSavedPreferences])

  useEffect(() => () => { generationRequest.current += 1; preferenceRequest.current += 1; generationController.current?.abort() }, [])

  const changePreference = (field, value) => {
    interacted.current = true
    setPreferences((current) => ({ ...current, [field]: field === 'days' ? Number(value) : value }))
    setErrors((current) => ({ ...current, [field]: '' })); setGenerationError('')
    if (generatedPreferences) setStale(true)
  }

  const changeConsent = (event) => {
    const checked = event.target.checked
    setSavePreferences(checked); setPreferenceMessage('')
    if (checked && !user) { setPreferenceState('auth-required'); setPreferenceMessage('Inicia sesión para guardar estas preferencias. Tus respuestas permanecerán aquí.'); onRequestLogin('sign-in', event.currentTarget) } else setPreferenceState('idle')
  }

  const submit = async (event) => {
    event.preventDefault()
    if (generationState === 'generating') return
    const validation = validateRecommendationPreferences(preferences)
    setErrors(validation.errors)
    if (!validation.valid) { setGenerationState('error'); setGenerationError('Completa las preferencias indicadas.'); const firstInvalid = Object.keys(RECOMMENDATION_OPTIONS).find((field) => validation.errors[field]); fieldRefs.current[firstInvalid]?.focus(); return }
    if (destinationsLoading) { setGenerationState('error'); setGenerationError('Espera mientras cargamos los destinos.'); return }
    if (destinationsError || destinations.length === 0) { setGenerationState('error'); setGenerationError('No pudimos cargar el catálogo. Recarga la página para intentarlo nuevamente.'); return }

    generationController.current?.abort()
    const controller = new AbortController(); generationController.current = controller
    const request = ++generationRequest.current
    setGenerationState('generating'); setGenerationError(''); setPreferenceMessage('')
    try {
      const output = await generateRecommendations({ preferences: validation.values, destinations, signal: controller.signal })
      if (request !== generationRequest.current) return
      setResults(output.recommendations); setGeneratedPreferences(validation.values); setStale(false); setGenerationState(output.recommendations.length ? 'results' : 'empty')
      if (savePreferences) {
        if (!user) { setPreferenceState('auth-required'); setPreferenceMessage('Las recomendaciones están listas. Inicia sesión para guardar tus preferencias.') }
        else {
          const savingFor = user.id; setPreferenceState('saving'); setPreferenceMessage('Guardando preferencias…')
          try { await saveOwnRecommendationPreferences(savingFor, validation.values); if (activeUser.current === savingFor) { setPreferenceState('saved'); setPreferenceMessage('Preferencias guardadas correctamente.') } }
          catch (error) { if (activeUser.current === savingFor) { setPreferenceState('error'); setPreferenceMessage(translateRecommendationError(error)) } }
        }
      }
    } catch (error) {
      if (request !== generationRequest.current || error?.code === 'RECOMMENDATION_ABORTED') return
      setGenerationState('error'); setGenerationError(translateRecommendationError(error))
    }
  }

  return <main className="recommendation-page" id="recommendation-route">
    <section className="recommendation-hero" aria-labelledby="recommendation-title"><div className="container"><p className="eyebrow">Tu viaje, a tu manera</p><h1 id="recommendation-title">Encuentra tu próxima experiencia</h1><p>Cuéntanos cómo te gusta viajar y te mostraremos opciones de Ayacucho que encajan contigo.</p><small>Recomendaciones orientativas generadas localmente mediante reglas transparentes; no enviamos tus respuestas a una IA externa.</small></div></section>
    <div className="container recommendation-layout">
      <section className="recommendation-form-card" aria-labelledby="preference-form-title"><div className="recommendation-section-heading"><p className="eyebrow">Cinco decisiones rápidas</p><h2 id="preference-form-title">Tus preferencias</h2></div>
        {preferenceState === 'loading' && <p className="recommendation-inline-status" role="status">Cargando tus preferencias guardadas…</p>}
        <form onSubmit={submit} noValidate>
          <PreferenceGroup field="tourismType" legend="¿Qué tipo de turismo prefieres?" value={preferences.tourismType} error={errors.tourismType} onChange={changePreference} groupRef={(element) => { fieldRefs.current.tourismType = element }} />
          <PreferenceGroup field="days" legend="¿Cuántos días tienes?" value={preferences.days} error={errors.days} onChange={changePreference} groupRef={(element) => { fieldRefs.current.days = element }} />
          <PreferenceGroup field="budget" legend="¿Cuál es tu presupuesto?" value={preferences.budget} error={errors.budget} onChange={changePreference} groupRef={(element) => { fieldRefs.current.budget = element }} />
          <PreferenceGroup field="activityLevel" legend="¿Qué nivel de actividad buscas?" value={preferences.activityLevel} error={errors.activityLevel} onChange={changePreference} groupRef={(element) => { fieldRefs.current.activityLevel = element }} />
          <PreferenceGroup field="travelParty" legend="¿Con quién viajas?" value={preferences.travelParty} error={errors.travelParty} onChange={changePreference} groupRef={(element) => { fieldRefs.current.travelParty = element }} />
          <label className="recommendation-consent"><input type="checkbox" checked={savePreferences} onChange={changeConsent} /><span><strong>Guardar mis preferencias</strong><small>{user ? 'Se guardarán de forma privada en tu cuenta.' : 'Requiere iniciar sesión; generar recomendaciones no lo requiere.'}</small></span></label>
          <button className="primary-button recommendation-submit" type="submit" disabled={generationState === 'generating' || destinationsLoading}>{generationState === 'generating' ? 'Buscando coincidencias…' : 'Generar recomendaciones'}</button>
        </form>
        {generationError && <div className="recommendation-alert" role="alert"><p>{generationError}</p>{destinationsError && <button type="button" className="secondary-button" onClick={() => window.location.reload()}>Reintentar</button>}</div>}
        {preferenceMessage && <p className={`recommendation-save-message ${preferenceState === 'error' ? 'error' : ''}`} role={preferenceState === 'error' ? 'alert' : 'status'} aria-live="polite">{preferenceState === 'saving' ? 'Guardando preferencias…' : preferenceMessage}</p>}
      </section>
      <section className="recommendation-results" aria-labelledby="recommendation-results-title" aria-live="polite" aria-busy={generationState === 'generating'}><div className="recommendation-results-heading"><div><p className="eyebrow">Selección personalizada</p><h2 id="recommendation-results-title">Recomendaciones</h2></div>{results.length > 0 && <span>{results.length} destinos</span>}</div>
        {generationState === 'idle' && <div className="recommendation-placeholder"><span aria-hidden="true">✦</span><h3>Tu selección aparecerá aquí</h3><p>Completa las cinco preferencias y genera una lista pensada para tu viaje.</p></div>}
        {generationState === 'generating' && <div className="recommendation-placeholder" role="status"><span aria-hidden="true">◌</span><h3>Combinando tus preferencias</h3><p>Estamos comparándolas con los destinos disponibles.</p></div>}
        {generationState === 'empty' && <div className="recommendation-placeholder"><span aria-hidden="true">◇</span><h3>No encontramos coincidencias</h3><p>Prueba cambiando el presupuesto o nivel de actividad.</p></div>}
        {generationState === 'error' && !results.length && <div className="recommendation-placeholder error"><span aria-hidden="true">!</span><h3>No pudimos generar la lista</h3><p>Revisa el formulario e inténtalo nuevamente.</p></div>}
        {results.length > 0 && <>{stale && <div className="recommendation-stale" role="status"><p>Estas recomendaciones corresponden a tus respuestas anteriores.</p><button type="button" className="secondary-button" onClick={submit}>Actualizar resultados</button></div>}{generatedPreferences && <PreferenceSummary preferences={generatedPreferences} />}<ol className={`recommendation-list ${stale ? 'is-stale' : ''}`}>{results.map((recommendation) => <RecommendationCard key={recommendation.destinationId} recommendation={recommendation} onSelect={onSelect} onAddToTrip={onAddToTrip} />)}</ol></>}
      </section>
    </div>
  </main>
}
