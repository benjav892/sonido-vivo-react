import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useEditarPerfil } from './useEditarPerfil'
import { actualizarMiPerfilApi } from '../services/perfilService'

const actualizarUsuario = vi.fn()

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ actualizarUsuario }),
}))

vi.mock('../services/perfilService', () => ({
  actualizarMiPerfilApi: vi.fn(),
}))

const dto = { nombre: 'Ana', apellido: 'Soto', numeroTelefono: '' }

describe('useEditarPerfil', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('guarda el perfil, refresca la sesión y informa el éxito', async () => {
    actualizarMiPerfilApi.mockResolvedValueOnce({ id: 1, nombre: 'Ana', apellido: 'Soto' })
    const { result } = renderHook(() => useEditarPerfil())

    let resultado
    await act(async () => {
      resultado = await result.current.guardar(dto)
    })

    expect(resultado).toBe(true)
    expect(actualizarMiPerfilApi).toHaveBeenCalledWith(dto)
    expect(actualizarUsuario).toHaveBeenCalledWith({ id: 1, nombre: 'Ana', apellido: 'Soto' })
    expect(result.current.exito).toBe('Perfil actualizado correctamente.')
    expect(result.current.error).toBe('')
    expect(result.current.cargando).toBe(false)
  })

  it('muestra el mensaje del servidor y no toca la sesión cuando falla', async () => {
    actualizarMiPerfilApi.mockRejectedValueOnce({
      response: { status: 400, data: { mensaje: 'Datos de entrada inválidos', detalles: [] } },
    })
    const { result } = renderHook(() => useEditarPerfil())

    let resultado
    await act(async () => {
      resultado = await result.current.guardar(dto)
    })

    expect(resultado).toBe(false)
    expect(actualizarUsuario).not.toHaveBeenCalled()
    expect(result.current.error).toBe('Datos de entrada inválidos')
    expect(result.current.exito).toBe('')
  })
})
