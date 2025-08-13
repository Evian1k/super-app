import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@config/prisma'
import { requireAuth } from '@middleware/auth'

const router = Router()

const updateSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().min(9).max(15).optional(),
})

router.put('/profile', requireAuth, async (req, res) => {
  const parsed = updateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const user = await prisma.user.update({ where: { id: req.auth!.userId }, data: parsed.data })
  res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, phone: user.phone } })
})

const addressSchema = z.object({
  label: z.string().optional(),
  line1: z.string(),
  line2: z.string().optional(),
  city: z.string(),
  country: z.string().length(2).default('KE'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isDefault: z.boolean().optional(),
})

router.post('/addresses', requireAuth, async (req, res) => {
  const parsed = addressSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })
  if (parsed.data.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.auth!.userId, isDefault: true }, data: { isDefault: false } })
  }
  const addr = await prisma.address.create({ data: { ...parsed.data, userId: req.auth!.userId } })
  res.status(201).json({ address: addr })
})

router.get('/addresses', requireAuth, async (req, res) => {
  const list = await prisma.address.findMany({ where: { userId: req.auth!.userId } })
  res.json({ addresses: list })
})

router.put('/addresses/:id', requireAuth, async (req, res) => {
  const parsed = addressSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })
  if (parsed.data.isDefault) {
    await prisma.address.updateMany({ where: { userId: req.auth!.userId, isDefault: true }, data: { isDefault: false } })
  }
  const addr = await prisma.address.update({ where: { id: req.params.id }, data: parsed.data })
  res.json({ address: addr })
})

router.delete('/addresses/:id', requireAuth, async (req, res) => {
  await prisma.address.delete({ where: { id: req.params.id } })
  res.status(204).send()
})

export default router