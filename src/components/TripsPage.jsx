import { useCallback, useEffect, useRef, useState } from 'react'
import { deleteTripPlan, getTripPlan, removeTripPlanItem, reorderTripPlanItems, updateTripPlan } from '../api/tripService.js'
import useAuth from '../hooks/useAuth.js'
import useTrips from '../hooks/useTrips.js'
import { translateTripError } from '../utils/tripMessages.js'
import { moveTripItem } from '../utils/tripState.js'
import SafeImage from './SafeImage.jsx'
import RequireAuth from './auth/RequireAuth.jsx'

function TripForm({ initial = { name: '', days: 1 }, submitting, onSubmit, submitLabel }) {
  const [name, setName] = useState(initial.name)
  const [days, setDays] = useState(initial.days)
  useEffect(() => { setName(initial.name); setDays(initial.days) }, [initial.name, initial.days])
  return <form className="trip-form trip-metadata-form" onSubmit={(event) => { event.preventDefault(); onSubmit({ name, days: Number(days) }) }}><label>Nombre del viaje<input value={name} required maxLength="100" onChange={(event) => setName(event.target.value)} /></label><label>Duración<select value={days} onChange={(event) => setDays(Number(event.target.value))}>{[1, 2, 3].map((value) => <option key={value} value={value}>{value} {value === 1 ? 'día' : 'días'}</option>)}</select></label><button className="primary-button" disabled={submitting} type="submit">{submitting ? 'Guardando…' : submitLabel}</button></form>
}

function TripsList() {
  const { plans, loading, error, pending, createPlan, refreshPlans } = useTrips()
  const [creating, setCreating] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const { user } = useAuth()
  const removePlan = async (id) => { await deleteTripPlan({ userId: user.id, planId: id }); setConfirmId(null); await refreshPlans() }
  if (loading) return <div className="trips-state" role="status">Cargando tus viajes…</div>
  if (error) return <div className="trips-state" role="alert"><h2>No pudimos cargar tus viajes</h2><p>{translateTripError(error)}</p><button className="primary-button" onClick={() => void refreshPlans()}>Reintentar</button></div>
  return <section aria-labelledby="trips-title"><div className="trips-heading"><div><p className="eyebrow">Tus rutas personales</p><h1 id="trips-title">Mis viajes</h1><p>Crea itinerarios de hasta tres días y organiza cada parada.</p></div><button className="primary-button" type="button" onClick={() => setCreating((value) => !value)}>{creating ? 'Cancelar' : 'Crear itinerario'}</button></div>{creating && <div className="new-trip-card"><TripForm submitting={pending} submitLabel="Crear viaje" onSubmit={async (input) => { const plan = await createPlan(input); window.location.assign(`/mis-viajes?plan=${plan.id}`) }} /></div>}{!plans.length ? <div className="trips-state"><span aria-hidden="true">◇</span><h2>Aún no tienes itinerarios</h2><p>Crea tu primer viaje o agrega un destino desde el catálogo.</p><button className="primary-button" type="button" onClick={() => setCreating(true)}>Crear mi primer viaje</button><a href="/#destinos">Explorar destinos</a></div> : <div className="trip-cards">{plans.map((plan) => <article className="trip-summary" key={plan.id}><p className="eyebrow">{plan.days} {plan.days === 1 ? 'día' : 'días'}</p><h2>{plan.name}</h2><p>{plan.items.length} {plan.items.length === 1 ? 'destino' : 'destinos'}</p><div><a className="primary-button" href={`/mis-viajes?plan=${plan.id}`}>Abrir y editar</a><button className="danger-button" type="button" onClick={() => setConfirmId(plan.id)}>Eliminar</button></div>{confirmId === plan.id && <div className="trip-delete-confirmation" role="alertdialog" aria-label={`Eliminar ${plan.name}`}><p>¿Eliminar este itinerario y todas sus paradas?</p><button type="button" onClick={() => setConfirmId(null)}>Cancelar</button><button className="danger-button" type="button" onClick={() => void removePlan(plan.id)}>Sí, eliminar</button></div>}</article>)}</div>}</section>
}

function TripUnsavedGuard({ children }) {
  const [dirty, setDirty] = useState(false)
  useEffect(() => {
    const trackChange = (event) => {
      if (event.target.closest?.('.trip-metadata-form')) setDirty(true)
    }
    const markSaved = () => setDirty(false)
    const warnBeforeLeaving = (event) => {
      if (dirty) event.preventDefault()
    }
    document.addEventListener('input', trackChange)
    document.addEventListener('change', trackChange)
    window.addEventListener('trip-plan-saved', markSaved)
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => {
      document.removeEventListener('input', trackChange)
      document.removeEventListener('change', trackChange)
      window.removeEventListener('trip-plan-saved', markSaved)
      window.removeEventListener('beforeunload', warnBeforeLeaving)
    }
  }, [dirty])
  return <>{dirty && <p className="trip-unsaved-notice" role="status">Tienes cambios sin guardar.</p>}{children}</>
}

