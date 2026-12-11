import { describe, it, expect } from 'vitest'
import { validarCorreo, validarContrasena, validarNombre, validarTelefono, validarConfirmarContrasena } from './validaciones'


describe('validarCorreo', () => {
    it('acepta un correo @duoc.cl válido', () => {
        expect(validarCorreo('benjamin@duoc.cl')).toBe('')
    })

    it('rechaza un correo con dominio no permitido', () => {
        expect(validarCorreo('benjamin@hotmail.com')).toBe('Correo no valido')
    })

    it('rechaza un correo vacío', () => {
        expect(validarCorreo('')).toBe('Correo no valido')
    })
})

describe('validarContrasena', () => {
    it('acepta una contraseña válida', () => {
        expect(validarContrasena('1234')).toBe('')
    })

    it('rechaza una contraseña muy corta', () => {
        expect(validarContrasena('123')).toBe('Contrasena no valida')
    })

    it('rechaza una contraseña muy larga', () => {
        expect(validarContrasena('123456789123456789123456789132465789123456789123456789132456789123456789')).toBe('Contrasena no valida')
    })
})

describe('validarNombre', () => {
    it('acepta un nombre con contenido', () => {
        expect(validarNombre('Ana')).toBe('')
    })

    it('rechaza un nombre vacío o solo con espacios', () => {
        expect(validarNombre('')).toBe('Nombre no valido')
        expect(validarNombre('   ')).toBe('Nombre no valido')
    })
})

describe('validarTelefono', () => {
    it('permite dejar el teléfono vacío (es opcional)', () => {
        expect(validarTelefono('')).toBe('')
        expect(validarTelefono(undefined)).toBe('')
    })

    it('acepta números con prefijo, espacios y guiones', () => {
        expect(validarTelefono('+56 9 1234-5678')).toBe('')
    })

    it('rechaza letras y símbolos no permitidos', () => {
        expect(validarTelefono('abc123')).toBe('Telefono no valido')
        expect(validarTelefono('9123#4567')).toBe('Telefono no valido')
    })

    it('rechaza más de 20 caracteres', () => {
        expect(validarTelefono('1'.repeat(21))).toBe('Telefono no valido')
    })
})

describe('validarConfirmarContrasena', () => {
    it('acepta contraseñas iguales', () => {
        expect(validarConfirmarContrasena('abcd', 'abcd')).toBe('')
    })

    it('rechaza contraseñas distintas o confirmación vacía', () => {
        expect(validarConfirmarContrasena('abcd', 'abce')).toBe('Las contrasenas no coinciden')
        expect(validarConfirmarContrasena('abcd', '')).toBe('Las contrasenas no coinciden')
    })
})
