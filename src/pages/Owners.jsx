import { PageHero, Rows, Steps, CtaBand, usePageTitle } from '../components/ui.jsx'
import { OWNER } from '../config.js'
import { useI18n } from '../i18n/I18nContext.jsx'

export default function Owners() {
  const { t } = useI18n()
  usePageTitle(t('owners.pageTitle'))
  const expenseName = key => t(`drivers.expenses.${key}`) || key

  return (<>
    <PageHero eyebrow={t('owners.eyebrow')} title={t('owners.title')}>{t('owners.lead')}</PageHero>

    <section className="section"><div className="wrap">
      <h2 className="h2">{t('owners.dispatchTitle')}</h2>
      <div className="paths">
        <article className="path"><p className="mono">{t('owners.dispatchFee')}</p><p className="big">{OWNER.dispatch}<small>{t('owners.ofGrossRevenue')}</small></p></article>
        <article className="path"><p className="mono">{t('owners.freight')}</p><p className="big sm">{t('owners.streetLoads')}<small>{t('owners.mostlyDedicated')}</small></p></article>
      </div>
    </div></section>

    <section className="section alt"><div className="wrap">
      <h2 className="h2">{t('owners.whatPayTitle')}</h2>
      <div className="paths">
        <article className="card"><h3>{t('owners.monthly')}</h3><Rows items={OWNER.monthly.map(([k, v]) => [expenseName(k), t('drivers.perMonth', { amount: v })])} /></article>
        <article className="card"><h3>{t('owners.escrow')}</h3><p className="big sm">{OWNER.escrow}</p><p className="note flat">{t('owners.escrowNote')}</p></article>
      </div>
    </div></section>

    <Steps to="/apply?type=owner" />
    <CtaBand />
  </>)
}
