import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@config/prisma'
import { requireAuth } from '@middleware/auth'
import { signToken } from '@utils/jwt'

const router = Router()

const registerSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(9).max(15).optional(),
  password: z.string().min(6),
  fullName: z.string().min(2),
})

router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })
  const { email, phone, password, fullName } = parsed.data

  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { phone: phone || '' }] } })
  if (existing) return res.status(409).json({ error: { message: 'User already exists' } })

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { email, phone, passwordHash, fullName } })

  const token = signToken({ userId: user.id, role: user.role })
  res.status(201).json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } })
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })
  const { email, password } = parsed.data

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ error: { message: 'Invalid credentials' } })

  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: { message: 'Invalid credentials' } })

  const token = signToken({ userId: user.id, role: user.role })
  res.json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } })
})

router.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId }, include: { wallet: true, vendorProfile: true } })
  if (!user) return res.status(404).json({ error: { message: 'User not found' } })
  res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, wallet: user.wallet, vendorProfile: user.vendorProfile } })
})

export default router