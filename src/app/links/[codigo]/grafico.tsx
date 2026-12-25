import type { Dia } from '@/lib/links'

const curta = (dia: string) => dia.slice(8) + '/' + dia.slice(5, 7)

/** Barras em HTML: a altura vem do banco, então não precisa de JavaScript no navegador. */
export function Grafico({ dias }: { dias: Dia[] }) {
  const maior = Math.max(...dias.map((d) => d.total))
  if (maior === 0)
    return <p className="suave">Nenhum clique neste período. Compartilhe o link para começar.</p>
  return (
    <>
      <div className="grafico" aria-hidden="true">
        {dias.map((d, i) => (
          <div key={d.dia} className="dia">
            <span className="dica">
              {curta(d.dia)}: {d.total}
            </span>
            <span className="coluna">
              {d.total === maior && <span className="valor">{d.total}</span>}
              <span className="barra" style={{ height: `${(d.total / maior) * 100}%` }} />
            </span>
            {/* Rótulo dia sim, dia não, contando a partir de hoje */}
            <span className="data">{(dias.length - 1 - i) % 2 === 0 && curta(d.dia)}</span>
          </div>
        ))}
      </div>
      <details>
        <summary>Ver em tabela</summary>
        <table>
          <thead>
            <tr>
              <th>Dia</th>
              <th>Cliques</th>
            </tr>
          </thead>
          <tbody>
            {dias.map((d) => (
              <tr key={d.dia}>
                <td>{curta(d.dia)}</td>
                <td>{d.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}
