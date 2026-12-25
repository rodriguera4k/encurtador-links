import Link from 'next/link'

export default function NaoEncontrado() {
  return (
    <>
      <h1>Página não encontrada</h1>
      <p>
        O link não existe ou foi criado em outro navegador. <Link href="/">Voltar ao início</Link>
      </p>
    </>
  )
}
