import { PageHero, Rows, Steps, CtaBand, usePageTitle } from '../components/ui.jsx'
import { DRIVER, OWNER } from '../config.js'

export default function Drivers() {
  usePageTitle('Company Drivers')
  return (<>
    <PageHero eyebrow="Company drivers" title="Drive ANA freight, solo or team">Choose per-mile or percentage pay. Every cost is listed below, before you apply.</PageHero>

    <section className="section"><div className="wrap">
      <h2 className="h2">How you are paid</h2>
      <div className="paths three">
        <article className="path"><p className="mono">Company Driver · Option 1</p><p className="big">{DRIVER.cpm}<small>per mile (CPM)</small></p></article>
        <article className="path"><p className="mono">Company Driver · Option 2</p><p className="big">{DRIVER.share}<small>of gross revenue</small></p></article>
        <article className="path"><p className="mono">Owner-Operator</p><p className="big">{OWNER.dispatch}<small>dispatch fee (of gross)</small></p></article>
      </div>
      <p className="note">Company drivers choose either {DRIVER.cpm} per mile or {DRIVER.share} of gross revenue (they are not added together). Owner-operators pay a {OWNER.dispatch} dispatch fee from gross.</p>
    </div></section>

    <section className="section alt"><div className="wrap">
      <h2 className="h2">What you pay</h2>
      <div className="paths">
        <article className="card"><h3>Monthly</h3><Rows items={DRIVER.monthly.map(([k, v]) => [k, `${v} / month`])} /></article>
        <article className="card"><h3>One time</h3><Rows items={DRIVER.oneTime.map(([k, v]) => [k, `${v} once`])} /></article>
      </div>
    </div></section>

    <section className="section"><div className="wrap">
      <h2 className="h2">Driver positions</h2>
      <div className="paths">
        <article className="path"><h3>Solo</h3><p className="big sm">{DRIVER.gross.solo}<small>weekly gross · {DRIVER.gross.rate}</small></p></article>
        <article className="path"><h3>Team</h3><p className="big sm">{DRIVER.gross.team}<small>weekly gross · {DRIVER.gross.rate}</small></p></article>
      </div>
      <p className="note">Weekly gross revenue figures are based on loads paying {DRIVER.gross.rate}, before deductions.</p>
    </div></section>

    <Steps to="/apply?type=driver" />
    <CtaBand />
  </>)
}
