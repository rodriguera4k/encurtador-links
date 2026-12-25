import { readFile } from 'node:fs/promises'
import pg from 'pg'

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL })
await cliente.connect()
await cliente.query(await readFile(new URL('tabelas.sql', import.meta.url), 'utf8'))
await cliente.end()
console.log('Tabelas prontas.')
