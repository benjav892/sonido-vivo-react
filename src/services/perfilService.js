import { api } from './api'

export async function obtenerMiPerfilApi() {
  const respuesta = await api.get('/v1/perfil')
  return respuesta.data
}

export async function actualizarMiPerfilApi(dto) {
  const respuesta = await api.put('/v1/perfil', dto)
  return respuesta.data
}
