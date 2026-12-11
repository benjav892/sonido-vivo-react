import { PUNTOS_RETIRO, TIENDA, urlMapaCompleto, urlMapaEmbebido } from '../../utils/tienda'

function MapaTienda(props) {
  const tienda = props.tienda || TIENDA
  const puntos = props.puntosRetiro || PUNTOS_RETIRO

  return (
    <section
      id="mapa-tienda"
      aria-labelledby="titulo-mapa-tienda"
      className={`p-3 rounded shadow-sm bg-white w-100 ${props.className || ''}`}
    >
      <h2 id="titulo-mapa-tienda" className="fs-4 mb-3" style={{ color: '#4D3D4F' }}>
        Dónde encontrarnos
      </h2>

      <div className="ratio ratio-4x3 mb-2">
        <iframe
          title={`Mapa interactivo de ${tienda.nombre}`}
          src={urlMapaEmbebido(tienda)}
          loading="lazy"
          referrerPolicy="no-referrer"
          style={{ border: 0 }}
        />
      </div>
      <p className="mb-3">
        <a href={urlMapaCompleto(tienda)} target="_blank" rel="noopener noreferrer">
          Ver mapa más grande
        </a>
      </p>

      <h3 className="fs-5" style={{ color: '#4D3D4F' }}>Puntos de retiro</h3>
      <ul className="list-unstyled mb-0">
        {puntos.map((punto) => (
          <li key={punto.id} className="mb-2">
            <strong>{punto.nombre}</strong>
            <div>{punto.direccion}</div>
            <div className="text-muted">{punto.horario}</div>
            <div>{punto.indicaciones}</div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default MapaTienda