function TripEditor({ planId }) {
  const { user } = useAuth()
  const { refreshPlans } = useTrips()
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const dragId = useRef(null)
  const load = useCallback(async () => { setLoading(true); setError(''); try { setPlan(await getTripPlan(user.id, planId)) } catch (caught) { setError(translateTripError(caught)) } finally { setLoading(false) } }, [user.id, planId])
  useEffect(() => { void load() }, [load])
  const run = async (action) => { if (pending) return; setPending(true); setError(''); try { await action(); await load(); await refreshPlans(); window.dispatchEvent(new Event('trip-plan-saved')) } catch (caught) { setError(translateTripError(caught)) } finally { setPending(false) } }
  const move = (itemId, dayNumber, targetIndex) => run(() => reorderTripPlanItems({ userId: user.id, planId, items: moveTripItem(plan.items, plan.days, itemId, dayNumber, targetIndex) }))
  if (loading) return <div className="trips-state" role="status">Cargando itinerario…</div>
  if (!plan) return <div className="trips-state" role="alert"><h1>No pudimos abrir el itinerario</h1><p>{error}</p><button className="primary-button" onClick={() => void load()}>Reintentar</button></div>
  return <section className="trip-editor" aria-labelledby="trip-editor-title"><a href="/mis-viajes">← Volver a Mis viajes</a><div className="trips-heading"><div><p className="eyebrow">Editor de itinerario</p><h1 id="trip-editor-title">{plan.name}</h1></div><span className="result-count" role="status">{pending ? 'Guardando…' : 'Cambios guardados'}</span></div>{error && <p className="trip-editor-error" role="alert">{error}</p>}<TripForm initial={plan} submitting={pending} submitLabel="Guardar datos" onSubmit={(input) => run(() => updateTripPlan({ userId: user.id, planId, ...input }))} /><div className="trip-days">{Array.from({ length: plan.days }, (_, dayIndex) => { const day = dayIndex + 1; const items = plan.items.filter((item) => item.day_number === day).sort((a, b) => a.position - b.position); return <section className="trip-day" key={day} aria-labelledby={`trip-day-${day}`} onDragOver={(event) => event.preventDefault()} onDrop={() => dragId.current && void move(dragId.current, day, items.length)}><header><div><p className="eyebrow">Jornada {day}</p><h2 id={`trip-day-${day}`}>Día {day}</h2></div><span>{items.length} paradas</span></header>{!items.length && <p className="trip-day-empty">Agrega destinos desde el catálogo o mueve uno a este día.</p>}<ol>{items.map((item, index) => { const destination = item.destination; return <li className="trip-item" key={item.id} draggable onDragStart={() => { dragId.current = item.id }} onDragEnd={() => { dragId.current = null }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.stopPropagation(); if (dragId.current) void move(dragId.current, day, index) }}><span className="trip-position" aria-label={`Posición ${index + 1}`}>{index + 1}</span>{destination?.image_url && <SafeImage src={destination.image_url} alt="" width="160" height="100" />}<div className="trip-item-copy"><strong>{destination?.name ?? item.destination_id}</strong><small>{destination?.location ?? 'Destino del catálogo'}</small></div><div className="trip-item-controls"><button type="button" disabled={pending || index === 0} onClick={() => void move(item.id, day, index - 1)} aria-label={`Mover ${destination?.name ?? 'destino'} arriba`}>↑</button><button type="button" disabled={pending || index === items.length - 1} onClick={() => void move(item.id, day, index + 1)} aria-label={`Mover ${destination?.name ?? 'destino'} abajo`}>↓</button><label><span className="sr-only">Mover a otro día</span><select value={day} disabled={pending} onChange={(event) => void move(item.id, Number(event.target.value), 999)}>{Array.from({ length: plan.days }, (_, option) => <option key={option + 1} value={option + 1}>Día {option + 1}</option>)}</select></label><button className="danger-button" type="button" disabled={pending} onClick={() => run(() => removeTripPlanItem({ userId: user.id, planId, itemId: item.id }))}>Quitar</button></div></li> })}</ol></section> })}</div><p className="trip-drag-hint">Puedes arrastrar las paradas o usar los botones para cambiar su orden.</p></section>
}

function TripsContent() { const planId = new URLSearchParams(window.location.search).get('plan'); return planId ? <TripUnsavedGuard><TripEditor planId={planId} /></TripUnsavedGuard> : <TripsList /> }
export default function TripsPage({ onRequestLogin }) { return <main className="trips-page" id="trips-private-route"><div className="container"><RequireAuth onRequestLogin={onRequestLogin}><TripsContent /></RequireAuth></div></main> }
