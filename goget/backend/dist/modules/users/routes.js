"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const router = (0, express_1.Router)();
const updateSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(2).optional(),
    phone: zod_1.z.string().min(9).max(15).optional(),
});
router.put('/profile', auth_1.requireAuth, async (req, res) => {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const user = await prisma_1.prisma.user.update({ where: { id: req.auth.userId }, data: parsed.data });
    res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, phone: user.phone } });
});
const addressSchema = zod_1.z.object({
    label: zod_1.z.string().optional(),
    line1: zod_1.z.string(),
    line2: zod_1.z.string().optional(),
    city: zod_1.z.string(),
    country: zod_1.z.string().length(2).default('KE'),
    latitude: zod_1.z.number().optional(),
    longitude: zod_1.z.number().optional(),
    isDefault: zod_1.z.boolean().optional(),
});
router.post('/addresses', auth_1.requireAuth, async (req, res) => {
    const parsed = addressSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    if (parsed.data.isDefault) {
        await prisma_1.prisma.address.updateMany({ where: { userId: req.auth.userId, isDefault: true }, data: { isDefault: false } });
    }
    const addr = await prisma_1.prisma.address.create({ data: { ...parsed.data, userId: req.auth.userId } });
    res.status(201).json({ address: addr });
});
router.get('/addresses', auth_1.requireAuth, async (req, res) => {
    const list = await prisma_1.prisma.address.findMany({ where: { userId: req.auth.userId } });
    res.json({ addresses: list });
});
router.put('/addresses/:id', auth_1.requireAuth, async (req, res) => {
    const parsed = addressSchema.partial().safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    if (parsed.data.isDefault) {
        await prisma_1.prisma.address.updateMany({ where: { userId: req.auth.userId, isDefault: true }, data: { isDefault: false } });
    }
    const addr = await prisma_1.prisma.address.update({ where: { id: req.params.id }, data: parsed.data });
    res.json({ address: addr });
});
router.delete('/addresses/:id', auth_1.requireAuth, async (req, res) => {
    await prisma_1.prisma.address.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
exports.default = router;
