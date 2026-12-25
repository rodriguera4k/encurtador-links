'use client'

import { useState } from 'react'

export function Copiar({ texto }: { texto: string }) {
  const [rotulo, setRotulo] = useState('Copiar')
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto)
      setRotulo('Copiado')
    } catch {
      setRotulo('Não copiou')
    }
    setTimeout(() => setRotulo('Copiar'), 2000)
  }
  return (
    <button type="button" onClick={copiar}>
      {rotulo}
    </button>
  )
}
