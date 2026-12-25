import pg from 'pg'

// Sem isto, o driver transformaria as datas em horários no fuso do servidor
pg.types.setTypeParser(pg.types.builtins.DATE, (texto) => texto)

// Em desenvolvimento o Next recarrega os módulos; o global evita abrir conexões a cada mudança
const global = globalThis as { pool?: pg.Pool }

export const banco = (global.pool ??= new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
}))
