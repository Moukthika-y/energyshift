import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Movers from './pages/Movers'
import Accuracy from './pages/Accuracy'
import Compare from './pages/Compare'

const links = [
  ['Explore', '/explore'],
  ['Compare', '/compare'],
  ['Movers', '/movers'],
  ['Accuracy', '/accuracy'],
  ['About', '/about'],
]

function Placeholder({ name }) {
  return <p className="text-stone-500">{name} page coming soon.</p>
}



export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#fbfaf7] text-stone-800">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <NavLink to="/" className="text-lg font-medium text-emerald-800">
            EnergyShift
          </NavLink>
          <nav className="flex gap-5 text-sm">
            {links.map(([label, to]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive ? 'font-medium text-emerald-800' : 'text-stone-500 hover:text-stone-800'
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-5xl px-6 pb-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/movers" element={<Movers />} />
            <Route path="/accuracy" element={<Accuracy />} />
            <Route path="/compare" element={<Compare />} />
            {links
              .filter(([, to]) => !['/explore', '/movers', '/accuracy'].includes(to))
              .map(([label, to]) => (
                <Route key={to} path={to} element={<Placeholder name={label} />} />
              ))}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}