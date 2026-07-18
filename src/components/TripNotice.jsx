import useTrips from '../hooks/useTrips.js'
export default function TripNotice() {
  const { notice, clearNotice } = useTrips()
  if (!notice) return null
  return (
    <div className={`trip-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span>{notice.message}</span>
      <button type="button" onClick={clearNotice} aria-label="Cerrar mensaje del planificador">×</button>
    </div>
  )
}
