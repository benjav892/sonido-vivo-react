import { Image } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logo from '../../assets/Logo.png'
import { useAuth } from '../../context/AuthContext'

function Navbar(props) {
  const tituloMarca = props.titulo || 'Sonido Vivo'
  const logoImagen = props.logoSrc || logo
  const navigate = useNavigate()

  const [cantidadCarrito, setCantidadCarrito] = useState(0)
  const { usuario, estaAutenticado, logout } = useAuth()
  const esPersonal = estaAutenticado && ['Administrador', 'Vendedor'].includes(usuario.rol)

  useEffect(() => {
    const actualizarContador = () => {
      const carritoActual = JSON.parse(localStorage.getItem('carritoSonidoVivo')) || []
      const total = carritoActual.reduce((acc, item) => acc + item.cantidad, 0)
      setCantidadCarrito(total)
    }

    actualizarContador()
    window.addEventListener('storage', actualizarContador)

    return () => {
      window.removeEventListener('storage', actualizarContador)
    }
  }, [])

  function manejarCerrarSesion() {
    logout()
    navigate('/login')
  }

  return (
    <header
      className={`d-flex justify-content-between align-items-center p-3 flex-wrap ${props.className || ''}`}
      style={{ backgroundColor: 'rgb(142, 96, 125)' }}
    >
      <div className="logo d-flex align-items-center gap-2">
        <Image src={logoImagen} alt="Logo sonido vivo" style={{ width: '60px' }} />
        <h2 className="text-white m-0">{tituloMarca}</h2>
      </div>
      <nav className="d-flex gap-3 align-items-center flex-wrap">
        <Link to="/" className="text-dark fw-bold text-decoration-none">Home</Link>
        <Link to="/catalogo" className="text-dark fw-bold text-decoration-none">Catálogo</Link>
        <Link to="/categorias" className="text-dark fw-bold text-decoration-none">Categorías</Link>
        <Link to="/ofertas" className="text-dark fw-bold text-decoration-none">Ofertas</Link>
        <Link to="/nosotros" className="text-dark fw-bold text-decoration-none">Nosotros</Link>
        <Link to="/blogs" className="text-dark fw-bold text-decoration-none">Blogs</Link>
        <Link to="/contacto" className="text-dark fw-bold text-decoration-none">Contacto</Link>
        <Link to="/carrito" className="text-dark fw-bold text-decoration-none">Carrito</Link>

        {estaAutenticado && (
          <Link to="/mis-pedidos" className="text-dark fw-bold text-decoration-none">Mis Pedidos</Link>
        )}

        {estaAutenticado && (
          <Link to="/perfil" className="text-dark fw-bold text-decoration-none">Mi Perfil</Link>
        )}

        {esPersonal && (
          <Link to="/admin" className="text-dark fw-bold text-decoration-none">Panel</Link>
        )}

        {estaAutenticado ? (
          <>
            <span className="text-white fw-semibold">
              Hola, {usuario.nombre} ({usuario.rol})
            </span>
            <button
              type="button"
              className="btn btn-link p-0 text-dark fw-bold text-decoration-none"
              onClick={manejarCerrarSesion}
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-white fw-bold text-decoration-none">Iniciar sesión</Link>
            <Link to="/registro" className="text-white fw-bold text-decoration-none">Registrarse</Link>
          </>
        )}
      </nav>

      <div className="carrito-nav">
        <Link
          to="/carrito"
          className="fw-bold text-decoration-none px-3 py-2 rounded-pill text-dark"
          style={{ backgroundColor: 'rgb(200, 184, 224)' }}
        >
          🛒 Carrito ({cantidadCarrito})
        </Link>
      </div>
    </header>
  )
}

export default Navbar