import { PageHero, Rows, Steps, CtaBand, usePageTitle } from '../components/ui.jsx'
import { OWNER } from '../config.js'

export default function Owners() {
  usePageTitle('Owner-Operators')
  return (<>
    <PageHero eyebrow="Owner-operators" title="Your truck. ANA dispatch.">You own the truck. ANA dispatches it and takes a percentage of the gross on each load. Street loads are available.</PageHero>

    <section className="section"><div className="wrap">
      <h2 className="h2">Dispatch arrangement</h2>
      <div className="paths">
        <article className="path"><p className="mono">Dispatch fee</p><p className="big">{OWNER.dispatch}<small>of gross revenue</small></p></article>
        <article className="path"><p className="mono">Freight</p><p className="big sm">Street loads<small>available</small></p></article>
      </div>
      <p className="note">Load volume, miles and weekly earnings are not guaranteed.</p>
    </div></section>

    <section className="section alt"><div className="wrap">
      <h2 className="h2">What you pay</h2>
      <div className="paths">
        <article className="card"><h3>Monthly</h3><Rows items={OWNER.monthly.map(([k, v]) => [k, `${v} / month`])} /></article>
        <article className="card"><h3>Escrow</h3><p className="big sm">{OWNER.escrow}</p><p className="note flat">Escrow is a range. Ask the ANA team how the amount is set and how it is handled before you sign anything.</p></article>
      </div>
    </div></section>

    <Steps to="/apply?type=owner" />
    <CtaBand />
  </>)
}
