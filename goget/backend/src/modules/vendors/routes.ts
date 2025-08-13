import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@config/prisma'
import { requireAuth } from '@middleware/auth'

const router = Router()

const onboardSchema = z.object({
  businessName: z.string().min(2),
})

router.post('/onboard', requireAuth, async (req, res) => {
  const parsed = onboardSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } })
  if (!user) return res.status(404).json({ error: { message: 'User not found' } })
  if (user.isVendor) return res.status(409).json({ error: { message: 'Already a vendor' } })

  const vendor = await prisma.vendorProfile.create({ data: { userId: user.id, businessName: parsed.data.businessName } })
  await prisma.user.update({ where: { id: user.id }, data: { isVendor: true, role: 'VENDOR' } })

  res.status(201).json({ vendor })
})

const updateSchema = z.object({
  businessName: z.string().min(2).optional(),
  bankAccount: z.string().optional(),
})

router.put('/profile', requireAuth, async (req, res) => {
  const parsed = updateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const vendor = await prisma.vendorProfile.update({ where: { userId: req.auth!.userId }, data: parsed.data })
  res.json({ vendor })
})

router.get('/me', requireAuth, async (req, res) => {
  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.auth!.userId } })
  if (!vendor) return res.status(404).json({ error: { message: 'Vendor not found' } })
  res.json({ vendor })
})

export default router