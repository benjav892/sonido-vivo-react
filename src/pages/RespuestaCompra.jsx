import { Badge, Container, Table } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/organisms/Navbar'
import Footer from '../components/organisms/Footer'
import Title from '../components/atoms/Title'
import Boton from '../components/atoms/Boton'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { formatearPrecio } from '../utils/formatos'

function RespuestaCompra() {
  useTituloPagina('Comprobante de compra')

  const location = useLocation()
  const navigate = useNavigate()

  const exito = location.state?.exito || false
  const mensaje = location.state?.mensaje || 'Hubo un problema procesando tu pago.'
  const pedido = location.state?.pedido || null
  const orden = pedido?.codigoPedido || location.state?.orden || ''
  const total = pedido?.total ?? location.state?.total

  return (
    <>
      <Navbar />
      <main
        className="py-5 min-vh-100 d-flex align-items-center"
        style={{ backgroundColor: 'rgb(207, 193, 228)' }}
      >
        <Container style={{ maxWidth: '720px' }}>
          <div className="bg-white p-4 p-md-5 rounded shadow-sm">
            {exito ? (
              <>
                <div className="text-center mb-4">
                  <div className="mb-3" style={{ fontSize: '3.5rem' }}>✅</div>
                  <Title
                    texto="¡Compra Confirmada!"
                    nivel={1}
                    className="fw-bold mb-2"
                    style={{ color: '#094d17' }}
                  />
                  <p className="fs-5 text-secondary mb-0">
                    Tu orden <strong>{orden}</strong> fue registrada correctamente.
                  </p>
                </div>

                {pedido ? (
                  <div className="border rounded p-3 p-md-4 mb-4 bg-light">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                      <h5 className="mb-0" style={{ color: '#200347' }}>
                        Comprobante de Pedido
                      </h5>
                      <Badge bg="warning" text="dark" className="fs-6">
                        {pedido.estado}
                      </Badge>
                    </div>

                    <div className="row g-2 small mb-3">
                      <div className="col-sm-6">
                        <strong>N.º Orden:</strong> {pedido.codigoPedido}
                      </div>
                      <div className="col-sm-6">
                        <strong>Fecha:</strong> {pedido.fecha}
                      </div>
                      {pedido.clienteNombre && (
                        <div className="col-sm-6">
                          <strong>Cliente:</strong> {pedido.clienteNombre}
                        </div>
                      )}
                      {pedido.clienteEmail && (
                        <div className="col-sm-6">
                          <strong>Correo:</strong> {pedido.clienteEmail}
                        </div>
                      )}
                      <div className="col-sm-6">
                        <strong>Modalidad:</strong>{' '}
                        {pedido.tipoDespacho === 'retiro'
                          ? 'Retiro en tienda (Viña del Mar)'
                          : 'Despacho a domicilio'}
                      </div>
                      {pedido.direccionDespacho && (
                        <div className="col-sm-6">
                          <strong>Dirección:</strong> {pedido.direccionDespacho}
                        </div>
                      )}
                    </div>

                    {Array.isArray(pedido.items) && pedido.items.length > 0 && (
                      <Table striped bordered size="sm" responsive className="bg-white align-middle mb-3">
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
                          {pedido.items.map((item) => (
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
                    )}

                    <h5 className="text-end mb-0 fw-bold">
                      Total pagado: {formatearPrecio(total)}
                    </h5>
                  </div>
                ) : (
                  typeof total === 'number' && (
                    <p className="text-center text-muted mb-4">
                      Total pagado: <strong>{formatearPrecio(total)}</strong>
                    </p>
                  )
                )}

                <p className="small text-muted text-center mb-4">
                  Puedes volver a consultar este comprobante y su seguimiento en cualquier momento desde{' '}
                  <strong>Mis Pedidos</strong>.
                </p>

                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <Boton
                    texto="Imprimir comprobante"
                    variante="outline-dark"
                    type="button"
                    onClick={() => window.print()}
                  />
                  <Boton
                    texto="Seguir Comprando"
                    variante="outline-secondary"
                    type="button"
                    onClick={() => navigate('/catalogo')}
                  />
                  <Boton
                    texto="Ver mis pedidos"
                    type="button"
                    style={{ backgroundColor: 'rgb(142, 96, 125)', border: 'none' }}
                    onClick={() => navigate('/mis-pedidos')}
                  />
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="mb-4" style={{ fontSize: '4rem' }}>❌</div>
                <Title texto="Pago Fallido" nivel={1} className="fw-bold mb-3 text-danger" />
                <p className="fs-5 text-secondary">{mensaje}</p>
                <Boton
                  texto="Volver al Carrito"
                  variante="danger"
                  className="mt-4"
                  onClick={() => navigate('/carrito')}
                />
              </div>
            )}
          </div>
        </Container>
      </main>
      <Footer />
    </>
  )
}

export default RespuestaCompra