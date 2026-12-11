// El backend rechaza (400) cualquier campo distinto de estos tres: el rol y el correo no se editan desde el perfil.
export function crearPerfilUpdateDto(formulario) {
  return {
    nombre: formulario.nombre.trim(),
    apellido: formulario.apellido.trim(),
    numeroTelefono: formulario.numeroTelefono ? formulario.numeroTelefono.trim() : '',
  }
}
