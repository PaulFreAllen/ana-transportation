import { Link } from 'react-router-dom'
import { PageHero, usePageTitle } from '../components/ui.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

export default function NotFound() {
  const { t } = useI18n()
  usePageTitle(t('notFound.pageTitle'))
  return <><PageHero eyebrow={t('notFound.eyebrow')} title={t('notFound.title')}>{t('notFound.lead')}</PageHero><section className="section"><div className="wrap"><Link to="/" className="btn btn-primary">{t('notFound.backHome')}</Link></div></section></>
}
