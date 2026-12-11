// Datos de la tienda física de Sonido Vivo en Viña del Mar.
// Si cambia la dirección real, basta con editar este archivo: el mapa y los puntos de retiro se actualizan solos.
export const TIENDA = {
  nombre: 'Sonido Vivo - Viña del Mar',
  direccion: 'Viña del Mar, Región de Valparaíso',
  latitud: -33.0245,
  longitud: -71.5518,
}

export const PUNTOS_RETIRO = [
  {
    id: 'tienda-vina',
    nombre: 'Tienda Sonido Vivo (Viña del Mar)',
    direccion: TIENDA.direccion,
    horario: 'Lunes a Viernes de 9:00 a 18:00 hrs.',
    indicaciones:
      'Presenta tu código de pedido (ORD-XXXXXXXX) y tu cédula de identidad en el mesón de atención. Solo se entregan pedidos en estado Despachado.',
  },
]

const MARGEN_MAPA = 0.006

// URL del mapa interactivo (OpenStreetMap) centrado en la tienda y con marcador.
export function urlMapaEmbebido({ latitud, longitud } = TIENDA) {
  const bbox = [
    longitud - MARGEN_MAPA,
    latitud - MARGEN_MAPA,
    longitud + MARGEN_MAPA,
    latitud + MARGEN_MAPA,
  ].join(',')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitud},${longitud}`
}

// Enlace para abrir el mismo mapa en pantalla completa.
export function urlMapaCompleto({ latitud, longitud } = TIENDA) {
  return `https://www.openstreetmap.org/?mlat=${latitud}&mlon=${longitud}#map=17/${latitud}/${longitud}`
}
