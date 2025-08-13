import { useEffect, useState } from 'react'
import { getVehicles, handleBookTestDrive, handleRequestQuote } from '../api/actions'

type Vehicle = { id: string; make: string; model: string; year: number; price: number }

export default function Cars() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { getVehicles().then(res => setVehicles(res.vehicles)).catch(e => setError(e.message)) }, [])

  async function testDrive(id: string) {
    setLoading(true); setError(null)
    try {
      await handleBookTestDrive(id, new Date().toISOString())
      alert('Test drive booked')
    } catch (e: any) { setError(e.message) } finally { setLoading(false) }
  }

  async function quote(id: string) {
    setLoading(true); setError(null)
    try {
      const res = await handleRequestQuote(id)
      alert('Quote: $' + res.estimatedPrice)
    } catch (e: any) { setError(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Car Dealership</h1>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {vehicles.map(v => (
          <div key={v.id} className="border rounded-lg p-4">
            <div className="font-medium">{v.make} {v.model} {v.year}</div>
            <div>${v.price.toFixed(2)}</div>
            <div className="flex gap-2 mt-2">
              <button disabled={loading} className="button-primary" onClick={() => testDrive(v.id)}>Test Drive</button>
              <button disabled={loading} className="button-primary" onClick={() => quote(v.id)}>Get Quote</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}