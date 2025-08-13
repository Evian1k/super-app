import { useEffect, useState } from 'react'
import { getProducts, handleAddToCart, handleGetCart, handleCheckout } from '../api/actions'

type Product = { id: string; title: string; price: number }

export default function Marketplace() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [cartTotal, setCartTotal] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)

  async function refreshCart() {
    try {
      const res = await handleGetCart()
      setCartTotal(res.total || 0)
    } catch {}
  }

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await getProducts()
        setItems(res.items)
      } catch (e: any) { setError(e.message) }
      finally { setLoading(false) }
    }
    load()
    refreshCart()
  }, [])

  async function add(productId: string) {
    setLoading(true)
    try {
      await handleAddToCart(productId, 1)
      await refreshCart()
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  async function checkout() {
    setLoading(true)
    try { await handleCheckout(); await refreshCart() } catch (e: any) { setError(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Marketplace</h1>
        <div>Cart total: ${cartTotal.toFixed(2)} <button disabled={loading} className="button-primary ml-2" onClick={checkout}>Checkout</button></div>
      </div>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map(p => (
          <div key={p.id} className="border rounded-lg p-4">
            <div className="font-medium">{p.title}</div>
            <div>${p.price.toFixed(2)}</div>
            <button disabled={loading} className="button-primary mt-2" onClick={() => add(p.id)}>Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  )
}