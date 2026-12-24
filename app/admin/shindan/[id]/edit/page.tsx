import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDiagnosis, getRound } from '@/app/lib/shindan'
import DiagnosisForm from '../../_components/DiagnosisForm'
import '../../shindan.css'

export const dynamic = 'force-dynamic'

export default async function EditShindan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const round = await getRound(id)
  if (!round) notFound()
  const items = await getDiagnosis(id)
  return (
    <div className="sdn">
      <p className="sm"><Link className="ln" href={`/admin/shindan/${id}`}>{round.company}</Link></p>
      <h1>診断を直す（{round.round_no}回目）</h1>
      <DiagnosisForm id={id} name={round.company} kind={round.kind} diagnosedOn={round.diagnosed_on} source={round.source} hasUrl={!!round.token} items={items} />
    </div>
  )
}
