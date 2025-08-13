"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const router = (0, express_1.Router)();
const onboardSchema = zod_1.z.object({
    businessName: zod_1.z.string().min(2),
});
router.post('/onboard', auth_1.requireAuth, async (req, res) => {
    const parsed = onboardSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const user = await prisma_1.prisma.user.findUnique({ where: { id: req.auth.userId } });
    if (!user)
        return res.status(404).json({ error: { message: 'User not found' } });
    if (user.isVendor)
        return res.status(409).json({ error: { message: 'Already a vendor' } });
    const vendor = await prisma_1.prisma.vendorProfile.create({ data: { userId: user.id, businessName: parsed.data.businessName } });
    await prisma_1.prisma.user.update({ where: { id: user.id }, data: { isVendor: true, role: 'VENDOR' } });
    res.status(201).json({ vendor });
});
const updateSchema = zod_1.z.object({
    businessName: zod_1.z.string().min(2).optional(),
    bankAccount: zod_1.z.string().optional(),
});
router.put('/profile', auth_1.requireAuth, async (req, res) => {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const vendor = await prisma_1.prisma.vendorProfile.update({ where: { userId: req.auth.userId }, data: parsed.data });
    res.json({ vendor });
});
router.get('/me', auth_1.requireAuth, async (req, res) => {
    const vendor = await prisma_1.prisma.vendorProfile.findUnique({ where: { userId: req.auth.userId } });
    if (!vendor)
        return res.status(404).json({ error: { message: 'Vendor not found' } });
    res.json({ vendor });
});
exports.default = router;
