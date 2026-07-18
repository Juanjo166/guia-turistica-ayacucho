// @vitest-environment jsdom
import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import SearchBar from '../../src/components/SearchBar.jsx'
import SortDropdown from '../../src/components/SortDropdown.jsx'
import CategoryFilter from '../../src/components/CategoryFilter.jsx'
import DestinationGrid from '../../src/components/DestinationGrid.jsx'

describe('RQ-CAL-02 RQ-CAL-05 catálogo mediante componentes accesibles', () => {
  test('busca, limpia y ordena usando controles etiquetados', async () => {
    const user = userEvent.setup()
    const searchChange = vi.fn()
    const sortChange = vi.fn()
    const { rerender } = render(<><SearchBar value="" onChange={searchChange} /><SortDropdown value="rating" onChange={sortChange} /></>)
    await user.type(screen.getByRole('searchbox', { name: /buscar destinos/i }), 'Wari')
    expect(searchChange).toHaveBeenCalled()
    rerender(<><SearchBar value="Wari" onChange={searchChange} /><SortDropdown value="rating" onChange={sortChange} /></>)
    await user.click(screen.getByRole('button', { name: /limpiar/i }))
    expect(searchChange).toHaveBeenLastCalledWith('')
    await user.selectOptions(screen.getByRole('combobox', { name: /ordenar destinos/i }), 'name')
    expect(sortChange).toHaveBeenLastCalledWith('name')
  })

  test('filtra por categoría y expone estados de carga y vacío', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<CategoryFilter selectedCategory="Todos" onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: /filtrar por naturaleza/i }))
    expect(onChange).toHaveBeenCalledWith('Naturaleza & Aventura')
    const { rerender } = render(<DestinationGrid destinations={[]} loading />)
    expect(screen.getByLabelText(/cargando destinos/i)).toHaveAttribute('aria-busy', 'true')
    rerender(<DestinationGrid destinations={[]} loading={false} />)
    expect(screen.getByRole('status')).toHaveTextContent(/no se encontraron destinos/i)
  })
})
