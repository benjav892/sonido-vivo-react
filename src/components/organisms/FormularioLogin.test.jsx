import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioLogin from './FormularioLogin'

describe('FormularioLogin', () => {
  it('arranca con los campos vacíos, sin claves demo ni textos de ayuda', () => {
    render(<FormularioLogin onLogin={vi.fn()} />)

    const correo = screen.getByLabelText(/correo electrónico/i)
    const contrasena = screen.getByLabelText(/contraseña/i)
    expect(correo).toHaveValue('')
    expect(contrasena).toHaveValue('')
    expect(correo).not.toHaveAttribute('placeholder')
    expect(contrasena).not.toHaveAttribute('placeholder')
    expect(contrasena).toHaveAttribute('type', 'password')
  })

  it('muestra errores y no llama a onLogin si el formulario se envía vacío', async () => {
    const onLogin = vi.fn()
    render(<FormularioLogin onLogin={onLogin} />)

    await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(screen.getByText('Correo no valido')).toBeInTheDocument()
    expect(screen.getByText('Contrasena no valida')).toBeInTheDocument()
    expect(onLogin).not.toHaveBeenCalled()
  })

  it('rechaza un correo con dominio no permitido', async () => {
    const onLogin = vi.fn()
    render(<FormularioLogin onLogin={onLogin} />)

    await userEvent.type(screen.getByLabelText(/correo electrónico/i), 'alguien@hotmail.com')
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'abcd')
    await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(screen.getByText('Correo no valido')).toBeInTheDocument()
    expect(onLogin).not.toHaveBeenCalled()
  })

  it('envía el DTO con el correo sin espacios cuando los datos son válidos', async () => {
    const onLogin = vi.fn().mockResolvedValue(true)
    render(<FormularioLogin onLogin={onLogin} />)

    await userEvent.type(screen.getByLabelText(/correo electrónico/i), '  usuario@duoc.cl ')
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'abcd')
    await userEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(onLogin).toHaveBeenCalledTimes(1)
    expect(onLogin).toHaveBeenCalledWith({ email: 'usuario@duoc.cl', password: 'abcd' })
  })

  it('deshabilita el botón y cambia su texto mientras carga', () => {
    render(<FormularioLogin onLogin={vi.fn()} cargando={true} />)

    const boton = screen.getByRole('button', { name: /iniciando sesión/i })
    expect(boton).toBeDisabled()
  })

  it('muestra el error devuelto por el servidor', () => {
    render(<FormularioLogin onLogin={vi.fn()} error="Correo o contraseña incorrectos" />)

    expect(screen.getByText('Correo o contraseña incorrectos')).toBeInTheDocument()
  })
})
