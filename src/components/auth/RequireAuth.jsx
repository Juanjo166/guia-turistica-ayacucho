import useAuth from '../../hooks/useAuth.js'
import { getPrivateAccessState } from '../../context/authState.js'

export default function RequireAuth({ children, onRequestLogin }) {
  const { user, loading } = useAuth()
  const accessState = getPrivateAccessState({ loading, user })

  if (accessState === 'loading') {
    return <div className="auth-route-state" role="status" aria-live="polite" id="private-route-loading">Verificando tu sesión…</div>
  }

  if (accessState === 'restricted') {
    return (
      <div className="auth-route-state restricted" id="private-route-restricted">
        <span aria-hidden="true">◈</span>
        <p className="eyebrow">Acceso privado</p>
        <h1>Inicia sesión para continuar</h1>
        <p>Esta sección contiene información asociada a tu cuenta.</p>
        <button className="primary-button" type="button" onClick={(event) => onRequestLogin('sign-in', event.currentTarget)} id="private-route-login" aria-label="Iniciar sesión para acceder a mi cuenta">Iniciar sesión</button>
        <a href="/" id="private-route-home" aria-label="Volver al catálogo">Volver al catálogo</a>
      </div>
    )
  }

  return children
}
