import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioPerfil from './FormularioPerfil'

const usuario = {
  nombre: 'Ana',
  apellido: 'Soto',
  correo: 'ana@duoc.cl',
  telefono: '912345678',
  rol: 'Cliente',
}

describe('FormularioPerfil', () => {
  it('precarga los datos del usuario y muestra correo y rol como solo lectura', () => {
    render(<FormularioPerfil usuario={usuario} onGuardar={vi.fn()} />)

    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana')
    expect(screen.getByLabelText('Apellido')).toHaveValue('Soto')
    expect(screen.getByLabelText('Teléfono')).toHaveValue('912345678')
    expect(screen.getByText('ana@duoc.cl')).toBeInTheDocument()
    expect(screen.getByText('Cliente')).toBeInTheDocument()
    expect(screen.queryByLabelText(/rol/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/correo/i)).not.toBeInTheDocument()
  })

  it('envía solo nombre, apellido y teléfono, sin rol ni correo', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true)
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    const nombre = screen.getByLabelText('Nombre')
    await userEvent.clear(nombre)
    await userEvent.type(nombre, '  Ana María ')
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))

    expect(onGuardar).toHaveBeenCalledTimes(1)
    expect(onGuardar).toHaveBeenCalledWith({
      nombre: 'Ana María',
      apellido: 'Soto',
      numeroTelefono: '912345678',
    })
  })

  it('no envía si el nombre o el apellido están vacíos', async () => {
    const onGuardar = vi.fn()
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    await userEvent.clear(screen.getByLabelText('Nombre'))
    await userEvent.clear(screen.getByLabelText('Apellido'))
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))

    expect(screen.getAllByText('Nombre no valido')).toHaveLength(2)
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('rechaza un teléfono con letras', async () => {
    const onGuardar = vi.fn()
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    const telefono = screen.getByLabelText('Teléfono')
    await userEvent.clear(telefono)
    await userEvent.type(telefono, 'abc123')
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))

    expect(screen.getByText('Telefono no valido')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('permite dejar el teléfono vacío', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true)
    render(<FormularioPerfil usuario={usuario} onGuardar={onGuardar} />)

    await userEvent.clear(screen.getByLabelText('Teléfono'))
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }))

    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ numeroTelefono: '' }))
  })

  it('muestra el estado de carga, el error y el mensaje de éxito', () => {
    const { rerender } = render(
      <FormularioPerfil usuario={usuario} onGuardar={vi.fn()} cargando={true} />
    )
    expect(screen.getByRole('button', { name: /guardando/i })).toBeDisabled()

    rerender(<FormularioPerfil usuario={usuario} onGuardar={vi.fn()} error="No fue posible contactar la API." />)
    expect(screen.getByText('No fue posible contactar la API.')).toBeInTheDocument()

    rerender(<FormularioPerfil usuario={usuario} onGuardar={vi.fn()} exito="Perfil actualizado correctamente." />)
    expect(screen.getByText('Perfil actualizado correctamente.')).toBeInTheDocument()
  })
})
