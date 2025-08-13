import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@config/prisma'
import { requireAuth } from '@middleware/auth'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.get('/', requireAuth, async (req, res) => {
  let wallet = await prisma.wallet.findUnique({ where: { userId: req.auth!.userId } })
  if (!wallet) wallet = await prisma.wallet.create({ data: { userId: req.auth!.userId } })
  res.json({ wallet })
})

const fundSchema = z.object({ amount: z.number().int().positive(), provider: z.enum(['MPESA', 'AIRTEL_MONEY', 'CARD']) })
router.post('/fund', requireAuth, async (req, res) => {
  const parsed = fundSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const ref = uuidv4()
  const providerTxn = await prisma.providerTransaction.create({
    data: {
      provider: parsed.data.provider,
      providerRef: ref,
      amount: parsed.data.amount,
      status: 'PAID',
      userId: req.auth!.userId,
    },
  })

  let wallet = await prisma.wallet.findUnique({ where: { userId: req.auth!.userId } })
  if (!wallet) wallet = await prisma.wallet.create({ data: { userId: req.auth!.userId } })

  const txn = await prisma.walletTransaction.create({
    data: {
      walletId: wallet.id,
      amount: parsed.data.amount,
      type: 'CREDIT',
      reference: ref,
      providerTxn: { connect: { id: providerTxn.id } },
    },
  })

  await prisma.wallet.update({ where: { id: wallet.id }, data: { balance: { increment: parsed.data.amount } } })

  res.status(201).json({ transaction: txn })
})

const spendSchema = z.object({ amount: z.number().int().positive(), reference: z.string().optional() })
router.post('/spend', requireAuth, async (req, res) => {
  const parsed = spendSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const wallet = await prisma.wallet.findUnique({ where: { userId: req.auth!.userId } })
  if (!wallet) return res.status(400).json({ error: { message: 'Wallet not found' } })
  if (wallet.balance < parsed.data.amount) return res.status(400).json({ error: { message: 'Insufficient balance' } })

  const ref = parsed.data.reference || uuidv4()
  const txn = await prisma.walletTransaction.create({
    data: {
      walletId: wallet.id,
      amount: parsed.data.amount,
      type: 'DEBIT',
      reference: ref,
    },
  })
  await prisma.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: parsed.data.amount } } })

  res.status(201).json({ transaction: txn })
})

const transferSchema = z.object({ toUserId: z.string(), amount: z.number().int().positive() })
router.post('/transfer', requireAuth, async (req, res) => {
  const parsed = transferSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const fromWallet = await prisma.wallet.findUnique({ where: { userId: req.auth!.userId } })
  if (!fromWallet || fromWallet.balance < parsed.data.amount) return res.status(400).json({ error: { message: 'Insufficient balance' } })

  let toWallet = await prisma.wallet.findUnique({ where: { userId: parsed.data.toUserId } })
  if (!toWallet) toWallet = await prisma.wallet.create({ data: { userId: parsed.data.toUserId } })

  const ref = uuidv4()
  const result = await prisma.$transaction(async (tx) => {
    const debit = await tx.walletTransaction.create({ data: { walletId: fromWallet.id, amount: parsed.data.amount, type: 'DEBIT', reference: ref + '-D' } })
    const credit = await tx.walletTransaction.create({ data: { walletId: toWallet!.id, amount: parsed.data.amount, type: 'CREDIT', reference: ref + '-C' } })
    await tx.wallet.update({ where: { id: fromWallet.id }, data: { balance: { decrement: parsed.data.amount } } })
    await tx.wallet.update({ where: { id: toWallet!.id }, data: { balance: { increment: parsed.data.amount } } })
    return { debit, credit }
  })

  res.status(201).json(result)
})

export default router