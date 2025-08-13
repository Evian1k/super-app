import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@config/prisma'
import { requireAuth, optionalAuth } from '@middleware/auth'

const router = Router()

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(2),
  price: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative().default(0),
  currency: z.string().default('KES'),
  categoryId: z.string().optional(),
  images: z.array(z.string().url()).default([]),
})

router.post('/', requireAuth, async (req, res) => {
  const parsed = productSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.auth!.userId } })
  if (!vendor) return res.status(403).json({ error: { message: 'Vendor profile required' } })

  const { images, ...data } = parsed.data
  const product = await prisma.product.create({
    data: {
      ...data,
      vendorId: vendor.id,
      images: { create: images.map((url) => ({ url })) },
    },
    include: { images: true },
  })
  res.status(201).json({ product })
})

router.get('/', optionalAuth, async (req, res) => {
  const { q, categoryId, vendorId, skip = '0', take = '20' } = req.query as Record<string, string>
  const where: any = {
    AND: [
      q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }] } : undefined,
      categoryId ? { categoryId } : undefined,
      vendorId ? { vendorId } : undefined,
      { status: 'ACTIVE' },
    ].filter(Boolean),
  }
  const list = await prisma.product.findMany({ where, include: { images: true, vendor: true }, skip: Number(skip), take: Number(take) })
  res.json({ products: list })
})

router.get('/:id', async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { images: true, vendor: true } })
  if (!product) return res.status(404).json({ error: { message: 'Product not found' } })
  res.json({ product })
})

router.put('/:id', requireAuth, async (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } })

  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.auth!.userId } })
  if (!vendor) return res.status(403).json({ error: { message: 'Vendor profile required' } })

  const { images, ...data } = parsed.data
  const updated = await prisma.product.update({ where: { id: req.params.id, vendorId: vendor.id }, data })
  if (images) {
    await prisma.productImage.deleteMany({ where: { productId: updated.id } })
    await prisma.productImage.createMany({ data: images.map((url) => ({ url, productId: updated.id })) })
  }
  const product = await prisma.product.findUnique({ where: { id: req.params.id }, include: { images: true } })
  res.json({ product })
})

router.delete('/:id', requireAuth, async (req, res) => {
  const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.auth!.userId } })
  if (!vendor) return res.status(403).json({ error: { message: 'Vendor profile required' } })
  await prisma.product.delete({ where: { id: req.params.id, vendorId: vendor.id } })
  res.status(204).send()
})

export default router