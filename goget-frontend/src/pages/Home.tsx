import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { NavLink } from 'react-router-dom'

export default function Home() {
  const { user, login, register, logout } = useAuth()
  const [email, setEmail] = useState('demo@goget.com')
  const [password, setPassword] = useState('password123')
  const [name, setName] = useState('Demo User')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAuth(kind: 'login' | 'register') {
    setLoading(true); setError(null)
    try {
      if (kind === 'login') await login(email, password)
      else await register(name, email, password)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Welcome to GoGet</h1>
      <div className="grid gap-3 md:grid-cols-4">
        {[
          ['Marketplace', '/marketplace'],
          ['Restaurants', '/restaurants'],
          ['Cars', '/cars'],
          ['Stays', '/stays'],
          ['Airtime/Data', '/airtime'],
          ['Wallet', '/wallet'],
          ['Profile', '/profile'],
        ].map(([label, to]) => (
          <NavLink key={to} className="border rounded-lg p-4" to={to}>{label}</NavLink>
        ))}
      </div>

      <div className="border rounded-lg p-4">
        <h2 className="font-medium mb-2">{user ? `Hello, ${user.name}` : 'Authenticate'}</h2>
        {user ? (
          <button className="button-primary" onClick={() => logout()}>Logout</button>
        ) : (
          <div className="grid gap-2 max-w-md">
            <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="border rounded-lg px-4 py-3" />
            <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="border rounded-lg px-4 py-3" />
            <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="border rounded-lg px-4 py-3" />
            {error && <div style={{ color: 'red' }}>{error}</div>}
            <div className="flex gap-2">
              <button disabled={loading} className="button-primary" onClick={() => handleAuth('login')}>Login</button>
              <button disabled={loading} className="button-primary" onClick={() => handleAuth('register')}>Register</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}