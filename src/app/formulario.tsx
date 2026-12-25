'use client'

import { useActionState } from 'react'
import { encurtar } from './acoes'
import { Copiar } from './copiar'

export function Formulario() {
  const [r, acao, enviando] = useActionState(encurtar, {})
  return (
    <form action={acao} className="cartao formulario">
      <label>
        Endereço
        <input
          name="destino"
          defaultValue={r.destino}
          placeholder="https://exemplo.com/pagina"
          required
          maxLength={2048}
          inputMode="url"
        />
      </label>
      <label>
        Apelido (opcional)
        <input
          name="apelido"
          defaultValue={r.apelido}
          placeholder="promo-natal"
          maxLength={30}
          autoCapitalize="none"
        />
      </label>
      <button className="principal" disabled={enviando}>
        {enviando ? 'Encurtando…' : 'Encurtar'}
      </button>
      <div className="resultado" aria-live="polite">
        {r.erro && <p className="erro">{r.erro}</p>}
        {r.link && (
          <p className="pronto">
            <a href={r.link} target="_blank" rel="noreferrer">
              {r.link}
            </a>
            <Copiar key={r.link} texto={r.link} />
          </p>
        )}
      </div>
    </form>
  )
}
