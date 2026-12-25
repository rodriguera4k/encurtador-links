# Encurtador de links

Cria links curtos e mostra quantos cliques cada um recebeu por dia. Não precisa de cadastro: os links ficam ligados ao navegador de quem criou.

**[Testar o site](https://encurtador-links-xi.vercel.app)**

![Cliques por dia de um link](docs/cliques.jpg)

Os números da imagem são fictícios.

## O que faz

- Código curto automático ou apelido escolhido, como `/promo-natal`.
- Gráfico dos últimos 14 dias, também em tabela.
- Tema claro e escuro, no computador e no celular.
- Só quem criou o link vê os cliques e pode excluir.

## Tecnologias

Next.js 16 (App Router, Server Components e Server Actions), React 19, TypeScript, PostgreSQL com SQL direto pelo `pg` e testes com Vitest.

## Como rodar

Precisa do Node.js 22.12 ou mais novo e de um banco PostgreSQL vazio.

```bash
npm install
cp .env.example .env
```

No `.env`, preencha `DATABASE_URL` com o seu banco e `SEGREDO` com um texto aleatório. Depois:

```bash
npm run banco
npm run dev
```

Abra http://localhost:3000.

## Decisões

- **Um total por dia, não uma linha por clique.** Ocupa pouco espaço e não guarda nada sobre quem clicou.
- **A soma é feita no banco**, com `INSERT ... ON CONFLICT DO UPDATE`, então cliques simultâneos não se perdem.
- **Redirecionamento 302, não 301.** Com o 301, o navegador guardaria o destino e os próximos cliques não seriam contados.
- **HEAD não conta como clique**, porque aplicativos de mensagem usam esse método para testar o link.
- **Só http e https.** Endereços com `javascript:` ou com usuário e senha são recusados.
- **Limite de 20 links por hora por IP.** O IP é guardado embaralhado com HMAC.

## Testes

Usam um PostgreSQL de verdade, informado em `BANCO_DE_TESTES`. **Os links desse banco são apagados.**

```bash
BANCO_DE_TESTES=postgres://usuario:senha@127.0.0.1:5432/encurtador_test npm test
```

## Limitações

- Quem limpa os cookies perde o acesso à lista, mas os links continuam funcionando.
- Robôs que abrem o link com GET contam como clique.
- O limite por IP confia no cabeçalho `x-forwarded-for`, então o site precisa ficar atrás de um servidor que preencha esse cabeçalho, como o da Vercel.
- Não verifica se o destino é um site malicioso.

## Licença

[MIT](LICENSE)
