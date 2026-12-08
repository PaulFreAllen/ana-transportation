import { PageHero, CtaBand, usePageTitle } from '../components/ui.jsx'
import { COMPANY } from '../config.js'
import { useI18n } from '../i18n/I18nContext.jsx'

export default function About() {
  const { t } = useI18n()
  usePageTitle(t('about.pageTitle'))
  return (<>
    <PageHero eyebrow={t('about.eyebrow')} title={t('about.title')}>{t('about.lead')}</PageHero>
    <section className="section"><div className="wrap two">
      <div>
        <h2 className="h2">{t('about.whoTitle')}</h2>
        <p>{t('about.p1')}</p>
        <p>{t('about.p2')}</p>
      </div>
      <aside className="card id"><p className="mono">{t('about.regLabel')}</p>
        <dl className="rows"><div><dt>{t('about.usdot')}</dt><dd>{COMPANY.usdot}</dd></div><div><dt>{t('about.mc')}</dt><dd>{COMPANY.mc}</dd></div></dl>
        <p className="note flat">{t('about.fmcsaNote')}</p></aside>
    </div></section>
    <CtaBand title={t('about.ctaTitle')} />
  </>)
}
