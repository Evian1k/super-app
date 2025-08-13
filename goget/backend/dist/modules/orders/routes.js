"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const router = (0, express_1.Router)();
const orderSchema = zod_1.z.object({
    items: zod_1.z.array(zod_1.z.object({ productId: zod_1.z.string(), quantity: zod_1.z.number().int().positive() })).min(1),
    addressId: zod_1.z.string().optional(),
});
router.post('/', auth_1.requireAuth, async (req, res) => {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const products = await prisma_1.prisma.product.findMany({ where: { id: { in: parsed.data.items.map(i => i.productId) }, status: 'ACTIVE' } });
    if (products.length !== parsed.data.items.length)
        return res.status(400).json({ error: { message: 'Some products not available' } });
    const items = parsed.data.items.map((i) => {
        const prod = products.find(p => p.id === i.productId);
        return { productId: prod.id, quantity: i.quantity, unitPrice: prod.price, subtotal: prod.price * i.quantity };
    });
    const totalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);
    const order = await prisma_1.prisma.order.create({
        data: {
            userId: req.auth.userId,
            addressId: parsed.data.addressId,
            totalAmount,
            items: { create: items },
        },
        include: { items: true },
    });
    res.status(201).json({ order });
});
router.get('/', auth_1.requireAuth, async (req, res) => {
    const list = await prisma_1.prisma.order.findMany({ where: { userId: req.auth.userId }, include: { items: { include: { product: true } } }, orderBy: { createdAt: 'desc' } });
    res.json({ orders: list });
});
exports.default = router;
