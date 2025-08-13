import { useEffect, useState } from 'react'
import { getRestaurants, getRestaurantMenu, handlePlaceFoodOrder } from '../api/actions'

type Restaurant = { id: string; name: string }

type MenuItem = { id: string; name: string; price: number }

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getRestaurants().then(res => setRestaurants(res.restaurants)).catch(e => setError(e.message))
  }, [])

  async function loadMenu(id: string) {
    setSelectedId(id)
    try {
      const res = await getRestaurantMenu(id)
      setMenu(res.items)
    } catch (e: any) { setError(e.message) }
  }

  async function order(itemId: string) {
    setLoading(true); setError(null)
    try {
      await handlePlaceFoodOrder({ restaurantId: selectedId!, items: [{ itemId, quantity: 1 }] })
      alert('Order placed')
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Restaurants</h1>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border rounded-lg p-4">
          <div className="font-medium mb-2">List</div>
          {restaurants.map(r => (
            <div key={r.id} className="flex items-center justify-between border rounded-lg p-3 mb-2">
              <div>{r.name}</div>
              <button className="button-primary" onClick={() => loadMenu(r.id)}>View Menu</button>
            </div>
          ))}
        </div>
        <div className="border rounded-lg p-4">
          <div className="font-medium mb-2">Menu</div>
          {!selectedId && <div>Select a restaurant</div>}
          {menu.map(m => (
            <div key={m.id} className="flex items-center justify-between border rounded-lg p-3 mb-2">
              <div>{m.name} • ${m.price.toFixed(2)}</div>
              <button disabled={loading} className="button-primary" onClick={() => order(m.id)}>Add</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}