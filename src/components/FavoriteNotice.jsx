import useFavorites from '../hooks/useFavorites.js'

export default function FavoriteNotice() {
  const { notice, retryLastAction, clearNotice } = useFavorites()
  if (!notice) return null

  return (
    <div
      className={`favorite-notice ${notice.type}`}
      role={notice.type === 'error' ? 'alert' : 'status'}
      aria-live={notice.type === 'error' ? 'assertive' : 'polite'}
      id="favorite-operation-notice"
    >
      <span aria-hidden="true">{notice.type === 'error' ? '!' : '✓'}</span>
      <p>{notice.message}</p>
      {notice.retryable && (
        <button type="button" onClick={() => void retryLastAction().catch(() => undefined)}>
          Reintentar
        </button>
      )}
      <button className="favorite-notice-close" type="button" onClick={clearNotice} aria-label="Cerrar mensaje de favoritos">×</button>
    </div>
  )
}
