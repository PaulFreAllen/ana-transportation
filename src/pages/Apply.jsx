import { useSearchParams } from 'react-router-dom'
import { PageHero, usePageTitle } from '../components/ui.jsx'
import ApplyForm from '../components/ApplyForm.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

export default function Apply() {
  const { t } = useI18n()
  usePageTitle(t('apply.pageTitle'))
  const [p] = useSearchParams()
  const typeParam = p.get('type')
  return (<>
    <PageHero eyebrow={t('apply.eyebrow')} title={t('apply.title')}>{t('apply.lead')}</PageHero>
    <section className="section"><div className="wrap narrow"><ApplyForm key={typeParam} initialType={typeParam === 'driver' || typeParam === 'owner' ? typeParam : ''} /></div></section>
  </>)
}
