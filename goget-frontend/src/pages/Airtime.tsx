import { useState } from 'react'
import { handlePurchaseAirtime, handlePurchaseData } from '../api/actions'

export default function Airtime() {
  const [phone, setPhone] = useState('')
  const [network, setNetwork] = useState('')
  const [amount, setAmount] = useState<number>(100)
  const [bundleId, setBundleId] = useState('1GB')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function buyAirtime() {
    setLoading(true); setMsg(null)
    try { await handlePurchaseAirtime({ phone, network, amount }); setMsg('Airtime purchased!') } catch (e: any) { setMsg(e.message) } finally { setLoading(false) }
  }
  async function buyData() {
    setLoading(true); setMsg(null)
    try { await handlePurchaseData({ phone, network, bundleId }); setMsg('Data purchased!') } catch (e: any) { setMsg(e.message) } finally { setLoading(false) }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Airtime / Data</h1>
      {msg && <div>{msg}</div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border rounded-lg p-4">
          <div className="font-medium mb-2">Airtime</div>
          <input className="border rounded-lg px-4 py-3 mb-2" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
          <input className="border rounded-lg px-4 py-3 mb-2" placeholder="Network" value={network} onChange={e => setNetwork(e.target.value)} />
          <input className="border rounded-lg px-4 py-3 mb-2" type="number" placeholder="Amount" value={amount} onChange={e => setAmount(Number(e.target.value))} />
          <button disabled={loading} className="button-primary" onClick={buyAirtime}>Buy Airtime</button>
        </div>
        <div className="border rounded-lg p-4">
          <div className="font-medium mb-2">Data</div>
          <input className="border rounded-lg px-4 py-3 mb-2" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
          <input className="border rounded-lg px-4 py-3 mb-2" placeholder="Network" value={network} onChange={e => setNetwork(e.target.value)} />
          <input className="border rounded-lg px-4 py-3 mb-2" placeholder="Bundle" value={bundleId} onChange={e => setBundleId(e.target.value)} />
          <button disabled={loading} className="button-primary" onClick={buyData}>Buy Data</button>
        </div>
      </div>
    </div>
  )
}