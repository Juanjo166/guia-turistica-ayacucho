import { useEffect, useMemo, useRef, useState } from 'react'
import useTrips from '../hooks/useTrips.js'

export default function AddToTripDialog({ destination, onClose, returnFocusRef }) {
  const { plans, loading, pending, createPlan, addDestination } = useTrips()
  const [planId, setPlanId] = useState('')
  const [dayNumber, setDayNumber] = useState(1)
  const [newName, setNewName] = useState('Mi viaje por Ayacucho')
  const [newDays, setNewDays] = useState(1)
  const [error, setError] = useState('')
  const closeRef = useRef(null)
  const selectedPlan = useMemo(() => plans.find((plan) => plan.id === planId), [plans, planId])

  useEffect(() => {
    if (!destination) return undefined
    setPlanId(plans[0]?.id ?? ''); setDayNumber(1); setError(''); closeRef.current?.focus()
    document.body.classList.add('modal-open')
    const keydown = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', keydown)
    return () => { document.body.classList.remove('modal-open'); window.removeEventListener('keydown', keydown) }
  }, [destination, plans, onClose])

  if (!destination) return null
  const handleSubmit = async (event) => {
    event.preventDefault(); setError('')
    try {
      let targetId = planId
      let targetDays = selectedPlan?.days
      if (!targetId) { const created = await createPlan({ name: newName, days: newDays }); targetId = created.id; targetDays = created.days }
      const validDay = Math.min(Number(dayNumber), Number(targetDays))
      await addDestination({ planId: targetId, destination, dayNumber: validDay })
      onClose(); window.requestAnimationFrame(() => returnFocusRef.current?.focus())
    } catch (caught) { setError(caught?.code === 'TRIP_DESTINATION_DUPLICATE' ? 'Este destino ya está en el itinerario.' : 'No pudimos agregar el destino. Revisa los datos e inténtalo nuevamente.') }
  }

  return (
    <div className="trip-dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="trip-dialog" role="dialog" aria-modal="true" aria-labelledby="add-trip-title">
        <button ref={closeRef} className="modal-close" type="button" onClick={onClose} aria-label="Cerrar planificador">×</button>
        <p className="eyebrow">Organiza tu visita</p>
        <h2 id="add-trip-title">Agregar {destination.name}</h2>
        {loading ? <p role="status">Cargando tus itinerarios…</p> : (
          <form onSubmit={handleSubmit} className="trip-form">
            {plans.length > 0 && <label>Itinerario<select value={planId} onChange={(event) => { setPlanId(event.target.value); setDayNumber(1) }}><option value="">Crear uno nuevo</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>}
            {!planId && <><label>Nombre<input value={newName} maxLength="100" required onChange={(event) => setNewName(event.target.value)} /></label><label>Duración<select value={newDays} onChange={(event) => setNewDays(Number(event.target.value))}>{[1, 2, 3].map((day) => <option key={day} value={day}>{day} {day === 1 ? 'día' : 'días'}</option>)}</select></label></>}
            {(planId || !plans.length) && <label>Día<select value={dayNumber} onChange={(event) => setDayNumber(Number(event.target.value))}>{Array.from({ length: selectedPlan?.days ?? newDays }, (_, index) => <option key={index + 1} value={index + 1}>Día {index + 1}</option>)}</select></label>}
            {error && <p className="trip-form-error" role="alert">{error}</p>}
            <button className="primary-button" type="submit" disabled={pending}>{pending ? 'Guardando…' : 'Agregar al viaje'}</button>
          </form>
        )}
      </section>
    </div>
  )
}
