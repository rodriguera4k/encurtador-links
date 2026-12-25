import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { excluir } from '@/app/acoes'
import { Copiar } from '@/app/copiar'
import { buscarLink, cliquesPorDia, DIAS_DO_GRAFICO } from '@/lib/links'
import { donoAtual, siteAtual } from '@/lib/visitante'
import { Grafico } from './grafico'

export async function generateMetadata({ params }: PageProps<'/links/[codigo]'>): Promise<Metadata> {
  return { title: `/${(await params).codigo}` }
}

export default async function Detalhe({ params }: PageProps<'/links/[codigo]'>) {
  const { codigo } = await params
  const dono = await donoAtual()
  // Link de outra pessoa responde igual a link que não existe
  const link = dono && (await buscarLink(codigo, dono))
  if (!link) notFound()

  const [dias, site] = await Promise.all([cliquesPorDia(codigo), siteAtual()])
  const curto = `${site.url}/${link.codigo}`
  return (
    <>
      <Link href="/">← Seus links</Link>
      <div className="topo">
        <h1>/{link.codigo}</h1>
        <Copiar texto={curto} />
      </div>
      <p className="destino-completo">
        Leva para{' '}
        <a href={link.destino} rel="noreferrer nofollow">
          {link.destino}
        </a>
      </p>
      <section className="cartao painel">
        <p className="total">
          <strong>{link.cliques.toLocaleString('pt-BR')}</strong> {link.cliques === 1 ? 'clique' : 'cliques'}{' '}
          desde {link.criadoEm.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
        </p>
        <h2>Cliques por dia, últimos {DIAS_DO_GRAFICO} dias</h2>
        <Grafico dias={dias} />
      </section>
      <details>
        <summary>Excluir link</summary>
        <form action={excluir}>
          <p>O endereço curto para de funcionar e os cliques são apagados. Não dá para desfazer.</p>
          <input type="hidden" name="codigo" value={link.codigo} />
          <button className="perigo">Excluir /{link.codigo}</button>
        </form>
      </details>
    </>
  )
}
