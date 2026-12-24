'use client'

import { useState } from 'react'

export default function CopyButton({ text }: { text: string }) {
  const [msg, setMsg] = useState('コピー')
  return (
    <button type="button" className="b s" aria-live="polite" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setMsg('コピーしました') } catch { setMsg('コピーできません') }
      setTimeout(() => setMsg('コピー'), 2000)
    }}>{msg}</button>
  )
}
