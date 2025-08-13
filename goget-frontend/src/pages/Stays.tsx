import { useState } from 'react'
import { handleSearchStays, getRooms, handleBookRoom } from '../api/actions'

type Property = { id: string; title: string; location: string }

type Room = { id: string; name: string; pricePerNight: number }

export default function Stays() {
  const [destination, setDestination] = useState('')
  const [results, setResults] = useState<Property[]>([])
  const [selected, setSelected] = useState<Property | null>(null)
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function search() {
    setLoading(true); setError(null)
    try { const res = await handleSearchStays({ destination }); setResults(res.results) } catch (e: any) { setError(e.message) } finally { setLoading(false) }
  }

  async function loadRooms(property: Property) {
    setSelected(property)
    try { const res = await getRooms(property.id); setRooms(res.rooms) } catch (e: any) { setError(e.message) }
  }

  async function book(roomId: string) {
    setLoading(true); setError(null)
    try { await handleBookRoom({ propertyId: selected!.id, roomId, dates: { checkIn: new Date().toISOString(), checkOut: new Date(Date.now()+86400000).toISOString() } }); alert('Booked!') } catch (e: any) { setError(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Hotels / BnB</h1>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div className="flex gap-2">
        <input value={destination} onChange={e => setDestination(e.target.value)} className="border rounded-lg px-4 py-3" placeholder="Destination" />
        <button disabled={loading} className="button-primary" onClick={search}>Search</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border rounded-lg p-4">
          <div className="font-medium mb-2">Results</div>
          {results.map(p => (
            <div key={p.id} className="flex items-center justify-between border rounded-lg p-3 mb-2">
              <div>{p.title} • {p.location}</div>
              <button className="button-primary" onClick={() => loadRooms(p)}>View Rooms</button>
            </div>
          ))}
        </div>
        <div className="border rounded-lg p-4">
          <div className="font-medium mb-2">Rooms</div>
          {!selected && <div>Select a property</div>}
          {rooms.map(r => (
            <div key={r.id} className="flex items-center justify-between border rounded-lg p-3 mb-2">
              <div>{r.name} • ${r.pricePerNight.toFixed(2)}</div>
              <button disabled={loading} className="button-primary" onClick={() => book(r.id)}>Book</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}