import { useState } from 'react'
import { Form } from 'react-bootstrap'
import CampoFormulario from '../molecules/CampoFormulario'
import Boton from '../atoms/Boton'
import { validarNombre, validarTelefono } from '../../utils/validaciones'
import { crearPerfilUpdateDto } from '../../dto/perfil.dto'

function FormularioPerfil(props) {
  const usuario = props.usuario
  const [nombre, setNombre] = useState(usuario?.nombre ?? '')
  const [apellido, setApellido] = useState(usuario?.apellido ?? '')
  const [telefono, setTelefono] = useState(usuario?.telefono ?? usuario?.numeroTelefono ?? '')
  const [errorNombre, setErrorNombre] = useState('')
  const [errorApellido, setErrorApellido] = useState('')
  const [errorTelefono, setErrorTelefono] = useState('')

  async function alEnviar(evento) {
    evento.preventDefault()
    const mensajeNombre = validarNombre(nombre)
    const mensajeApellido = validarNombre(apellido)
    const mensajeTelefono = validarTelefono(telefono)
    setErrorNombre(mensajeNombre)
    setErrorApellido(mensajeApellido)
    setErrorTelefono(mensajeTelefono)

    if (mensajeNombre === '' && mensajeApellido === '' && mensajeTelefono === '') {
      await props.onGuardar(crearPerfilUpdateDto({ nombre, apellido, numeroTelefono: telefono }))
    }
  }

  return (
    <Form id="form-perfil" noValidate onSubmit={alEnviar}>
      <p className="mb-1"><strong>Correo:</strong> {usuario?.correo}</p>
      <p className="mb-3"><strong>Rol:</strong> {usuario?.rol}</p>

      <CampoFormulario
        etiqueta="Nombre"
        id="nombre-perfil"
        tipo="text"
        requerido={true}
        value={nombre}
        onChange={(evento) => setNombre(evento.target.value)}
        error={errorNombre}
      />
      <CampoFormulario
        etiqueta="Apellido"
        id="apellido-perfil"
        tipo="text"
        requerido={true}
        value={apellido}
        onChange={(evento) => setApellido(evento.target.value)}
        error={errorApellido}
      />
      <CampoFormulario
        etiqueta="Teléfono"
        id="telefono-perfil"
        tipo="tel"
        value={telefono}
        onChange={(evento) => setTelefono(evento.target.value)}
        error={errorTelefono}
      />

      <Boton
        texto={props.cargando ? 'Guardando...' : 'Guardar cambios'}
        type="submit"
        disabled={props.cargando}
      />

      {props.error && <p id="error-perfil" className="mt-3 text-danger">{props.error}</p>}
      {props.exito && <p id="exito-perfil" className="mt-3 text-success fw-bold">{props.exito}</p>}
    </Form>
  )
}

export default FormularioPerfil
