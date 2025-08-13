import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@config/prisma'
import { requireAuth } from '@middleware/auth'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

const buySchema = z.object({
  network: z.enum(['SAFARICOM', 'AIRTEL']),
  phone: z.string().min(9).max(15),
  amount: z.number().int().positive(),
  payWith: z.enum(['WALLET', 'MPESA', 'AIRTEL_MONEY', 'CARD']).default('WALLET'),
})

router.post('/buy', requireAuth, async (req, res) => {
  const parsed = buySchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const { payWith, ...payload } = parsed.data
  let providerTxnId: string | undefined

  if (payWith === 'WALLET') {
    const wallet = await prisma.wallet.findUnique({ where: { userId: req.auth!.userId } })
    if (!wallet || wallet.balance < payload.amount) return res.status(400).json({ error: { message: 'Insufficient wallet balance' } })
    await prisma.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: payload.amount } } })
    await prisma.walletTransaction.create({ data: { walletId: wallet.id, amount: payload.amount, type: 'DEBIT', reference: uuidv4() } })
  } else {
    const providerTxn = await prisma.providerTransaction.create({ data: { provider: payWith, providerRef: uuidv4(), amount: payload.amount, status: 'PAID', userId: req.auth!.userId } })
    providerTxnId = providerTxn.id
  }

  const purchase = await prisma.airtimePurchase.create({ data: { ...payload, status: 'SUCCESS', userId: req.auth!.userId, providerTransactionId: providerTxnId } })
  res.status(201).json({ airtime: purchase })
})

export default router