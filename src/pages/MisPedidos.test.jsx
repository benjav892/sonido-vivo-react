import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MisPedidos from './MisPedidos'

const mockObtenerPorId = vi.fn()
const mockRecargar = vi.fn()

const pedidoMock = {
  id: 21,
  codigoPedido: 'ORD-11223344',
  clienteId: 3,
  clienteEmail: 'cliente@gmail.com',
  fecha: '10-12-2026, 15:30',
  fechaActualizacionFormateada: '10-12-2026, 18:10',
  tipoDespacho: 'despacho',
  direccionDespacho: 'Av. Libertad 1348, Viña del Mar',
  codigoSeguimiento: 'SEG-55667788',
  estado: 'Despachado',
  total: 129990,
  items: [
    {
      productoId: 1,
      codigo: 'GA001',
      nombre: 'Guitarra Acústica Folk',
      cantidad: 1,
      precio: 129990,
      subtotal: 129990,
    },
  ],
}

let estadoPedidosMock = {}

vi.mock('../components/organisms/Navbar', () => ({
  default: () => <nav data-testid="navbar" />,
}))

vi.mock('../components/organisms/Footer', () => ({
  default: () => <footer data-testid="footer" />,
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    estaAutenticado: true,
    usuario: { id: 3, email: 'cliente@gmail.com' },
  }),
}))

vi.mock('../context/PedidosContext', () => ({
  usePedidos: () => estadoPedidosMock,
}))

describe('MisPedidos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    estadoPedidosMock = {
      pedidos: [pedidoMock],
      cargando: false,
      error: '',
      obtenerPorId: mockObtenerPorId,
      recargar: mockRecargar,
    }
  })

  afterEach(() => {
    cleanup()
  })

  it('muestra el historial con código de seguimiento y abre el comprobante detallado', async () => {
    const user = userEvent.setup()
    mockObtenerPorId.mockResolvedValueOnce(pedidoMock)

    render(
      <MemoryRouter>
        <MisPedidos />
      </MemoryRouter>
    )

    expect(screen.getByText('ORD-11223344')).toBeInTheDocument()
    expect(screen.getByText('SEG-55667788')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /ver detalle/i }))

    expect(mockObtenerPorId).toHaveBeenCalledWith(21)
    expect(await screen.findByText(/comprobante ord-11223344/i)).toBeInTheDocument()
    expect(screen.getByText(/seguimiento del pedido/i)).toBeInTheDocument()
    expect(screen.getByText('Guitarra Acústica Folk')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /imprimir comprobante/i })).toBeInTheDocument()
  })

  it('muestra error dentro del modal si el servidor rechaza el acceso (403)', async () => {
    const user = userEvent.setup()
    mockObtenerPorId.mockRejectedValueOnce({
      response: {
        status: 403,
        data: { mensaje: 'No tienes permiso para acceder a este pedido' },
      },
    })

    render(
      <MemoryRouter>
        <MisPedidos />
      </MemoryRouter>
    )

    await user.click(screen.getByRole('button', { name: /ver detalle/i }))

    expect(
      await screen.findByText(/no tienes permiso para acceder a este pedido/i)
    ).toBeInTheDocument()
  })
})