import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Drivers from './pages/Drivers.jsx'
import Owners from './pages/Owners.jsx'
import Contact from './pages/Contact.jsx'
import Apply from './pages/Apply.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="drivers" element={<Drivers />} />
        <Route path="owner-operators" element={<Owners />} />
        <Route path="contact" element={<Contact />} />
        <Route path="apply" element={<Apply />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
