import { randomInt } from 'node:crypto'

// Sem 0, o, 1, l e i, que se confundem quando alguém digita o link
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789'

// Endereços do próprio site, que não podem virar links curtos
const RESERVADOS = new Set(['api', 'links', 'icone', 'favicon', 'robots', 'sitemap'])

/** Erro que pode ser mostrado para a pessoa. */
export class ErroDeUso extends Error {}

export function gerarCodigo(): string {
  return Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join('')
}

export function validarDestino(texto: string, siteAtual: string): string {
  const semProtocolo = !/^[a-z][a-z0-9+.-]*:/i.test(texto.trim()) || /^[^/]+\.[^/]+:\d+/.test(texto.trim())
  let url: URL
  try {
    url = new URL(semProtocolo ? `https://${texto.trim()}` : texto.trim())
  } catch {
    throw new ErroDeUso('Digite um endereço válido, como https://exemplo.com.')
  }
  // Barra javascript:, data: e afins
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ErroDeUso('Só dá para encurtar endereços http e https.')
  }
  if (!url.hostname.includes('.')) {
    throw new ErroDeUso('Digite um endereço válido, como https://exemplo.com.')
  }
  // "https://banco.com@outro.com" parece um site e abre outro
  if (url.username || url.password) {
    throw new ErroDeUso('O endereço não pode ter usuário e senha.')
  }
  if (url.host === siteAtual) throw new ErroDeUso('Este endereço já é deste site.')
  if (url.href.length > 2048) throw new ErroDeUso('O endereço é longo demais.')
  return url.href
}

export function validarApelido(texto: string): string | null {
  const apelido = texto.trim().toLowerCase()
  if (!apelido) return null
  if (!/^[a-z0-9-]{3,30}$/.test(apelido)) {
    throw new ErroDeUso('O apelido aceita de 3 a 30 letras sem acento, números e hífen.')
  }
  if (RESERVADOS.has(apelido)) throw new ErroDeUso('Este apelido é reservado. Escolha outro.')
  return apelido
}
