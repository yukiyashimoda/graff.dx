'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifySessionToken, SESSION_COOKIE } from '@/app/lib/session'
import { createNextRound, issueUrl, saveDiagnosis, stopUrl, type Diagnosis } from '@/app/lib/shindan'
import { ITEM_KEYS, type Status } from '@/app/lib/shindan-items'

// 求人診断の管理（2026-12-24）

async function requireAdmin() {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token || !(await verifySessionToken(token))) redirect('/admin/login')
}

const val = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max)

export async function saveShindan(_: unknown, f: FormData): Promise<{ error: string } | null> {
  await requireAdmin()
  const name = val(f, 'name', 100)
  if (!name) return { error: '会社の名前を入れてください' }
  const date = val(f, 'diagnosed_on', 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: '診断した日を入れてください' }
  const items: Diagnosis = {}
  const missing: string[] = []
  for (const k of ITEM_KEYS) {
    const s = val(f, `s-${k}`, 1)
    if (!['a', 'b', 'c'].includes(s)) missing.push(k)
    items[k] = { status: (['a', 'b', 'c'].includes(s) ? s : 'c') as Status, now: val(f, `n-${k}`, 1000), add: val(f, `d-${k}`, 1000) }
  }
  const url = f.get('intent') === 'url'
  if (url && missing.length) return { error: `まだ選んでいない項目が${missing.length}つあります` }
  const id = await saveDiagnosis(val(f, 'id', 60) || null, { name, kind: f.get('kind') === 'night' ? 'night' : 'general', diagnosed_on: date, source: val(f, 'source', 300), items })
  if (url) await issueUrl(id)
  redirect(`/admin/shindan/${id}`)
}

export async function issueShindanUrl(f: FormData) {
  await requireAdmin()
  const id = val(f, 'id', 60)
  await issueUrl(id)
  redirect(`/admin/shindan/${id}`)
}

export async function stopShindanUrl(f: FormData) {
  await requireAdmin()
  const id = val(f, 'id', 60)
  await stopUrl(id)
  redirect(`/admin/shindan/${id}`)
}

export async function nextShindanRound(f: FormData) {
  await requireAdmin()
  const id = await createNextRound(val(f, 'id', 60))
  redirect(id ? `/admin/shindan/${id}/edit` : '/admin/shindan')
}
