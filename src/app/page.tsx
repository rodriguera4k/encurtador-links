import Link from 'next/link'
import { listarLinks } from '@/lib/links'
import { donoAtual } from '@/lib/visitante'
import { Formulario } from './formulario'

export default async function Inicio({ searchParams }: PageProps<'/'>) {
  const [dono, { inexistente }] = await Promise.all([donoAtual(), searchParams])
  const links = dono ? await listarLinks(dono) : []
  return (
    <>
      <h1>Encurte um link e acompanhe os cliques</h1>
      {inexistente !== undefined && <p className="aviso">Este link curto não existe ou foi excluído.</p>}
      <Formulario />
      {links.length > 0 && (
        <section>
          <h2>Seus links</h2>
          <ul className="cartao lista">
            {links.map((l) => (
              <li key={l.codigo}>
                <Link href={`/links/${l.codigo}`}>
                  <strong>/{l.codigo}</strong>
                  <span className="destino">{l.destino}</span>
                  <span className="cliques">
                    {l.cliques} {l.cliques === 1 ? 'clique' : 'cliques'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="suave">Esta lista fica ligada a este navegador. Não precisa de cadastro.</p>
        </section>
      )}
    </>
  )
}
