import { PageHero, Rows, Steps, CtaBand, usePageTitle } from '../components/ui.jsx'
import { DRIVER, OWNER } from '../config.js'
import { useI18n } from '../i18n/I18nContext.jsx'

export default function Drivers() {
  const { t } = useI18n()
  usePageTitle(t('drivers.pageTitle'))
  const expenseName = key => t(`drivers.expenses.${key}`) || key

  return (<>
    <PageHero eyebrow={t('drivers.eyebrow')} title={t('drivers.title')}>{t('drivers.lead')}</PageHero>

    <section className="section"><div className="wrap">
      <h2 className="h2">{t('drivers.howPaidTitle')}</h2>
      <div className="paths three">
        <article className="path"><p className="mono">{t('drivers.opt1Label')}</p><p className="big">{DRIVER.cpm}<small>{t('drivers.perMileCpm')}</small></p></article>
        <article className="path"><p className="mono">{t('drivers.opt2Label')}</p><p className="big">{DRIVER.share}<small>{t('drivers.ofGrossRevenue')}</small></p></article>
        <article className="path"><p className="mono">{t('drivers.ownerLabel')}</p><p className="big">{OWNER.dispatch}<small>{t('drivers.dispatchFeeOfGross')}</small></p></article>
      </div>
      <p className="note">{t('drivers.payNote', { cpm: DRIVER.cpm, share: DRIVER.share, dispatch: OWNER.dispatch })}</p>
    </div></section>

    <section className="section alt"><div className="wrap">
      <h2 className="h2">{t('drivers.whatPayTitle')}</h2>
      <div className="paths">
        <article className="card"><h3>{t('drivers.monthly')}</h3><Rows items={DRIVER.monthly.map(([k, v]) => [expenseName(k), t('drivers.perMonth', { amount: v })])} /></article>
        <article className="card"><h3>{t('drivers.oneTime')}</h3><Rows items={DRIVER.oneTime.map(([k, v]) => [expenseName(k), t('drivers.once', { amount: v })])} /></article>
      </div>
    </div></section>

    <section className="section"><div className="wrap">
      <h2 className="h2">{t('drivers.positionsTitle')}</h2>
      <div className="paths">
        <article className="path"><h3>{t('drivers.solo')}</h3><p className="big sm">{DRIVER.gross.solo}<small>{t('drivers.weeklyGross', { rate: DRIVER.gross.rate })}</small></p></article>
        <article className="path"><h3>{t('drivers.team')}</h3><p className="big sm">{DRIVER.gross.team}<small>{t('drivers.weeklyGross', { rate: DRIVER.gross.rate })}</small></p></article>
      </div>
      <p className="note">{t('drivers.positionsNote', { rate: DRIVER.gross.rate })}</p>
    </div></section>

    <Steps to="/apply?type=driver" />
    <CtaBand />
  </>)
}
