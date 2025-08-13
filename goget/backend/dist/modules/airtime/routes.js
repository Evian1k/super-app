"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_1 = require("@config/prisma");
const auth_1 = require("@middleware/auth");
const uuid_1 = require("uuid");
const router = (0, express_1.Router)();
const buySchema = zod_1.z.object({
    network: zod_1.z.enum(['SAFARICOM', 'AIRTEL']),
    phone: zod_1.z.string().min(9).max(15),
    amount: zod_1.z.number().int().positive(),
    payWith: zod_1.z.enum(['WALLET', 'MPESA', 'AIRTEL_MONEY', 'CARD']).default('WALLET'),
});
router.post('/buy', auth_1.requireAuth, async (req, res) => {
    const parsed = buySchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: { message: 'Invalid input', details: parsed.error.flatten() } });
    const { payWith, ...payload } = parsed.data;
    let providerTxnId;
    if (payWith === 'WALLET') {
        const wallet = await prisma_1.prisma.wallet.findUnique({ where: { userId: req.auth.userId } });
        if (!wallet || wallet.balance < payload.amount)
            return res.status(400).json({ error: { message: 'Insufficient wallet balance' } });
        await prisma_1.prisma.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: payload.amount } } });
        await prisma_1.prisma.walletTransaction.create({ data: { walletId: wallet.id, amount: payload.amount, type: 'DEBIT', reference: (0, uuid_1.v4)() } });
    }
    else {
        const providerTxn = await prisma_1.prisma.providerTransaction.create({ data: { provider: payWith, providerRef: (0, uuid_1.v4)(), amount: payload.amount, status: 'PAID', userId: req.auth.userId } });
        providerTxnId = providerTxn.id;
    }
    const purchase = await prisma_1.prisma.airtimePurchase.create({ data: { ...payload, status: 'SUCCESS', userId: req.auth.userId, providerTransactionId: providerTxnId } });
    res.status(201).json({ airtime: purchase });
});
exports.default = router;
