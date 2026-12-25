import type { Metadata } from 'next'
import Link from 'next/link'
import './estilo.css'

export const metadata: Metadata = {
  title: { default: 'Encurtador de links', template: '%s · Encurtador de links' },
  description: 'Crie links curtos e veja os cliques de cada dia.',
}

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR">
      <body>
        <header>
          <Link href="/">Encurtador de links</Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  )
}
