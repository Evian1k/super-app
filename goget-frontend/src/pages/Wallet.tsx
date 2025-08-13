import { useEffect, useState } from 'react'
import { handleGetBalance, handleGetTransactions, handleTopUp, handleWithdraw, handleTransfer } from '../api/actions'

export default function Wallet() {
  const [balance, setBalance] = useState<number>(0)
  const [tx, setTx] = useState<any[]>([])
  const [amount, setAmount] = useState<number>(100)
  const [recipient, setRecipient] = useState('user-2')
  const [loading, setLoading] = useState(false)

  async function refresh() {
    const b = await handleGetBalance(); setBalance(b.balance)
    const t = await handleGetTransactions(); setTx(t.transactions)
  }

  useEffect(() => { refresh().catch(() => {}) }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Wallet</h1>
      <div className="border rounded-lg p-4">
        <div className="mb-2">Balance: ${balance.toFixed(2)}</div>
        <div className="flex gap-2">
          <input type="number" className="border rounded-lg px-4 py-3" value={amount} onChange={e => setAmount(Number(e.target.value))} />
          <button disabled={loading} className="button-primary" onClick={async () => { setLoading(true); await handleTopUp(amount); await refresh(); setLoading(false) }}>Top Up</button>
          <button disabled={loading} className="button-primary" onClick={async () => { setLoading(true); await handleWithdraw(amount); await refresh(); setLoading(false) }}>Withdraw</button>
        </div>
        <div className="flex gap-2 mt-2">
          <input className="border rounded-lg px-4 py-3" placeholder="Recipient" value={recipient} onChange={e => setRecipient(e.target.value)} />
          <button disabled={loading} className="button-primary" onClick={async () => { setLoading(true); await handleTransfer({ amount, recipient }); await refresh(); setLoading(false) }}>Transfer</button>
        </div>
      </div>
      <div className="border rounded-lg p-4">
        <div className="font-medium mb-2">Transactions</div>
        <div className="grid gap-2">
          {tx.map(t => (
            <div key={t.id} className="flex items-center justify-between border rounded-lg p-3">
              <div>{t.type}</div>
              <div>${t.amount.toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}