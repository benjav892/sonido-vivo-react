import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Checkout from './Checkout'

const mockNavigate = vi.fn()
const mockCrearPedido = vi.fn()
const mockRecargarProductos = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../components/organisms/Navbar', () => ({
  default: () => <nav data-testid="navbar" />,
}))

vi.mock('../components/organisms/Footer', () => ({
  default: () => <footer data-testid="footer" />,
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    estaAutenticado: true,
    usuario: { id: 3, nombre: 'Cliente', apellido: 'SonidoVivo', email: 'cliente@gmail.com' },
  }),
}))

vi.mock('../context/ProductoContext', () => ({
  useProductos: () => ({
    productos: [{ id: 1, codigo: 'GA001', nombre: 'Guitarra Acústica Folk', precioClp: 129990 }],
    recargar: mockRecargarProductos,
  }),
}))

vi.mock('../context/PedidosContext', () => ({
  usePedidos: () => ({
    crearPedido: mockCrearPedido,
  }),
}))

describe('Checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem(
      'carritoSonidoVivo',
      JSON.stringify([
        { id: 1, codigo: 'GA001', nombre: 'Guitarra Acústica Folk', precio: 129990, cantidad: 2 },
      ])
    )
  })

  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('muestra datos del comprador, resumen del carrito y valida dirección vacía en despacho', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    )

    expect(screen.getByText('Cliente SonidoVivo')).toBeInTheDocument()
    expect(screen.getByText('cliente@gmail.com')).toBeInTheDocument()
    expect(screen.getByText('Guitarra Acústica Folk')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /confirmar y pagar/i }))

    expect(
      screen.getByText(/debes ingresar una dirección para el despacho a domicilio/i)
    ).toBeInTheDocument()
    expect(mockCrearPedido).not.toHaveBeenCalled()
  })

  it('confirma compra con retiro en tienda, vacía el carrito y navega con comprobante', async () => {
    const user = userEvent.setup()
    const pedidoCreado = {
      id: 15,
      codigoPedido: 'ORD-TEST0001',
      estado: 'En preparación',
      tipoDespacho: 'retiro',
      total: 259980,
      items: [],
    }
    mockCrearPedido.mockResolvedValueOnce(pedidoCreado)
    mockRecargarProductos.mockResolvedValueOnce(undefined)

    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    )

    await user.click(screen.getByLabelText(/retiro en tienda/i))
    await user.click(screen.getByRole('button', { name: /confirmar y pagar/i }))

    await waitFor(() => {
      expect(mockCrearPedido).toHaveBeenCalledWith({
        tipoDespacho: 'retiro',
        direccionDespacho: '',
        items: [{ productoId: 1, cantidad: 2 }],
      })
    })

    expect(localStorage.getItem('carritoSonidoVivo')).toBeNull()
    expect(mockRecargarProductos).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/respuesta-compra', {
      state: {
        exito: true,
        orden: 'ORD-TEST0001',
        total: 259980,
        pedido: pedidoCreado,
        metodoPago: 'tarjeta',
      },
    })
  })

  it('muestra alerta de conflicto de stock (409) y recarga inventario sin perder el carrito', async () => {
    const user = userEvent.setup()
    mockCrearPedido.mockRejectedValueOnce({
      response: {
        status: 409,
        data: { mensaje: 'Stock insuficiente para Guitarra Acústica Folk (GA001).' },
      },
    })
    mockRecargarProductos.mockResolvedValueOnce(undefined)

    render(
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    )

    await user.type(
      screen.getByLabelText(/dirección de despacho/i),
      'Av. Libertad 1348, Viña del Mar'
    )
    await user.click(screen.getByRole('button', { name: /confirmar y pagar/i }))

    expect(await screen.findByText(/conflicto de stock \(409\)/i)).toBeInTheDocument()
    expect(
      screen.getByText(/stock insuficiente para guitarra acústica folk/i)
    ).toBeInTheDocument()
    expect(mockRecargarProductos).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('carritoSonidoVivo')).not.toBeNull()
  })
})