import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { GET, HEAD } from '@/app/[codigo]/route'
import { banco } from '@/lib/banco'
import { buscarLink, cliquesPorDia, criarLink, excluirLink, LIMITE_POR_HORA, listarLinks } from '@/lib/links'
import * as regras from '@/lib/regras'

const dono = randomUUID()
const novo = (dados: Partial<Parameters<typeof criarLink>[0]> = {}) =>
  criarLink({ destino: 'https://exemplo.com/', apelido: null, dono, ip: '10.0.0.1', ...dados })
const abrir = (codigo: string, metodo = GET) =>
  metodo(new Request(`http://curto.app/${codigo}`), { params: Promise.resolve({ codigo }) })

beforeAll(async () => {
  await banco.query(await readFile('banco/tabelas.sql', 'utf8'))
})
beforeEach(async () => {
  await banco.query('TRUNCATE links CASCADE')
})
afterAll(() => banco.end())

it('redireciona e conta o clique, sem guardar no navegador', async () => {
  const codigo = await novo()
  const r = await abrir(codigo.toUpperCase())
  expect(r.status).toBe(302)
  expect(r.headers.get('location')).toBe('https://exemplo.com/')
  expect(r.headers.get('cache-control')).toBe('no-store')
  expect((await buscarLink(codigo, dono))?.cliques).toBe(1)
})

it('não perde cliques simultâneos', async () => {
  const codigo = await novo()
  await Promise.all(Array.from({ length: 40 }, () => abrir(codigo)))
  expect((await buscarLink(codigo, dono))?.cliques).toBe(40)
})

it('HEAD não conta e link inexistente volta para o início', async () => {
  const codigo = await novo()
  expect((await abrir(codigo, HEAD)).headers.get('location')).toBe('https://exemplo.com/')
  expect((await buscarLink(codigo, dono))?.cliques).toBe(0)
  expect((await abrir('nao-existe')).headers.get('location')).toBe('/?inexistente')
})

it('devolve 14 dias em ordem, com zero nos dias sem clique', async () => {
  const codigo = await novo()
  await abrir(codigo)
  await banco.query(
    `INSERT INTO cliques SELECT $1, (now() AT TIME ZONE 'America/Sao_Paulo')::date - d, 5 FROM unnest(ARRAY[3, 20]) d`,
    [codigo],
  )
  const dias = await cliquesPorDia(codigo)
  expect(dias.map((d) => d.total)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 1])
  expect(dias[13].dia).toMatch(/^\d{4}-\d{2}-\d{2}$/)
})

it('não troca o destino de um apelido em uso', async () => {
  await novo({ apelido: 'promo' })
  await expect(novo({ apelido: 'promo', destino: 'https://outro.com/' })).rejects.toThrow('já está em uso')
})

it('sorteia outro código quando o primeiro já existe', async () => {
  await novo({ apelido: 'repetido' })
  const sorteio = vi.spyOn(regras, 'gerarCodigo').mockReturnValueOnce('repetido').mockReturnValueOnce('livre')
  expect(await novo()).toBe('livre')
  sorteio.mockRestore()
})

it('só o dono vê e exclui', async () => {
  const codigo = await novo()
  const outro = randomUUID()
  expect(await buscarLink(codigo, outro)).toBeNull()
  expect(await listarLinks(outro)).toEqual([])
  await excluirLink(codigo, outro)
  expect(await buscarLink(codigo, dono)).not.toBeNull()
  await excluirLink(codigo, dono)
  expect(await buscarLink(codigo, dono)).toBeNull()
})

it('limita quantos links cada IP cria por hora, sem guardar o IP', async () => {
  for (let i = 0; i < LIMITE_POR_HORA; i++) await novo()
  await expect(novo()).rejects.toThrow('muitos links')
  await novo({ ip: '10.0.0.2' })
  const { rows } = await banco.query('SELECT DISTINCT origem FROM links')
  expect(JSON.stringify(rows)).not.toContain('10.0.0')
})
