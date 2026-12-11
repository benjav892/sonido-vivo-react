import { describe, it, expect, vi, beforeEach } from 'vitest'
import { obtenerMiPerfilApi, actualizarMiPerfilApi } from './perfilService'
import { api } from './api'

vi.mock('./api', () => ({
  api: {
    get: vi.fn(),
    put: vi.fn(),
  },
}))

describe('perfilService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('consulta el perfil propio con GET /v1/perfil', async () => {
    api.get.mockResolvedValueOnce({ data: { id: 1, nombre: 'Ana', rol: 'Cliente' } })

    const perfil = await obtenerMiPerfilApi()

    expect(api.get).toHaveBeenCalledWith('/v1/perfil')
    expect(perfil).toEqual({ id: 1, nombre: 'Ana', rol: 'Cliente' })
  })

  it('actualiza el perfil con PUT /v1/perfil y devuelve los datos guardados', async () => {
    const dto = { nombre: 'Ana María', apellido: 'Soto', numeroTelefono: '912345678' }
    api.put.mockResolvedValueOnce({ data: { id: 1, ...dto, rol: 'Cliente' } })

    const guardado = await actualizarMiPerfilApi(dto)

    expect(api.put).toHaveBeenCalledWith('/v1/perfil', dto)
    expect(guardado.nombre).toBe('Ana María')
  })

  it('propaga el error cuando la API rechaza el cambio', async () => {
    api.put.mockRejectedValueOnce({ response: { status: 400 } })

    await expect(
      actualizarMiPerfilApi({ nombre: '', apellido: '', numeroTelefono: '' })
    ).rejects.toEqual({ response: { status: 400 } })
  })
})
