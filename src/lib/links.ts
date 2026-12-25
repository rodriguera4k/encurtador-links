import { createHmac } from 'node:crypto'
import { banco } from './banco'
import { ErroDeUso, gerarCodigo } from './regras'

export const LIMITE_POR_HORA = 20
export const DIAS_DO_GRAFICO = 14
const FUSO = 'America/Sao_Paulo'

export interface Link {
  codigo: string
  destino: string
  criadoEm: Date
  cliques: number
}

export interface Dia {
  dia: string
  total: number
}

const COLUNAS = `l.codigo, l.destino, l.criado_em AS "criadoEm",
  (SELECT coalesce(sum(total), 0)::int FROM cliques c WHERE c.codigo = l.codigo) AS cliques`

/** Embaralha o IP: serve para contar, mas não permite descobrir o endereço. */
function origemDe(ip: string): string {
  const segredo = process.env.SEGREDO
  if (!segredo) throw new Error('Defina SEGREDO no ambiente.')
  return createHmac('sha256', segredo).update(ip).digest('hex')
}

export async function criarLink(dados: {
  destino: string
  apelido: string | null
  dono: string
  ip: string
}): Promise<string> {
  const origem = origemDe(dados.ip)
  const { rows } = await banco.query<{ total: number }>(
    `SELECT count(*)::int AS total FROM links
     WHERE origem = $1 AND criado_em > now() - interval '1 hour'`,
    [origem],
  )
  if (rows[0].total >= LIMITE_POR_HORA) {
    throw new ErroDeUso('Você criou muitos links em pouco tempo. Tente de novo mais tarde.')
  }

  // Um código sorteado pode já existir. Nesse caso, sorteia outro
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = dados.apelido ?? gerarCodigo()
    const { rowCount } = await banco.query(
      `INSERT INTO links (codigo, destino, dono, origem) VALUES ($1, $2, $3, $4)
       ON CONFLICT (codigo) DO NOTHING`,
      [codigo, dados.destino, dados.dono, origem],
    )
    if (rowCount) return codigo
    if (dados.apelido) throw new ErroDeUso('Este apelido já está em uso. Escolha outro.')
  }
  throw new Error('Não foi possível sortear um código livre.')
}

/** Conta o clique e devolve o destino em uma única ida ao banco. */
export async function abrirLink(codigo: string): Promise<string | null> {
  const { rows } = await banco.query<{ destino: string }>(
    `WITH link AS (SELECT codigo, destino FROM links WHERE codigo = $1),
          clique AS (
            INSERT INTO cliques (codigo, dia)
            SELECT codigo, (now() AT TIME ZONE '${FUSO}')::date FROM link
            ON CONFLICT (codigo, dia) DO UPDATE SET total = cliques.total + 1
          )
     SELECT destino FROM link`,
    [codigo],
  )
  return rows[0]?.destino ?? null
}

export async function verDestino(codigo: string): Promise<string | null> {
  const { rows } = await banco.query('SELECT destino FROM links WHERE codigo = $1', [codigo])
  return rows[0]?.destino ?? null
}

export async function listarLinks(dono: string): Promise<Link[]> {
  const { rows } = await banco.query<Link>(
    `SELECT ${COLUNAS} FROM links l WHERE dono = $1 ORDER BY criado_em DESC LIMIT 50`,
    [dono],
  )
  return rows
}

export async function buscarLink(codigo: string, dono: string): Promise<Link | null> {
  const { rows } = await banco.query<Link>(`SELECT ${COLUNAS} FROM links l WHERE codigo = $1 AND dono = $2`, [
    codigo,
    dono,
  ])
  return rows[0] ?? null
}

/** Cliques dos últimos dias, com zero nos dias sem clique. */
export async function cliquesPorDia(codigo: string): Promise<Dia[]> {
  const { rows } = await banco.query<Dia>(
    `SELECT d::date AS dia, coalesce(c.total, 0) AS total
     FROM generate_series(
       (now() AT TIME ZONE '${FUSO}')::date - $2::int,
       (now() AT TIME ZONE '${FUSO}')::date,
       interval '1 day'
     ) d
     LEFT JOIN cliques c ON c.codigo = $1 AND c.dia = d::date
     ORDER BY d`,
    [codigo, DIAS_DO_GRAFICO - 1],
  )
  return rows
}

export async function excluirLink(codigo: string, dono: string): Promise<void> {
  await banco.query('DELETE FROM links WHERE codigo = $1 AND dono = $2', [codigo, dono])
}
