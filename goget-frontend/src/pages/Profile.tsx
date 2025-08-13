import { useEffect, useState } from 'react'
import { handleGetProfile, handleUpdateProfile } from '../api/actions'

export default function Profile() {
  const [profile, setProfile] = useState<{ id: string; name: string; email: string } | null>(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    handleGetProfile().then(res => { setProfile(res.profile); setName(res.profile.name) }).catch(e => setError(e.message))
  }, [])

  async function save() {
    setLoading(true); setError(null)
    try { const res = await handleUpdateProfile({ name }); setProfile(res.profile) } catch (e: any) { setError(e.message) } finally { setLoading(false) }
  }

  if (!profile) return <div>Loading...</div>

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div className="border rounded-lg p-4 max-w-md">
        <div className="mb-2">Email: {profile.email}</div>
        <input className="border rounded-lg px-4 py-3 mb-2" value={name} onChange={e => setName(e.target.value)} />
        <button disabled={loading} className="button-primary" onClick={save}>Save</button>
      </div>
    </div>
  )
}