import { Link } from 'react-router-dom'
import { Eyebrow, Steps, CtaBand, usePageTitle } from '../components/ui.jsx'
import { COMPANY, DRIVER, OWNER } from '../config.js'

const why = [
  ['Costs listed up front', 'Insurance, ELD, sign-in and escrow are published on this site, not held back until onboarding.', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5'],
  ['Two separate paths', 'Company drivers and owner-operators have different terms, so each gets its own page and its own application.', 'M5 4h14M5 12h14M5 20h14'],
  ['Dispatch support', 'Our dispatching and operations team coordinates loads and stays in contact through the application process.', 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1v-4zM20 14h-3v5h2a1 1 0 0 0 1-1v-4z'],
]

export default function Home() {
  usePageTitle('')
  return (<>
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <Eyebrow>Welcome to ANA Transportation Inc.</Eyebrow>
          <h1 className="mega">Clear pay.<br /><em>Clear costs.</em><br />Drive with ANA.</h1>
          <p className="lead">We are hiring company drivers and owner-operators. See the rates and every expense before you apply.</p>
          <div className="btn-row">
            <Link to="/apply?type=driver" className="btn btn-primary">Apply as a company driver <span aria-hidden="true">→</span></Link>
            <Link to="/apply?type=owner" className="btn btn-ghost">Apply as an owner-operator</Link>
          </div>
        </div>
        <aside className="glass" aria-label="Compensation at a glance">
          <p className="mono">At a glance</p>
          <dl className="glance">
            <div><dt>Company driver</dt><dd>{DRIVER.cpm} <small>per mile</small> <span>or</span> {DRIVER.share} <small>of gross</small></dd></div>
            <div><dt>Owner-operator</dt><dd>{OWNER.dispatch} <small>of gross dispatch fee</small></dd></div>
            <div><dt>Registered carrier</dt><dd className="reg">USDOT {COMPANY.usdot}<br />MC {COMPANY.mc}</dd></div>
          </dl>
          <Link to="/drivers" className="btn btn-primary block">See full terms</Link>
        </aside>
      </div>
    </section>

    <section className="section"><div className="wrap">
      <h2 className="h2">Why drivers talk to ANA</h2>
      <div className="feat">
        {why.map(([t, d, p], i) => (
          <article key={t} className={'card feat-card' + (i === 1 ? ' hi' : '')}>
            <div className="badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={p} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg><span>{String(i + 1).padStart(2, '0')}</span></div>
            <h3>{t}</h3><p>{d}</p>
          </article>
        ))}
      </div>
    </div></section>

    <section className="section alt"><div className="wrap">
      <Eyebrow>Opportunities</Eyebrow>
      <h2 className="h2">Choose your path</h2>
      <div className="paths">
        <article className="path">
          <h3>Company drivers</h3>
          <p>Drive ANA freight, solo or as a team. Paid per mile or as a share of gross revenue.</p>
          <p className="rate">{DRIVER.cpm} CPM <span>or</span> {DRIVER.share} of gross</p>
          <Link to="/drivers" className="btn btn-primary">Driver terms <span aria-hidden="true">→</span></Link>
        </article>
        <article className="path">
          <h3>Owner-operators</h3>
          <p>Bring your own truck. ANA dispatches it, and street loads are available.</p>
          <p className="rate">{OWNER.dispatch} of gross</p>
          <Link to="/owner-operators" className="btn btn-primary">Owner-operator terms <span aria-hidden="true">→</span></Link>
        </article>
      </div>
    </div></section>

    <Steps />
    <CtaBand title="Questions before you apply?" />
  </>)
}
