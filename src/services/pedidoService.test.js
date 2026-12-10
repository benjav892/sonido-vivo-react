import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from './api'
import {
  listarPedidosApi,
  listarPedidosPorUsuarioApi,
  obtenerPedidoApi,
  crearPedidoApi,
  actualizarEstadoPedidoApi,
} from './pedidoService'
import {
  crearPedidoRequestDto,
  crearPedidoEstadoDto,
  normalizarPedidoApi,
} from '../dto/pedido.dto'

vi.mock('./api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}))

const pedidoApiMock = {
  id: 10,
  codigoPedido: 'ORD-ABC12345',
  clienteId: 3,
  clienteNombre: 'Cliente SonidoVivo',
  clienteEmail: 'cliente@gmail.com',
  fechaCreacion: '2026-12-10T15:30:00',
  fechaActualizacion: '2026-12-10T18:00:00',
  estado: 'Despachado',
  tipoDespacho: 'despacho',
  direccionDespacho: 'Av. Libertad 1348, Viña del Mar',
  codigoSeguimiento: 'SEG-99887766',
  total: 259980,
  items: [
    {
      productoId: 1,
      productoCodigo: 'GA001',
      productoNombre: 'Guitarra Acústica Folk',
      cantidad: 2,
      precioUnitario: 129990,
      subtotal: 259980,
    },
  ],
}

describe('pedido.dto y pedidoService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('crearPedidoRequestDto construye payload con retiro sin dirección y mapea productoId desde catálogo', () => {
    const dto = crearPedidoRequestDto({
      tipoDespacho: 'retiro',
      direccionDespacho: 'No debería enviarse',
      carrito: [{ codigo: 'GA001', cantidad: '2' }],
      productos: [{ id: 7, codigo: 'GA001' }],
    })

    expect(dto).toEqual({
      tipoDespacho: 'retiro',
      direccionDespacho: '',
      items: [{ productoId: 7, cantidad: 2 }],
    })
  })

  it('crearPedidoEstadoDto incluye codigoSeguimiento solo cuando se entrega', () => {
    expect(crearPedidoEstadoDto('  Despachado  ')).toEqual({ estado: 'Despachado' })
    expect(crearPedidoEstadoDto('Despachado', '  SEG-1234  ')).toEqual({
      estado: 'Despachado',
      codigoSeguimiento: 'SEG-1234',
    })
  })

  it('normalizarPedidoApi conserva codigoSeguimiento, fechas e ítems normalizados', () => {
    expect(normalizarPedidoApi(null)).toBeNull()

    const normalizado = normalizarPedidoApi(pedidoApiMock)
    expect(normalizado.codigoSeguimiento).toBe('SEG-99887766')
    expect(normalizado.fecha).not.toBe('')
    expect(normalizado.fechaActualizacionFormateada).not.toBe('')
    expect(normalizado.items[0]).toMatchObject({
      codigo: 'GA001',
      nombre: 'Guitarra Acústica Folk',
      precio: 129990,
    })
  })

  it('listarPedidosApi consulta sin params o con filtros de usuario y estado', async () => {
    api.get.mockResolvedValue({ data: [pedidoApiMock] })

    const todos = await listarPedidosApi()
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos', undefined)
    expect(todos).toHaveLength(1)

    await listarPedidosApi({ usuarioId: 3, estado: 'Despachado' })
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos', {
      params: { usuarioId: 3, estado: 'Despachado' },
    })
  })

  it('listarPedidosPorUsuarioApi obtiene el historial de un usuario específico', async () => {
    api.get.mockResolvedValue({ data: [pedidoApiMock] })

    const historial = await listarPedidosPorUsuarioApi(3)
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos/usuario/3')
    expect(historial[0].codigoPedido).toBe('ORD-ABC12345')
  })

  it('obtenerPedidoApi devuelve detalle normalizado y propaga error 403 ante acceso ajeno', async () => {
    api.get.mockResolvedValueOnce({ data: pedidoApiMock })
    const detalle = await obtenerPedidoApi(10)
    expect(api.get).toHaveBeenCalledWith('/v1/pedidos/10')
    expect(detalle.codigoSeguimiento).toBe('SEG-99887766')

    const error403 = Object.assign(new Error('Prohibido'), { response: { status: 403 } })
    api.get.mockRejectedValueOnce(error403)
    await expect(obtenerPedidoApi(99)).rejects.toThrow('Prohibido')
  })

  it('crearPedidoApi envía POST y propaga error 409 por stock insuficiente', async () => {
    const payload = { tipoDespacho: 'retiro', direccionDespacho: '', items: [{ productoId: 1, cantidad: 2 }] }
    api.post.mockResolvedValueOnce({ data: pedidoApiMock })

    const creado = await crearPedidoApi(payload)
    expect(api.post).toHaveBeenCalledWith('/v1/pedidos', payload)
    expect(creado.id).toBe(10)

    const error409 = Object.assign(new Error('Stock insuficiente'), { response: { status: 409 } })
    api.post.mockRejectedValueOnce(error409)
    await expect(crearPedidoApi(payload)).rejects.toThrow('Stock insuficiente')
  })

  it('actualizarEstadoPedidoApi envía PATCH con estado y código de seguimiento', async () => {
    const dto = crearPedidoEstadoDto('Despachado', 'SEG-99887766')
    api.patch.mockResolvedValueOnce({ data: pedidoApiMock })

    const actualizado = await actualizarEstadoPedidoApi(10, dto)
    expect(api.patch).toHaveBeenCalledWith('/v1/pedidos/10/estado', dto)
    expect(actualizado.estado).toBe('Despachado')
    expect(actualizado.codigoSeguimiento).toBe('SEG-99887766')
  })
})