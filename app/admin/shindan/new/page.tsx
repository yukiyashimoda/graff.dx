import Link from 'next/link'
import { todayJst } from '@/app/lib/shindan'
import DiagnosisForm from '../_components/DiagnosisForm'
import '../shindan.css'

export const dynamic = 'force-dynamic'

export default function NewShindan() {
  return (
    <div className="sdn">
      <p className="sm"><Link className="ln" href="/admin/shindan">求人診断</Link></p>
      <h1>診断を入れる</h1>
      <DiagnosisForm name="" kind="general" diagnosedOn={todayJst()} source="" hasUrl={false} items={{}} />
    </div>
  )
}
