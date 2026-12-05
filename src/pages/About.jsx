import { PageHero, CtaBand, usePageTitle } from '../components/ui.jsx'
import { COMPANY } from '../config.js'

export default function About() {
  usePageTitle('About')
  return (<>
    <PageHero eyebrow="About us" title="About ANA Transportation">A US trucking company with its own dispatch team.</PageHero>
    <section className="section"><div className="wrap two">
      <div>
        <h2 className="h2">Who we are</h2>
        <p>ANA Transportation Inc. moves freight in the United States and recruits company drivers and owner-operators to haul it. Our dispatching and operations team works from Uzbekistan.</p>
        <p>We publish our pay and costs so you can compare them with other carriers before you talk to anyone. Company drivers and owner-operators have different terms, so we keep them separate.</p>
      </div>
      <aside className="card id"><p className="mono">Registration</p>
        <dl className="rows"><div><dt>USDOT</dt><dd>{COMPANY.usdot}</dd></div><div><dt>MC</dt><dd>{COMPANY.mc}</dd></div></dl>
        <p className="note flat">You can verify both numbers in the FMCSA SAFER system.</p></aside>
    </div></section>
    <CtaBand title="Ready to apply?" />
  </>)
}
