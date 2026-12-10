export function crearPedidoRequestDto({ tipoDespacho, direccionDespacho, carrito, productos = [] }) {
  const items = carrito.map((item) => {
    const productoEnCatalogo = productos.find((p) => p.codigo === item.codigo)
    const productoId = item.id ?? productoEnCatalogo?.id
    return {
      productoId: Number(productoId),
      cantidad: Number(item.cantidad),
    }
  })

  return {
    tipoDespacho: String(tipoDespacho || 'despacho').trim().toLowerCase(),
    direccionDespacho:
      tipoDespacho === 'despacho' ? String(direccionDespacho || '').trim() : '',
    items,
  }
}

export function crearPedidoEstadoDto(estado, codigoSeguimiento = '') {
  const payload = {
    estado: String(estado || '').trim(),
  }
  const seguimientoLimpio = String(codigoSeguimiento || '').trim()
  if (seguimientoLimpio) {
    payload.codigoSeguimiento = seguimientoLimpio
  }
  return payload
}

function formatearFechaChile(valor) {
  if (!valor) return ''
  return new Date(valor).toLocaleString('es-CL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function normalizarPedidoApi(p) {
  if (!p) return null

  const itemsNormalizados = Array.isArray(p.items)
    ? p.items.map((i) => ({
        ...i,
        codigo: i.productoCodigo ?? i.codigo ?? '',
        nombre: i.productoNombre ?? i.nombre ?? '',
        precio: i.precioUnitario ?? i.precio ?? 0,
      }))
    : []

  return {
    ...p,
    fecha: formatearFechaChile(p.fechaCreacion),
    fechaActualizacionFormateada: formatearFechaChile(p.fechaActualizacion),
    codigoSeguimiento: p.codigoSeguimiento ?? '',
    items: itemsNormalizados,
  }
}