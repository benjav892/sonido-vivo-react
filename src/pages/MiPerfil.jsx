import { Container } from 'react-bootstrap'
import Navbar from '../components/organisms/Navbar'
import Footer from '../components/organisms/Footer'
import FormularioPerfil from '../components/organisms/FormularioPerfil'
import { useAuth } from '../context/AuthContext'
import { useEditarPerfil } from '../hooks/useEditarPerfil'
import { useTituloPagina } from '../hooks/useTituloPagina'

// Perfil editable para cualquier usuario autenticado (Cliente, Vendedor o Administrador).
function MiPerfil() {
  const { usuario } = useAuth()
  const { guardar, cargando, error, exito } = useEditarPerfil()
  useTituloPagina('Mi perfil')

  return (
    <>
      <Navbar />
      <main className="py-5 min-vh-100" style={{ backgroundColor: 'rgb(207, 193, 228)' }}>
        <Container style={{ maxWidth: '600px' }}>
          <h1 className="fw-bold mb-4" style={{ color: '#200347' }}>Mi perfil</h1>
          <div className="p-4 bg-white rounded shadow-sm">
            <FormularioPerfil
              usuario={usuario}
              onGuardar={guardar}
              cargando={cargando}
              error={error}
              exito={exito}
            />
          </div>
        </Container>
      </main>
      <Footer anio={2026} />
    </>
  )
}

export default MiPerfil
