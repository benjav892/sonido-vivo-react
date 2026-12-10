import { useState } from 'react'
import { Alert, Container, Modal, Table, Badge } from 'react-bootstrap'
import Navbar from '../components/organisms/Navbar'
import Footer from '../components/organisms/Footer'
import Title from '../components/atoms/Title'
import Precio from '../components/atoms/Precio'
import Boton from '../components/atoms/Boton'
import { useAuth } from '../context/AuthContext'
import { usePedidos } from '../context/PedidosContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { obtenerMensajeError } from '../services/api'
import { formatearPrecio } from '../utils/formatos'

const PASOS_SEGUIMIENTO = ['En preparación', 'Despachado', 'Entregado']

function colorEstado(estado) {
  switch (estado) {
    case 'En preparación':
      return 'warning'
    case 'Despachado':
      return 'info'
    case 'Entregado':
      return 'success'
    case 'Cancelado':
      return 'danger'
    default:
      return 'secondary'
  }
}

function MisPedidos() {
  useTituloPagina('Mis Pedidos')

  const { usuario, estaAutenticado } = useAuth()
  const { pedidos, cargando, error, obtenerPorId, recargar } = usePedidos()

  const [pedidoDetalle, setPedidoDetalle] = useState(null)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [errorDetalle, setErrorDetalle] = useState('')

  // Para Cliente la API ya devuelve solo los suyos; para personal filtra solo sus compras propias.
  const misPedidosFiltrados =
    estaAutenticado && usuario
      ? pedidos.filter(
          (p) => p.clienteId === usuario.id || p.clienteEmail === (usuario.email ?? usuario.correo)
        )
      : []

  async function abrirDetalle(idPedido) {
    setCargandoDetalle(true)
    setErrorDetalle('')
    setPedidoDetalle({ id: idPedido })
    try {
      const detalle = await obtenerPorId(idPedido)
      setPedidoDetalle(detalle)
    } catch (err) {
      setErrorDetalle(obtenerMensajeError(err))
    } finally {
      setCargandoDetalle(false)
    }
  }

  function cerrarDetalle() {
    setPedidoDetalle(null)
    setErrorDetalle('')
  }

  const indicePasoActual = pedidoDetalle
    ? PASOS_SEGUIMIENTO.indexOf(pedidoDetalle.estado)
    : -1

  return (
    <>
      <Navbar />
      <main className="py-5 min-vh-100" style={{ backgroundColor: 'rgb(207, 193, 228)' }}>
        <Container style={{ maxWidth: '1040px' }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
            <Title
              texto="Mis Pedidos"
              nivel={1}
              className="m-0 fw-bold"
              style={{ color: '#200347' }}
            />
            {estaAutenticado && (
              <Boton
                variante="outline-dark"
                texto={cargando ? 'Actualizando...' : 'Actualizar historial'}
                type="button"
                disabled={cargando}
                onClick={() => recargar()}
              />
            )}
          </div>

          <div className="bg-white p-4 rounded shadow-sm overflow-auto">
            {error && (
              <Alert variant="danger" className="mb-3">
                {error}
                <div className="mt-2">
                  <Boton variante="outline-danger" texto="Reintentar" onClick={() => recargar()} />
                </div>
              </Alert>
            )}

            {!estaAutenticado ? (
              <p className="text-center fs-5 m-0 text-muted">
                Debes iniciar sesión para ver tus pedidos.
              </p>
            ) : cargando ? (
              <p className="text-center fs-5 m-0 text-muted" role="status">
                Cargando tus pedidos...
              </p>
            ) : misPedidosFiltrados.length === 0 ? (
              <p className="text-center fs-5 m-0 text-muted">
                Aún no tienes pedidos registrados.
              </p>
            ) : (
              <Table striped hover className="m-0 align-middle text-center">
                <thead>
                  <tr>
                    <th>Orden</th>
                    <th>Fecha</th>
                    <th>Entrega</th>
                    <th>Seguimiento</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Comprobante</th>
                  </tr>
                </thead>
                <tbody>
                  {misPedidosFiltrados.map((pedido) => (
                    <tr key={pedido.id}>
                      <td className="fw-bold">{pedido.codigoPedido}</td>
                      <td>{pedido.fecha}</td>
                      <td className="text-capitalize">{pedido.tipoDespacho}</td>
                      <td>
                        {pedido.codigoSeguimiento ? (
                          <code className="fw-bold">{pedido.codigoSeguimiento}</code>
                        ) : pedido.tipoDespacho === 'despacho' ? (
                          <span className="text-muted small">Pendiente de despacho</span>
                        ) : (
                          <span className="text-muted small">Retiro en tienda</span>
                        )}
                      </td>
                      <td>
                        <Precio valor={pedido.total} />
                      </td>
                      <td>
                        <Badge bg={colorEstado(pedido.estado)} className="fs-6">
                          {pedido.estado}
                        </Badge>
                      </td>
                      <td>
                        <Boton
                          variante="outline-primary"
                          texto="Ver detalle"
                          className="btn-sm"
                          onClick={() => abrirDetalle(pedido.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </Container>
      </main>

      <Modal show={Boolean(pedidoDetalle)} onHide={cerrarDetalle} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>
            Comprobante {pedidoDetalle?.codigoPedido || ''}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {cargandoDetalle ? (
            <p className="text-center py-3 mb-0" role="status">
              Cargando detalle del pedido...
            </p>
          ) : errorDetalle ? (
            <Alert variant="danger" className="mb-0">
              {errorDetalle}
            </Alert>
          ) : (
            pedidoDetalle && (
              <>
                <div className="mb-3">
                  <p className="mb-1">
                    <strong>Fecha de compra:</strong> {pedidoDetalle.fecha}
                  </p>
                  {pedidoDetalle.fechaActualizacionFormateada && (
                    <p className="mb-1">
                      <strong>Última actualización:</strong>{' '}
                      {pedidoDetalle.fechaActualizacionFormateada}
                    </p>
                  )}
                  <p className="mb-1">
                    <strong>Entrega:</strong>{' '}
                    {pedidoDetalle.tipoDespacho === 'retiro'
                      ? 'Retiro en tienda'
                      : 'Despacho a domicilio'}
                  </p>
                  {pedidoDetalle.direccionDespacho && (
                    <p className="mb-1">
                      <strong>Dirección:</strong> {pedidoDetalle.direccionDespacho}
                    </p>
                  )}
                  {pedidoDetalle.codigoSeguimiento && (
                    <p className="mb-1">
                      <strong>Código de seguimiento:</strong>{' '}
                      <Badge bg="dark">{pedidoDetalle.codigoSeguimiento}</Badge>
                    </p>
                  )}
                  <p className="mb-0">
                    <strong>Estado actual:</strong>{' '}
                    <Badge bg={colorEstado(pedidoDetalle.estado)}>
                      {pedidoDetalle.estado}
                    </Badge>
                  </p>
                </div>

                {pedidoDetalle.estado === 'Cancelado' ? (
                  <Alert variant="danger" className="py-2 mb-3">
                    Este pedido fue cancelado y su stock fue restituido.
                  </Alert>
                ) : (
                  <div className="border rounded p-3 mb-3 bg-light">
                    <div className="small fw-semibold text-muted mb-2">
                      Seguimiento del pedido
                    </div>
                    <div className="d-flex justify-content-between gap-2 flex-wrap">
                      {PASOS_SEGUIMIENTO.map((paso, idx) => {
                        const completado = indicePasoActual >= idx
                        return (
                          <div key={paso} className="d-flex align-items-center gap-2">
                            <Badge bg={completado ? 'success' : 'secondary'}>
                              {idx + 1}
                            </Badge>
                            <span className={completado ? 'fw-bold text-dark' : 'text-muted'}>
                              {paso}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                <Table striped bordered size="sm" className="align-middle mb-3">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Producto</th>
                      <th className="text-center">Cant.</th>
                      <th className="text-end">Precio Unit.</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(pedidoDetalle.items || []).map((item) => (
                      <tr key={item.productoId ?? item.codigo}>
                        <td>{item.codigo}</td>
                        <td>{item.nombre}</td>
                        <td className="text-center">{item.cantidad}</td>
                        <td className="text-end">{formatearPrecio(item.precio)}</td>
                        <td className="text-end">{formatearPrecio(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <h5 className="text-end mb-0">
                  Total: {formatearPrecio(pedidoDetalle.total)}
                </h5>
              </>
            )
          )}
        </Modal.Body>
        <Modal.Footer>
          {!cargandoDetalle && !errorDetalle && pedidoDetalle?.codigoPedido && (
            <Boton
              variante="outline-dark"
              texto="Imprimir comprobante"
              type="button"
              onClick={() => window.print()}
            />
          )}
          <Boton variante="secondary" texto="Cerrar" type="button" onClick={cerrarDetalle} />
        </Modal.Footer>
      </Modal>

      <Footer />
    </>
  )
}

export default MisPedidos