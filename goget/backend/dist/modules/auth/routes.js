"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const jwt_1 = require("@utils/jwt");
const router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    phone: zod_1.z.string().min(9).max(15).optional(),
    password: zod_1.z.string().min(6),
    fullName: zod_1.z.string().min(2),
});
router.post('/register', async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const { email, phone, password, fullName } = parsed.data;
    const existing = await prisma_1.prisma.user.findFirst({ where: { OR: [{ email }, { phone: phone || '' }] } });
    if (existing)
        return res.status(409).json({ error: { message: 'User already exists' } });
    const passwordHash = await bcryptjs_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({ data: { email, phone, passwordHash, fullName } });
    const token = (0, jwt_1.signToken)({ userId: user.id, role: user.role });
    res.status(201).json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } });
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const { email, password } = parsed.data;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return res.status(401).json({ error: { message: 'Invalid credentials' } });
    const ok = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ error: { message: 'Invalid credentials' } });
    const token = (0, jwt_1.signToken)({ userId: user.id, role: user.role });
    res.json({ token, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } });
});
router.get('/me', auth_1.requireAuth, async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({ where: { id: req.auth.userId }, include: { wallet: true, vendorProfile: true } });
    if (!user)
        return res.status(404).json({ error: { message: 'User not found' } });
    res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, wallet: user.wallet, vendorProfile: user.vendorProfile } });
});
exports.default = router;
