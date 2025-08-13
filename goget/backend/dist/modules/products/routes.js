"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const router = (0, express_1.Router)();
const productSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    description: zod_1.z.string().min(2),
    price: zod_1.z.number().int().nonnegative(),
    stock: zod_1.z.number().int().nonnegative().default(0),
    currency: zod_1.z.string().default('KES'),
    categoryId: zod_1.z.string().optional(),
    images: zod_1.z.array(zod_1.z.string().url()).default([]),
});
router.post('/', auth_1.requireAuth, async (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const vendor = await prisma_1.prisma.vendorProfile.findUnique({ where: { userId: req.auth.userId } });
    if (!vendor)
        return res.status(403).json({ error: { message: 'Vendor profile required' } });
    const { images, ...data } = parsed.data;
    const product = await prisma_1.prisma.product.create({
        data: {
            ...data,
            vendorId: vendor.id,
            images: { create: images.map((url) => ({ url })) },
        },
        include: { images: true },
    });
    res.status(201).json({ product });
});
router.get('/', auth_1.optionalAuth, async (req, res) => {
    const { q, categoryId, vendorId, skip = '0', take = '20' } = req.query;
    const where = {
        AND: [
            q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }] } : undefined,
            categoryId ? { categoryId } : undefined,
            vendorId ? { vendorId } : undefined,
            { status: 'ACTIVE' },
        ].filter(Boolean),
    };
    const list = await prisma_1.prisma.product.findMany({ where, include: { images: true, vendor: true }, skip: Number(skip), take: Number(take) });
    res.json({ products: list });
});
router.get('/:id', async (req, res) => {
    const product = await prisma_1.prisma.product.findUnique({ where: { id: req.params.id }, include: { images: true, vendor: true } });
    if (!product)
        return res.status(404).json({ error: { message: 'Product not found' } });
    res.json({ product });
});
router.put('/:id', auth_1.requireAuth, async (req, res) => {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const vendor = await prisma_1.prisma.vendorProfile.findUnique({ where: { userId: req.auth.userId } });
    if (!vendor)
        return res.status(403).json({ error: { message: 'Vendor profile required' } });
    const { images, ...data } = parsed.data;
    const updated = await prisma_1.prisma.product.update({ where: { id: req.params.id, vendorId: vendor.id }, data });
    if (images) {
        await prisma_1.prisma.productImage.deleteMany({ where: { productId: updated.id } });
        await prisma_1.prisma.productImage.createMany({ data: images.map((url) => ({ url, productId: updated.id })) });
    }
    const product = await prisma_1.prisma.product.findUnique({ where: { id: req.params.id }, include: { images: true } });
    res.json({ product });
});
router.delete('/:id', auth_1.requireAuth, async (req, res) => {
    const vendor = await prisma_1.prisma.vendorProfile.findUnique({ where: { userId: req.auth.userId } });
    if (!vendor)
        return res.status(403).json({ error: { message: 'Vendor profile required' } });
    await prisma_1.prisma.product.delete({ where: { id: req.params.id, vendorId: vendor.id } });
    res.status(204).send();
});
exports.default = router;
