import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import MapaTienda from './MapaTienda'
import { PUNTOS_RETIRO, TIENDA, urlMapaCompleto, urlMapaEmbebido } from '../../utils/tienda'

describe('urlMapaEmbebido / urlMapaCompleto', () => {
  it('centra el mapa embebido en la tienda y agrega el marcador', () => {
    const url = urlMapaEmbebido(TIENDA)

    expect(url).toContain('https://www.openstreetmap.org/export/embed.html')
    expect(url).toContain(`marker=${TIENDA.latitud},${TIENDA.longitud}`)
    expect(url).toContain('bbox=')
  })

  it('arma el enlace del mapa grande con las coordenadas de la tienda', () => {
    const url = urlMapaCompleto(TIENDA)

    expect(url).toContain(`mlat=${TIENDA.latitud}`)
    expect(url).toContain(`mlon=${TIENDA.longitud}`)
  })

  it('la tienda está ubicada en Viña del Mar', () => {
    expect(TIENDA.latitud).toBeGreaterThan(-33.1)
    expect(TIENDA.latitud).toBeLessThan(-32.95)
    expect(TIENDA.longitud).toBeGreaterThan(-71.65)
    expect(TIENDA.longitud).toBeLessThan(-71.45)
  })
})

describe('MapaTienda', () => {
  it('muestra el mapa interactivo con título accesible y enlace a pantalla completa', () => {
    render(<MapaTienda />)

    const mapa = screen.getByTitle(/mapa interactivo de sonido vivo/i)
    expect(mapa.tagName).toBe('IFRAME')
    expect(mapa).toHaveAttribute('src', urlMapaEmbebido(TIENDA))
    expect(screen.getByRole('link', { name: /ver mapa más grande/i }))
      .toHaveAttribute('href', urlMapaCompleto(TIENDA))
  })

  it('lista los puntos de retiro con horario e indicaciones', () => {
    render(<MapaTienda />)

    expect(screen.getByRole('heading', { name: /puntos de retiro/i })).toBeInTheDocument()
    PUNTOS_RETIRO.forEach((punto) => {
      expect(screen.getByText(punto.nombre)).toBeInTheDocument()
      expect(screen.getByText(punto.horario)).toBeInTheDocument()
      expect(screen.getByText(punto.indicaciones)).toBeInTheDocument()
    })
  })

  it('permite usar otros puntos de retiro por props', () => {
    const puntos = [
      { id: 'x', nombre: 'Punto X', direccion: 'Calle 1', horario: '24 hrs', indicaciones: 'Toca el timbre' },
    ]
    render(<MapaTienda puntosRetiro={puntos} />)

    expect(screen.getByText('Punto X')).toBeInTheDocument()
    expect(screen.getByText('Toca el timbre')).toBeInTheDocument()
  })
})
