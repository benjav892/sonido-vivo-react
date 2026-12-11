import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BarraBusqueda from './BarraBusqueda'

describe('BarraBusqueda', () => {
  it('muestra el placeholder y el texto del botón', () => {
    render(<BarraBusqueda placeholder="Buscar producto" textoBoton="Buscar" valor="" onChange={vi.fn()} onBuscar={vi.fn()} />)

    expect(screen.getByPlaceholderText('Buscar producto')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument()
  })

  it('notifica cada cambio del texto y el clic en buscar', async () => {
    const onChange = vi.fn()
    const onBuscar = vi.fn()
    render(<BarraBusqueda placeholder="Buscar" textoBoton="Buscar" valor="" onChange={onChange} onBuscar={onBuscar} />)

    await userEvent.type(screen.getByPlaceholderText('Buscar'), 'yam')
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onChange).toHaveBeenCalledTimes(3)
    expect(onBuscar).toHaveBeenCalledTimes(1)
  })
})
