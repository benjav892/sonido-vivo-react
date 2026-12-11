import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TarjetaProducto from './TarjetaProducto'

const producto = {
  codigo: 'GT-001',
  nombre: 'Guitarra Fender Frontman',
  precio: 129990,
  imagen: '/img/fender-frontman-15g.png',
  marca: 'Fender',
  modelo: 'Frontman 15G',
  descripcion: 'Amplificador de práctica',
  stock: 7,
}

describe('TarjetaProducto', () => {
  it('muestra nombre, marca, modelo, stock y precio en pesos chilenos', () => {
    render(<TarjetaProducto {...producto} onAgregarCarrito={vi.fn()} onVerDetalle={vi.fn()} />)

    expect(screen.getByRole('heading', { name: producto.nombre })).toBeInTheDocument()
    expect(screen.getByText('Fender')).toBeInTheDocument()
    expect(screen.getByText('Frontman 15G')).toBeInTheDocument()
    expect(screen.getByText(/stock disponible: 7/i)).toBeInTheDocument()
    expect(screen.getByText(/129\.990/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: producto.nombre })).toHaveAttribute('src', producto.imagen)
  })

  it('llama a onAgregarCarrito con el código del producto', async () => {
    const onAgregarCarrito = vi.fn()
    render(<TarjetaProducto {...producto} onAgregarCarrito={onAgregarCarrito} onVerDetalle={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: /añadir al carrito/i }))

    expect(onAgregarCarrito).toHaveBeenCalledWith('GT-001')
  })

  it('llama a onVerDetalle al hacer clic en el título', async () => {
    const onVerDetalle = vi.fn()
    render(<TarjetaProducto {...producto} onAgregarCarrito={vi.fn()} onVerDetalle={onVerDetalle} />)

    await userEvent.click(screen.getByRole('heading', { name: producto.nombre }))

    expect(onVerDetalle).toHaveBeenCalledWith('GT-001')
  })
})
