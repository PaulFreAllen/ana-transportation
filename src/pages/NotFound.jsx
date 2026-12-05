import { Link } from 'react-router-dom'
import { PageHero, usePageTitle } from '../components/ui.jsx'
export default function NotFound() {
  usePageTitle('Page Not Found')
  return <><PageHero eyebrow="404" title="Page not found">That page does not exist.</PageHero><section className="section"><div className="wrap"><Link to="/" className="btn btn-primary">Back to home</Link></div></section></>
}
