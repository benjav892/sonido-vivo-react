import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import GrillaProductos from './GrillaProductos'

const productos = [
  { codigo: 'A-1', nombre: 'Guitarra Yamaha', precio: 100000, imagen: '/a.png', marca: 'Yamaha', modelo: 'F310', descripcion: 'Acústica', stock: 3 },
  { codigo: 'B-2', nombre: 'Teclado Roland', precio: 250000, imagen: '/b.png', marca: 'Roland', modelo: 'GO', descripcion: 'Teclado', stock: 0 },
]

describe('GrillaProductos', () => {
  it('renderiza una tarjeta por cada producto', () => {
    render(<GrillaProductos productos={productos} onAgregarCarrito={vi.fn()} onVerDetalle={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Guitarra Yamaha' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Teclado Roland' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /añadir al carrito/i })).toHaveLength(2)
  })

  it('no renderiza tarjetas cuando la lista está vacía', () => {
    render(<GrillaProductos productos={[]} onAgregarCarrito={vi.fn()} onVerDetalle={vi.fn()} />)

    expect(screen.queryByRole('button', { name: /añadir al carrito/i })).not.toBeInTheDocument()
  })

  it('entrega el código correcto al agregar el segundo producto', async () => {
    const onAgregarCarrito = vi.fn()
    render(<GrillaProductos productos={productos} onAgregarCarrito={onAgregarCarrito} onVerDetalle={vi.fn()} />)

    await userEvent.click(screen.getAllByRole('button', { name: /añadir al carrito/i })[1])

    expect(onAgregarCarrito).toHaveBeenCalledWith('B-2')
  })
})
