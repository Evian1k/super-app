import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import './App.css'
import { Home, Marketplace, Restaurants, Cars, Stays, Airtime, Wallet, Profile } from './pages'
import { AuthProvider } from './context/AuthContext'

function BottomNav() {
  const links = [
    { to: '/', label: 'Home' },
    { to: '/marketplace', label: 'Market' },
    { to: '/restaurants', label: 'Food' },
    { to: '/cars', label: 'Cars' },
    { to: '/stays', label: 'Stays' },
    { to: '/airtime', label: 'Airtime' },
    { to: '/wallet', label: 'Wallet' },
    { to: '/profile', label: 'Profile' },
  ]
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-gray-200 md:hidden">
      <ul className="grid grid-cols-4">
        {links.slice(0,4).map(l => (
          <li key={l.to} className="p-3 text-center">
            <NavLink className="nav-link" to={l.to}>{l.label}</NavLink>
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-4">
        {links.slice(4).map(l => (
          <li key={l.to} className="p-3 text-center">
            <NavLink className="nav-link" to={l.to}>{l.label}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-28 md:pb-0 md:flex">
      <aside className="hidden md:block w-56 border-r border-gray-200 p-4">
        <div className="text-2xl font-semibold text-goget-red">GoGet</div>
        <div className="mt-6 flex flex-col gap-2">
          <NavLink to="/" className="hover:text-goget-red">Home</NavLink>
          <NavLink to="/marketplace" className="hover:text-goget-red">Marketplace</NavLink>
          <NavLink to="/restaurants" className="hover:text-goget-red">Restaurants</NavLink>
          <NavLink to="/cars" className="hover:text-goget-red">Cars</NavLink>
          <NavLink to="/stays" className="hover:text-goget-red">Stays</NavLink>
          <NavLink to="/airtime" className="hover:text-goget-red">Airtime/Data</NavLink>
          <NavLink to="/wallet" className="hover:text-goget-red">Wallet</NavLink>
          <NavLink to="/profile" className="hover:text-goget-red">Profile</NavLink>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/restaurants" element={<Restaurants />} />
            <Route path="/cars" element={<Cars />} />
            <Route path="/stays" element={<Stays />} />
            <Route path="/airtime" element={<Airtime />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
