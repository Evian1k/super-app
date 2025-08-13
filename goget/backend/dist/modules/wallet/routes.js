"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const uuid_1 = require("uuid");
const router = (0, express_1.Router)();
router.get('/', auth_1.requireAuth, async (req, res) => {
    let wallet = await prisma_1.prisma.wallet.findUnique({ where: { userId: req.auth.userId } });
    if (!wallet)
        wallet = await prisma_1.prisma.wallet.create({ data: { userId: req.auth.userId } });
    res.json({ wallet });
});
const fundSchema = zod_1.z.object({ amount: zod_1.z.number().int().positive(), provider: zod_1.z.enum(['MPESA', 'AIRTEL_MONEY', 'CARD']) });
router.post('/fund', auth_1.requireAuth, async (req, res) => {
    const parsed = fundSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const ref = (0, uuid_1.v4)();
    const providerTxn = await prisma_1.prisma.providerTransaction.create({
        data: {
            provider: parsed.data.provider,
            providerRef: ref,
            amount: parsed.data.amount,
            status: 'PAID',
            userId: req.auth.userId,
        },
    });
    let wallet = await prisma_1.prisma.wallet.findUnique({ where: { userId: req.auth.userId } });
    if (!wallet)
        wallet = await prisma_1.prisma.wallet.create({ data: { userId: req.auth.userId } });
    const txn = await prisma_1.prisma.walletTransaction.create({
        data: {
            walletId: wallet.id,
            amount: parsed.data.amount,
            type: 'CREDIT',
            reference: ref,
            providerTxn: { connect: { id: providerTxn.id } },
        },
    });
    await prisma_1.prisma.wallet.update({ where: { id: wallet.id }, data: { balance: { increment: parsed.data.amount } } });
    res.status(201).json({ transaction: txn });
});
const spendSchema = zod_1.z.object({ amount: zod_1.z.number().int().positive(), reference: zod_1.z.string().optional() });
router.post('/spend', auth_1.requireAuth, async (req, res) => {
    const parsed = spendSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const wallet = await prisma_1.prisma.wallet.findUnique({ where: { userId: req.auth.userId } });
    if (!wallet)
        return res.status(400).json({ error: { message: 'Wallet not found' } });
    if (wallet.balance < parsed.data.amount)
        return res.status(400).json({ error: { message: 'Insufficient balance' } });
    const ref = parsed.data.reference || (0, uuid_1.v4)();
    const txn = await prisma_1.prisma.walletTransaction.create({
        data: {
            walletId: wallet.id,
            amount: parsed.data.amount,
            type: 'DEBIT',
            reference: ref,
        },
    });
    await prisma_1.prisma.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: parsed.data.amount } } });
    res.status(201).json({ transaction: txn });
});
const transferSchema = zod_1.z.object({ toUserId: zod_1.z.string(), amount: zod_1.z.number().int().positive() });
router.post('/transfer', auth_1.requireAuth, async (req, res) => {
    const parsed = transferSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const fromWallet = await prisma_1.prisma.wallet.findUnique({ where: { userId: req.auth.userId } });
    if (!fromWallet || fromWallet.balance < parsed.data.amount)
        return res.status(400).json({ error: { message: 'Insufficient balance' } });
    let toWallet = await prisma_1.prisma.wallet.findUnique({ where: { userId: parsed.data.toUserId } });
    if (!toWallet)
        toWallet = await prisma_1.prisma.wallet.create({ data: { userId: parsed.data.toUserId } });
    const ref = (0, uuid_1.v4)();
    const result = await prisma_1.prisma.$transaction(async (tx) => {
        const debit = await tx.walletTransaction.create({ data: { walletId: fromWallet.id, amount: parsed.data.amount, type: 'DEBIT', reference: ref + '-D' } });
        const credit = await tx.walletTransaction.create({ data: { walletId: toWallet.id, amount: parsed.data.amount, type: 'CREDIT', reference: ref + '-C' } });
        await tx.wallet.update({ where: { id: fromWallet.id }, data: { balance: { decrement: parsed.data.amount } } });
        await tx.wallet.update({ where: { id: toWallet.id }, data: { balance: { increment: parsed.data.amount } } });
        return { debit, credit };
    });
    res.status(201).json(result);
});
exports.default = router;
