import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': `${import.meta.dirname}/src` } },
  test: {
    env: {
      DATABASE_URL: process.env.BANCO_DE_TESTES ?? 'postgres://portal:portal@127.0.0.1:5433/encurtador_test',
      SEGREDO: 'segredo-usado-so-nos-testes',
    },
    fileParallelism: false,
  },
})
