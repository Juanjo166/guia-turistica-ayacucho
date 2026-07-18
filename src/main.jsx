import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AuthProvider from './context/AuthContext.jsx'
import FavoritesProvider from './context/FavoritesContext.jsx'
import TripsProvider from './context/TripsContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <FavoritesProvider>
        <TripsProvider>
          <App />
        </TripsProvider>
      </FavoritesProvider>
    </AuthProvider>
  </StrictMode>,
)
