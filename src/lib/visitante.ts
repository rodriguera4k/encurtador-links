import { randomUUID } from 'node:crypto'
import { cookies, headers } from 'next/headers'

const COOKIE = 'dono'
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

/** Identificador deste navegador, ou null se ele ainda não criou nenhum link. */
export async function donoAtual(): Promise<string | null> {
  const valor = (await cookies()).get(COOKIE)?.value
  return valor && UUID.test(valor) ? valor : null
}

/** Só pode ser usada em Server Actions, porque grava o cookie. */
export async function donoOuNovo(): Promise<string> {
  const dono = (await donoAtual()) ?? randomUUID()
  ;(await cookies()).set(COOKIE, dono, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 365,
  })
  return dono
}

export async function ipAtual(): Promise<string> {
  return (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'desconhecido'
}

export async function siteAtual(): Promise<{ host: string; url: string }> {
  const h = await headers()
  const host = h.get('host') ?? 'localhost:3000'
  const protocolo = h.get('x-forwarded-proto')?.split(',')[0] ?? 'http'
  return { host, url: `${protocolo}://${host}` }
}
