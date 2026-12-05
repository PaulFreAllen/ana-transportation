import { useSearchParams } from 'react-router-dom'
import { PageHero, usePageTitle } from '../components/ui.jsx'
import ApplyForm from '../components/ApplyForm.jsx'

export default function Apply() {
  usePageTitle('Apply')
  const [p] = useSearchParams()
  const t = p.get('type')
  return (<>
    <PageHero eyebrow="Apply" title="Apply to ANA Transportation">Tell us which opportunity you want. The ANA team uses your details to contact you.</PageHero>
    <section className="section"><div className="wrap narrow"><ApplyForm key={t} initialType={t === 'driver' || t === 'owner' ? t : ''} /></div></section>
  </>)
}
