import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { actualizarMiPerfilApi } from '../services/perfilService'
import { obtenerMensajeError } from '../services/api'

// Guarda el perfil propio en el backend y refresca la sesión local con los datos devueltos.
export function useEditarPerfil() {
  const { actualizarUsuario } = useAuth()
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  async function guardar(dto) {
    setCargando(true)
    setError('')
    setExito('')
    try {
      const actualizado = await actualizarMiPerfilApi(dto)
      actualizarUsuario(actualizado)
      setExito('Perfil actualizado correctamente.')
      return true
    } catch (e) {
      setError(obtenerMensajeError(e))
      return false
    } finally {
      setCargando(false)
    }
  }

  return { guardar, cargando, error, exito }
}
