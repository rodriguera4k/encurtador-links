import { abrirLink, verDestino } from '@/lib/links'

type Contexto = RouteContext<'/[codigo]'>

function responder(destino: string | null): Response {
  // 302 e no-store: com 301 o navegador guardaria o destino e os próximos cliques não contariam
  return new Response(null, {
    status: 302,
    headers: {
      Location: destino ?? '/?inexistente',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  })
}

export async function GET(_req: Request, { params }: Contexto) {
  return responder(await abrirLink((await params).codigo.toLowerCase()))
}

// Aplicativos de mensagem usam HEAD para testar o link, e isso não é um clique
export async function HEAD(_req: Request, { params }: Contexto) {
  return responder(await verDestino((await params).codigo.toLowerCase()))
}
