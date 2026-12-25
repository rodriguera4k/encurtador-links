'use server'

import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { criarLink, excluirLink } from '@/lib/links'
import { ErroDeUso, validarApelido, validarDestino } from '@/lib/regras'
import { donoAtual, donoOuNovo, ipAtual, siteAtual } from '@/lib/visitante'

export interface Resultado {
  link?: string
  erro?: string
  destino?: string
  apelido?: string
}

export async function encurtar(_anterior: Resultado, form: FormData): Promise<Resultado> {
  const destino = String(form.get('destino') ?? '')
  const apelido = String(form.get('apelido') ?? '')
  try {
    const site = await siteAtual()
    const codigo = await criarLink({
      destino: validarDestino(destino, site.host),
      apelido: validarApelido(apelido),
      dono: await donoOuNovo(),
      ip: await ipAtual(),
    })
    refresh()
    return { link: `${site.url}/${codigo}` }
  } catch (e) {
    if (e instanceof ErroDeUso) return { erro: e.message, destino, apelido }
    console.error(e)
    return { erro: 'Não foi possível encurtar agora. Tente de novo em instantes.', destino, apelido }
  }
}

export async function excluir(form: FormData): Promise<void> {
  const dono = await donoAtual()
  if (dono) await excluirLink(String(form.get('codigo')), dono)
  redirect('/')
}
