import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@config/prisma'
import { requireAuth } from '@middleware/auth'

const router = Router()

const orderSchema = z.object({
  items: z.array(z.object({ productId: z.string(), quantity: z.number().int().positive() })).min(1),
  addressId: z.string().optional(),
})

router.post('/', requireAuth, async (req, res) => {
  const parsed = orderSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const products = await prisma.product.findMany({ where: { id: { in: parsed.data.items.map(i => i.productId) }, status: 'ACTIVE' } })
  if (products.length !== parsed.data.items.length) return res.status(400).json({ error: { message: 'Some products not available' } })

  const items = parsed.data.items.map((i) => {
    const prod = products.find(p => p.id === i.productId)!
    return { productId: prod.id, quantity: i.quantity, unitPrice: prod.price, subtotal: prod.price * i.quantity }
  })
  const totalAmount = items.reduce((sum, i) => sum + i.subtotal, 0)

  const order = await prisma.order.create({
    data: {
      userId: req.auth!.userId,
      addressId: parsed.data.addressId,
      totalAmount,
      items: { create: items },
    },
    include: { items: true },
  })

  res.status(201).json({ order })
})

router.get('/', requireAuth, async (req, res) => {
  const list = await prisma.order.findMany({ where: { userId: req.auth!.userId }, include: { items: { include: { product: true } } }, orderBy: { createdAt: 'desc' } })
  res.json({ orders: list })
})

export default router