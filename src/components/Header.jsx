import useAuth from '../hooks/useAuth.js'
import UserMenu from './auth/UserMenu.jsx'

export default function Header({ onOpenAuth }) {
  const { user, loading } = useAuth()

  return (
    <header className="site-header glass-panel" id="site-header">
      <div className="container header-inner">
        <a className="brand" href="/#inicio" aria-label="Ir al inicio" id="home-brand-link">
          <span className="brand-mark" aria-hidden="true">A</span>
          <span>Alma Ayacuchana</span>
        </a>
        <div className="header-actions">
          <nav aria-label="Navegación principal">
            <a href="/#destinos" aria-label="Ir al catálogo de destinos" id="nav-destinations-link">Destinos</a>
            <a href="/chat" aria-label="Abrir el chat turístico con inteligencia artificial" id="nav-chat-link">Chat IA</a>
            <a href="/recomendador" aria-label="Abrir recomendador de viajes" id="nav-recommendation-link">Recomendador</a>
            <a href="/#inicio" aria-label="Ir a la inspiración de Ayacucho" id="nav-inspiration-link">Inspiración</a>
          </nav>
          {loading
            ? <span className="auth-loading" role="status">Verificando…</span>
            : user
              ? <UserMenu />
              : <button className="header-auth-button" type="button" onClick={(event) => onOpenAuth('sign-in', event.currentTarget)} id="header-login-button" aria-label="Iniciar sesión">Iniciar sesión</button>}
        </div>
      </div>
    </header>
  )
}
