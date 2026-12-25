import { describe, expect, it } from 'vitest'
import { gerarCodigo, validarApelido, validarDestino } from '@/lib/regras'

const destino = (texto: string) => validarDestino(texto, 'curto.app')

describe('validarDestino', () => {
  it('completa o https que faltou', () => {
    expect(destino(' exemplo.com/a?b=1 ')).toBe('https://exemplo.com/a?b=1')
    expect(destino('exemplo.com:8080/a')).toBe('https://exemplo.com:8080/a')
    expect(destino('http://exemplo.com')).toBe('http://exemplo.com/')
  })

  it.each([
    'javascript:alert(1)',
    'data:text/html,oi',
    'ftp://exemplo.com',
    'https://banco.com@golpe.com',
    'https://curto.app/abc',
    'texto solto',
    'semponto',
    '',
    `https://exemplo.com/${'a'.repeat(2048)}`,
  ])('recusa %s', (texto) => {
    expect(() => destino(texto)).toThrow()
  })
})

describe('validarApelido', () => {
  it('aceita vazio e padroniza em minúsculas', () => {
    expect(validarApelido('  ')).toBeNull()
    expect(validarApelido(' Promo-Natal ')).toBe('promo-natal')
  })

  it.each(['ab', 'com espaço', 'ação', 'a/b', 'links', 'a'.repeat(31)])('recusa %s', (texto) => {
    expect(() => validarApelido(texto)).toThrow()
  })
})

it('gera códigos de 6 letras fáceis de digitar', () => {
  for (let i = 0; i < 200; i++) expect(gerarCodigo()).toMatch(/^[a-hjkmnp-z2-9]{6}$/)
})
