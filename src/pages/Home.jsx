import { Link } from 'react-router-dom'
import { Eyebrow, Steps, CtaBand, usePageTitle } from '../components/ui.jsx'
import { COMPANY, DRIVER, OWNER } from '../config.js'
import { useI18n } from '../i18n/I18nContext.jsx'

const whyIcons = [
  'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5',
  'M5 4h14M5 12h14M5 20h14',
  'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1v-4zM20 14h-3v5h2a1 1 0 0 0 1-1v-4z',
]

export default function Home() {
  const { t } = useI18n()
  usePageTitle('')
  const whyItems = t('home.why')

  return (<>
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <Eyebrow>{t('home.eyebrow')}</Eyebrow>
          <h1 className="mega">{t('home.heroTitle1')}<br />{t('home.heroTitle2')}<br /><em>{t('home.heroTitle3')}</em></h1>
          <p className="lead">{t('home.heroLead')}</p>
          <div className="btn-row">
            <Link to="/apply" className="btn btn-primary">{t('home.applyNow')} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <aside className="glass" aria-label={t('home.glanceAria')}>
          <p className="mono">{t('home.atAGlance')}</p>
          <dl className="glance">
            <div><dt>{t('home.companyDriver')}</dt><dd>{DRIVER.cpm} <small>{t('home.perMile')}</small> <span>{t('home.or')}</span> {DRIVER.share} <small>{t('home.ofGross')}</small></dd></div>
            <div><dt>{t('home.ownerOperator')}</dt><dd>{OWNER.dispatch} <small>{t('home.dispatchFee')}</small></dd></div>
            <div><dt>{t('home.registeredCarrier')}</dt><dd className="reg">USDOT {COMPANY.usdot}<br />MC {COMPANY.mc}</dd></div>
          </dl>
          <Link to="/drivers" className="btn btn-primary block">{t('home.seeFullTerms')}</Link>
        </aside>
      </div>
    </section>

    <section className="section"><div className="wrap">
      <h2 className="h2">{t('home.whyTitle')}</h2>
      <div className="feat">
        {whyItems.map(([title, desc], i) => (
          <article key={i} className={'card feat-card' + (i === 1 ? ' hi' : '')}>
            <div className="badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={whyIcons[i]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{String(i + 1).padStart(2, '0')}</span></div>
            <h3>{title}</h3><p>{desc}</p>
          </article>
        ))}
      </div>
    </div></section>

    <section className="section alt"><div className="wrap">
      <Eyebrow>{t('home.opportunities')}</Eyebrow>
      <h2 className="h2">{t('home.choosePath')}</h2>
      <div className="paths">
        <article className="path">
          <h3>{t('home.companyDrivers')}</h3>
          <p>{t('home.companyDriversDesc')}</p>
          <p className="rate">{t('home.cpmOrGross', { cpm: DRIVER.cpm, or: t('home.or'), share: DRIVER.share })}</p>
          <Link to="/drivers" className="btn btn-primary">{t('home.driverTerms')} <span aria-hidden="true">→</span></Link>
        </article>
        <article className="path">
          <h3>{t('home.ownerOperators')}</h3>
          <p>{t('home.ownerOperatorsDesc')}</p>
          <p className="rate">{t('home.dispatchOfGross', { dispatch: OWNER.dispatch })}</p>
          <Link to="/owner-operators" className="btn btn-primary">{t('home.ownerTerms')} <span aria-hidden="true">→</span></Link>
        </article>
      </div>
    </div></section>

    <Steps />
    <CtaBand title={t('home.questionsCta')} />
  </>)
}
