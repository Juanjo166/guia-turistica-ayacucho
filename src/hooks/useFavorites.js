import { useContext } from 'react'
import { FavoritesContext } from '../context/favoritesContext.js'

export default function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites debe utilizarse dentro de FavoritesProvider.')
  return context
}
